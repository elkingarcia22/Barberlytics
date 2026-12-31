import * as React from "react";
import { addDays, format, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import { PeriodNavigator, PeriodStepper, type PeriodGranularity, type PeriodStepperProps } from "@/components/date";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DocVisual } from "../../types";
import { Pinned, REF_DAY } from "./kit";

/** La ficha de PeriodStepper: moverse por los días de la agenda de la barbería. */

const noop = () => undefined;
const dayLabel = (date: Date) => format(date, "EEE d MMM", { locale: es });

function Still(props: Partial<PeriodStepperProps>) {
  return <PeriodStepper label="vie 25 sep" onStep={noop} previousLabel="Día anterior" nextLabel="Día siguiente" {...props} />;
}

const PICKER = { selected: REF_DAY, onSelect: noop, ariaLabel: "Ir a una fecha", locale: es } as const;
const CLIENTS = ["Santiago Pérez", "Andrés Gómez", "Julián Torres", "Mateo Rojas", "Felipe Moreno", "Camilo Díaz"] as const;
const HOURS = ["9:00", "10:30", "11:15"] as const;

/** Las citas del día que se mira: salen de la fecha, así moverse cambia la lista. */
function DayScene() {
  const [date, setDate] = React.useState(REF_DAY);
  const isSunday = date.getDay() === 0;
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-left">
      <PeriodStepper
        variant="spread"
        caption="Citas de Mateo"
        label={dayLabel(date)}
        badge={isSunday ? <Badge variant="caution">Cerrado</Badge> : undefined}
        onStep={(direction) => setDate((current) => addDays(current, direction))}
        previousLabel="Día anterior"
        nextLabel="Día siguiente"
        today={isSameDay(date, REF_DAY) ? undefined : { label: "Hoy", onSelect: () => setDate(REF_DAY) }}
      />
      <ListItemGroup>
        {isSunday ? (
          <ListItem size="sm" title="La barbería no abre los domingos" />
        ) : (
          HOURS.map((hour, index) => <ListItem key={hour} size="sm" title={CLIENTS[(date.getDate() + index) % CLIENTS.length]} meta={hour} />)
        )}
      </ListItemGroup>
    </div>
  );
}

const NAVIGATOR_LABELS = { day: "Día", week: "Semana", month: "Mes", today: "Ir a hoy", previous: "Anterior", next: "Siguiente", aria: "Periodo" } as const;

function NavigatorDemo() {
  const [granularity, setGranularity] = React.useState<PeriodGranularity>("week");
  const [date, setDate] = React.useState(REF_DAY);
  return <PeriodNavigator granularity={granularity} onGranularityChange={setGranularity} date={date} onDateChange={setDate} labels={NAVIGATOR_LABELS} locale="es-CO" clampToToday={false} />;
}

export const periodStepperVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Las mismas flechas, acomodadas al sitio. Toca uno.",
    items: [
      { id: "chip", label: "chip", note: "Un solo control con borde, para la barra de un tablero.", code: '<PeriodStepper label="vie 25 sep" onStep={mover} … />', render: () => <Still /> },
      { id: "toolbar", label: "toolbar", note: "Botones sueltos a la altura de los demás: la barra de una pantalla de trabajo.", code: '<PeriodStepper variant="toolbar" picker={{ selected, onSelect, ariaLabel: "Ir a una fecha" }} … />', render: () => <Still variant="toolbar" picker={PICKER} /> },
      { id: "spread", label: "spread", note: "Las flechas a los extremos y el periodo al centro, a todo el ancho de un cajón.", code: '<PeriodStepper variant="spread" caption="Citas de Mateo" … />', render: () => <Still variant="spread" caption="Citas de Mateo" className="w-72" /> },
    ],
  },
  anatomy: {
    lead: "Dos flechas y, entre ellas, el periodo. «Hoy» solo sale cuando se está mirando otro día.",
    render: () => (
      <Pinned pins={[{ n: 1, at: "-top-6 left-2" }, { n: 2, at: "-top-6 left-24" }, { n: 3, at: "-top-6 left-[11.5rem]" }, { n: 4, at: "-top-6 right-4" }]}>
        <Still variant="toolbar" picker={PICKER} today={{ label: "Hoy", onSelect: noop }} />
      </Pinned>
    ),
    marks: [
      "La flecha de atrás, con su periodo en el nombre: «Día anterior».",
      "El periodo, ya escrito. Puede llevar una marca: un festivo, un cierre.",
      "El calendario: con `picker`, tocar la fecha salta a cualquier día.",
      "La flecha de adelante y «Hoy», para volver de un toque.",
    ],
  },
  cases: {
    items: [
      { id: "week", label: "Por semanas", note: "El texto lo escribes tú: un rango sirve igual que un día.", code: '<PeriodStepper label="21 – 27 sep" previousLabel="Semana anterior" nextLabel="Semana siguiente" … />', render: () => <Still label="21 – 27 sep" previousLabel="Semana anterior" nextLabel="Semana siguiente" /> },
      { id: "badge", label: "Con una marca", note: "Para lo que cambia el día: un festivo, un cierre.", code: '<PeriodStepper badge={<Badge variant="caution">Festivo</Badge>} … />', render: () => <Still label="lun 12 oct" badge={<Badge variant="caution">Festivo</Badge>} /> },
      { id: "limit", label: "Con tope", note: "Cuando lo que viene aún no tiene datos, la flecha se apaga.", code: "<PeriodStepper nextDisabled={esEsteMes} … />", render: () => <Still label="Septiembre 2026" nextDisabled previousLabel="Mes anterior" nextLabel="Mes siguiente" /> },
    ],
  },
  states: {
    items: [
      { id: "today", label: "En hoy", note: "Sin botón «Hoy»: ya se está ahí.", render: () => <Still variant="toolbar" picker={PICKER} /> },
      { id: "away", label: "En otro día", note: "Aparece «Hoy» para volver.", render: () => <Still variant="toolbar" label="mar 29 sep" picker={PICKER} today={{ label: "Hoy", onSelect: noop }} /> },
      { id: "end", label: "En el tope", note: "La flecha se ve apagada, no desaparece.", render: () => <Still nextDisabled /> },
    ],
  },
  inAction: { lead: "Revisar el día de un barbero y el siguiente sin cerrar el cajón.", hint: "Usa las flechas; el domingo está cerrado", render: () => <DayScene /> },
  rules: [
    {
      title: "Las flechas se nombran con su periodo",
      bad: { note: "«Anterior» y «Siguiente»: con los ojos cerrados no se sabe qué.", render: () => <div className="flex flex-col items-center gap-2"><Still previousLabel="Anterior" nextLabel="Siguiente" /><span className="font-mono text-xs text-text-muted">«Siguiente, botón»</span></div> },
      good: { note: "«Día siguiente»: dice qué pasa al tocarla.", render: () => <div className="flex flex-col items-center gap-2"><Still /><span className="font-mono text-xs text-text-muted">«Día siguiente, botón»</span></div> },
    },
    {
      title: "«Hoy», solo cuando hace falta",
      bad: { note: "El botón no hace nada: ya se está mirando hoy.", render: () => <Still today={{ label: "Hoy", onSelect: noop }} /> },
      good: { note: "Sin él la barra es más corta y no hay un botón muerto.", render: () => <Still /> },
    },
    {
      title: "Si se elige el grano, es PeriodNavigator",
      bad: { note: "Botones de día, semana y mes puestos a mano al lado.", render: () => <div className="flex items-center gap-1"><Button size="sm" variant="secondary">Día</Button><Button size="sm" variant="ghost">Semana</Button><Still /></div> },
      good: { note: "PeriodNavigator trae el selector y mueve cada grano a su paso.", render: () => <NavigatorDemo /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por la flecha de atrás, la fecha (si abre el calendario), la de adelante y «Hoy»" },
    { key: "Enter / Espacio", does: "mueve un periodo o abre el calendario" },
    { key: "Flechas", does: "en el calendario abierto, recorren los días" },
    { key: "Escape", does: "cierra el calendario sin cambiar la fecha" },
  ],
  checks: [
    { id: "names", title: "Flechas con nombre propio", detail: "Con el periodo que mueven.", code: 'nextLabel="Semana siguiente"' },
    { id: "today", title: "«Hoy» solo fuera de hoy", detail: "No se pasa cuando ya se está ahí.", code: "today={isToday ? undefined : { label, onSelect }}" },
    { id: "live", title: "El cambio se anuncia", detail: "El periodo es una región viva: al moverse se lee el nuevo.", code: 'aria-live="polite"' },
    { id: "width", title: "La barra no salta", detail: "En `toolbar` la fecha tiene un ancho mínimo: las flechas no se mueven de sitio.", code: 'variant="toolbar"' },
    { id: "url", title: "La fecha vive en la dirección", detail: "Al recargar o compartir se ve el mismo día.", code: "?fecha=2026-09-25" },
  ],
  history: [
    { date: "29 dic 2026", title: "Deja sitio a los botones", body: "En size=\"touch\" la fecha va en letra pequeña y las flechas son redondas: caben tres botones a su lado en un teléfono de 360 px." },
    { date: "28 dic 2026", title: "El mes empuja, no tapa", body: "`picker.panel` deja que la pantalla pinte el calendario debajo de la fila. En la agenda del teléfono, tocar la fecha despliega el mes y baja la agenda, en la web y en la app." },
    { date: "24 dic 2026", title: "Separados con el dedo", body: "En `toolbar`, las flechas, la fecha y «Hoy» se separan en pantallas táctiles: cada uno responde en 44 px sin tapar al vecino." },
    { date: "23 dic 2026", title: "Tamaño para el dedo", body: "size=\"touch\": 44 px y el periodo al centro, para la fila de control de una pantalla en el teléfono." },
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Una sola pieza", body: "Reemplaza las flechas que el calendario y tres cajones tenían por su cuenta." },
  ],
};
