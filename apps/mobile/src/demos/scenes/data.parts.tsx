import { addDays, startOfDay } from "date-fns";
import * as React from "react";
import { Platform, View } from "react-native";

import { toIsoDate } from "@/components/date/periodRange";
import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes } from "@/components/scheduling/scheduleUtils";
import { matchesSearchText } from "@/lib/search/personSearch";
import { Avatar, Badge, IconTile, JourneyLoop, ProgressRing, StatusBadge, TicketCard, Timeline, TimelineItem } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { FilterSheet } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { ListItem, ListSection } from "~/vaho/lists";
import { Menu, useMenuSheet, type MenuItem } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { DayStrip, MonthOccupancyGrid, ResourceDayGrid, ShiftWeekCompact, TimeSlotGroups, TimeSlotPicker, type MonthOccupancyDay, type ShiftRow } from "~/vaho/scheduling";
import { SearchField } from "~/vaho/search";
import { RadioGroup, SelectMark } from "~/vaho/selection";
import { Sortable } from "~/vaho/sortable";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { say } from "../samples";
import { defineScenes } from "./types";


/** Un viernes fijo: las muestras no cambian cada día. */
const TODAY = new Date(2026, 8, 25, 11, 20);
const SEPTEMBER = new Date(2026, 8, 1);
const WEEK = [21, 22, 23, 24, 25, 26, 27].map((day) => new Date(2026, 8, day));
const at = (hour: number, minute = 0) => atMinutes(TODAY, hour * 60 + minute);

const APPOINTMENT_ACTIONS: readonly MenuItem[] = [
  { id: "charge", label: "Cobrar" },
  { id: "move", label: "Reagendar" },
  { id: "remind", label: "Enviar recordatorio" },
  { id: "cancel", label: "Cancelar cita", destructive: true },
];

const sayAction = (id: string) => void toast(`Elegiste «${APPOINTMENT_ACTIONS.find((action) => action.id === id)?.label ?? id}»`);
const openEvent = (event: ScheduleEvent) => void toast(event.kind === "block" ? `Abre el bloqueo: ${event.title}` : `Abre la cita de ${event.title}`);
const CLIENTS = ["Santiago Pérez", "Mateo Rojas"];

/** La hoja de acciones ya abierta, para señalar sus partes. Solo en la doc (web): en el teléfono la abre quien toca. */
function useOpenMenu(title: string) {
  const open = useMenuSheet(sayAction);
  const [first] = React.useState(() => () => open(APPOINTMENT_ACTIONS, title));
  React.useEffect(() => {
    if (Platform.OS === "web") first();
  }, [first]);
}

function OpenRowMenu() {
  useOpenMenu("Cita de Santiago Pérez");
  return (
    <View className="flex-1 bg-background p-page">
      <ListSection>
        <ListItem title="Santiago Pérez" description="10:00 · Corte y barba" onPress={say("Abre la cita de Santiago")} actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} accessibilityLabel="Acciones de Santiago Pérez" />} />
      </ListSection>
    </View>
  );
}

function OpenContextMenu() {
  useOpenMenu("Cita de Santiago Pérez");
  return (
    <View className="flex-1 bg-background p-page">
      <View testID="registro">
        <ListSection>
          <ListItem leading={<Avatar name="Santiago Pérez" />} title="Santiago Pérez" description="10:00 · Corte y barba" onPress={say("Abre la cita de Santiago")} />
        </ListSection>
      </View>
    </View>
  );
}

const ORDER_OPTIONS = [
  { value: "early", label: "Hora, de la más temprana a la más tarde" },
  { value: "name", label: "Cliente, de la A a la Z" },
];
const BARBER_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "mateo", label: "Mateo" },
];

function OrderableServices() {
  const [services, setServices] = React.useState(["Corte clásico", "Arreglo de barba", "Corte y barba"]);
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60">
      <Sortable items={services} getId={(name) => name} getLabel={(name) => name} editing onReorder={setServices} renderItem={(name) => <ListItem title={name} description="Se ve así en la reserva" />} />
    </View>
  );
}

/* ——— Agenda ——— */

const BARBERS: readonly ScheduleResource[] = [
  { id: "mateo", name: "Mateo", subtitle: "09:00–19:00 · 4 citas", workingHours: [{ start: "09:00", end: "19:00" }] },
  { id: "daniela", name: "Daniela", subtitle: "10:00–18:00 · 3 citas", workingHours: [{ start: "10:00", end: "13:00" }, { start: "14:00", end: "18:00" }] },
  { id: "camilo", name: "Camilo", subtitle: "08:00–16:00 · 2 citas", workingHours: [{ start: "08:00", end: "16:00" }] },
];
const DAY_EVENTS: readonly ScheduleEvent[] = [
  { id: "1", resourceId: "mateo", start: at(11, 30), end: at(12, 15), title: "Andrés Gómez", subtitle: "Fade · $ 40.000", tone: "primary", status: { label: "Agendada", tone: "neutral" }, badge: { label: "Nuevo", tone: "info" } },
  { id: "2", resourceId: "mateo", start: at(13), end: at(14), title: "Almuerzo", kind: "block", locked: true },
];

const MONTH: readonly MonthOccupancyDay[] = Array.from({ length: 30 }, (_, index) => {
  const date = addDays(SEPTEMBER, index);
  if (date.getDay() === 0) return { date, occupancy: null, count: 0 };
  const occupancy = Math.min(1, (0.4 + 0.25 * Math.sin(index / 2.5) + (date.getDay() === 6 ? 0.3 : 0)) * 1.3);
  return { date, occupancy, count: Math.round(occupancy * 14), marker: occupancy >= 0.9 ? "Día pesado" : undefined };
});

const isTaken = (date: Date) => date.getHours() === 10 && date.getMinutes() === 30;

/** Los días salen de hoy: solo así uno se llama «Hoy». */
function StripFromToday() {
  const [first] = React.useState(() => startOfDay(new Date()));
  const [day, setDay] = React.useState(() => addDays(first, 2));
  return <DayStrip first={first} count={14} value={day} onChange={setDay} marked={new Set([toIsoDate(addDays(first, 1))])} />;
}

const shiftRow = (id: string, name: string, start: string, end: string): ShiftRow => ({ id, name, days: WEEK.map((date) => ({ date, range: { start, end } })) });
const SHIFTS: readonly ShiftRow[] = [
  shiftRow("mateo", "Mateo Ruiz", "09:00", "19:00"),
  { id: "daniela", name: "Daniela Osorio", days: WEEK.map((date) => ({ date, range: { start: "10:00", end: "18:00" }, overridden: true })) },
  { id: "camilo", name: "Camilo Díaz", days: WEEK.map((date) => ({ date, range: null })) },
];

/** Anatomía y tamaños de esta familia; sus muestras están en `data.tsx`. */
export const DATA_PARTS = defineScenes({
  "list-item": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "leading: avatar, icono o IconTile.", at: "css:[data-testid=inicio]" },
          { mark: "title: lo que identifica el registro.", at: "Corte clásico" },
          { mark: "description: una línea, se corta con «…». Con `descriptionLines` puede ocupar más.", at: "30 min" },
          { mark: "meta: un dato corto a la derecha. El estado va a su lado, en `badge`.", at: "$35.000" },
          { mark: "actions: el «⋯», al lado de la parte que se toca y no encima.", at: "Acciones de Corte clásico" },
        ],
        render: () => (
          <ListSection>
            <ListItem
              leading={<View testID="inicio"><IconTile icon="scissors" /></View>}
              title="Corte clásico"
              description="30 min"
              meta="$35.000"
              onPress={say("Abre Corte clásico")}
              actions={<Menu items={[{ id: "edit", label: "Editar" }]} onSelect={say("Abre el servicio para editarlo")} accessibilityLabel="Acciones de Corte clásico" />}
            />
          </ListSection>
        ),
      },
    },
    tamanos: {
      sm: { note: "44 px de alto · paneles y listas largas", render: () => <ListSection><ListItem size="sm" title="Corte clásico" meta="$35.000" accessory="chevron" onPress={say("Abre Corte clásico")} /></ListSection> },
      default: { note: "56 px de alto · listas de pantalla", render: () => <ListSection><ListItem title="Corte clásico" description="30 min" meta="$35.000" accessory="chevron" onPress={say("Abre Corte clásico")} /></ListSection> },
    },
  },
  "status-badge": {
    anatomia: {
      pieza: {
        hug: true,
        lead: "Un Badge con el tono del estado: fondo y borde suaves y el texto en su color legible.",
        parts: [
          { mark: "El tono, que sale de `status`.", at: "Sin confirmar ^1" },
          { mark: "El icono, si el vocabulario del módulo le pone uno.", at: "css:[data-testid=estado] svg" },
          { mark: "El texto (`label`); sin él, el de por defecto («Pendiente»). Con `hint`, tocarla lo explica en un aviso.", at: "Sin confirmar" },
        ],
        render: () => (
          <View testID="estado">
            <StatusBadge status="pending" vocabulary={{ pending: { variant: "warning", icon: "clock", label: "Sin confirmar" } }} />
          </View>
        ),
      },
    },
  },
  "table-shell": {
    anatomia: {
      pieza: {
        lead: "En la app la tabla es una sección de filas: título, marco y pie. No hay columnas.",
        parts: [
          { mark: "El buscador va encima de la sección, no dentro de su cabecera.", at: "css:[data-testid=buscador]" },
          { mark: "title: un texto corto sobre el marco.", at: "Citas de hoy" },
          { mark: "El marco rodea las filas; entre ellas solo hay una línea.", at: ["css:[data-testid=fila-1] ^3", "css:[data-testid=fila-2] ^3"] },
          { mark: "footer: el resumen, debajo del marco.", at: "2 citas · $80.000" },
        ],
        render: () => (
          <Live start="">
            {(value, setValue) => (
              <View className="gap-section">
                <View testID="buscador">
                  <SearchField value={value} onChangeText={setValue} placeholder="Buscar una cita" />
                </View>
                <ListSection title="Citas de hoy" footer="2 citas · $80.000">
                  {matchesSearchText("Santiago Pérez", value) ? <ListItem leading={<View testID="fila-1"><Avatar name="Santiago Pérez" /></View>} title="Santiago Pérez" description="10:00 · Corte y barba" meta="$45.000" onPress={say("Abre la cita de Santiago")} /> : null}
                  {matchesSearchText("Mateo Rojas", value) ? <ListItem leading={<View testID="fila-2"><Avatar name="Mateo Rojas" /></View>} title="Mateo Rojas" description="10:45 · Fade" meta="$35.000" onPress={say("Abre la cita de Mateo")} /> : null}
                </ListSection>
              </View>
            )}
          </Live>
        ),
      },
    },
  },
  "table-header-controls": {
    anatomia: {
      pieza: {
        lead: "Sin columnas no hay encabezado: marcar, filtrar y ordenar van cada uno en su control.",
        parts: [
          { mark: "«Todos» marca lo que ya está cargado. Sale al entrar en la selección.", at: "Todos ^1" },
          { mark: "La casilla de cada fila; se toca la fila entera.", at: "css:[data-testid=casilla]" },
          { mark: "«Filtros» abre una hoja con todos los criterios y cuenta los que están puestos.", at: "Filtros, 1 puesto" },
          { mark: "El orden: una lista de opciones que dicen el campo y la dirección.", at: "css:[role=radiogroup]" },
        ],
        render: () => (
          <View className="gap-section">
            <Live<readonly string[]> start={["Santiago Pérez"]}>
              {(value, setValue) => (
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Button variant="ghost" size="sm" onPress={() => setValue(CLIENTS)}>Todos</Button>
                    <Text weight="semibold">{value.length === 1 ? "1 seleccionado" : `${value.length} seleccionados`}</Text>
                    <Button variant="ghost" size="sm" onPress={() => setValue([])}>Listo</Button>
                  </View>
                  <ListSection>
                    {CLIENTS.map((name, index) => (
                      <ListItem
                        key={name}
                        leading={<View testID={index === 0 ? "casilla" : undefined}><SelectMark kind="checkbox" checked={value.includes(name)} /></View>}
                        title={name}
                        selected={value.includes(name)}
                        onPress={() => setValue(value.includes(name) ? value.filter((item) => item !== name) : [...value, name])}
                      />
                    ))}
                  </ListSection>
                </View>
              )}
            </Live>
            <Live start="mateo">
              {(value, setValue) => (
                <FilterSheet count={value === "all" ? 0 : 1} noun="cita" onClear={() => setValue("all")}>
                  <Field label="Barbero">
                    <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} value={value} onValueChange={setValue} />
                  </Field>
                </FilterSheet>
              )}
            </Live>
            <Field label="Ordenar por">
              <RadioGroup aria-label="Ordenar por" options={ORDER_OPTIONS} defaultValue="early" />
            </Field>
          </View>
        ),
      },
    },
  },
  "row-actions-menu": {
    anatomia: {
      pieza: {
        full: true,
        parts: [
          { mark: "El «⋯», con nombre para el lector: «Acciones de Santiago Pérez».", at: "Acciones de Santiago Pérez" },
          { mark: "En Android sale una hoja con el nombre de la fila. En iOS, el menú del sistema junto al botón.", at: "Cita de Santiago Pérez" },
          { mark: "Cada acción con su verbo, sin icono, en el orden de uso.", at: ["Cobrar ^1", "Reagendar ^1", "Enviar recordatorio ^1"] },
          { mark: "Lo destructivo, al final y en rojo.", at: "Cancelar cita ^1" },
          { mark: "«Cancelar» cierra la hoja sin hacer nada. También sirve tocar fuera.", at: "Cancelar ^1" },
        ],
        render: () => <OpenRowMenu />,
      },
    },
  },
  "row-context-menu": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Mantener pulsada la fila abre sus acciones, con lo destructivo al final.",
        parts: [
          { mark: "El registro: se mantiene pulsado. Un toque corto lo abre, como siempre.", at: "css:[data-testid=registro]" },
          { mark: "title encabeza la hoja en Android: sobre qué se actúa. En iOS se ve la propia fila levantada.", at: "Cita de Santiago Pérez" },
          { mark: "Las acciones regulares, en orden. Están también a la vista, en el «⋯» o en su ficha.", at: ["Cobrar ^1", "Reagendar ^1", "Enviar recordatorio ^1"] },
          { mark: "Lo destructivo, al final y en rojo.", at: "Cancelar cita ^1" },
        ],
        render: () => <OpenContextMenu />,
      },
    },
  },
  timeline: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El punto en el tono del evento, con su icono de 14 px.", at: "css:[role=listitem] > div > div" },
          { mark: "title y time: qué pasó y cuándo. Si no caben juntos, la hora baja.", at: ["Cambió los servicios", "9:14 a. m."] },
          { mark: "description: el detalle, en las líneas que necesite.", at: "Se agregaron 2 a la cita." },
          { mark: "children: un cuerpo extra (una insignia, una nota).", at: ["Arreglo de barba ^1", "Perfilado de cejas ^1"] },
          { mark: "El tramo de línea hasta el siguiente.", at: "css:[role=listitem] > div > div + div" },
        ],
        render: () => (
          <Timeline>
            <TimelineItem icon="edit" tone="primary" title="Cambió los servicios" time="9:14 a. m." description="Se agregaron 2 a la cita.">
              <View className="flex-row flex-wrap gap-1.5">
                <Badge variant="secondary">Arreglo de barba</Badge>
                <Badge variant="secondary">Perfilado de cejas</Badge>
              </View>
            </TimelineItem>
            <TimelineItem icon="check" tone="positive" title="Llegó a tiempo" time="4:27 p. m." />
          </Timeline>
        ),
      },
    },
  },
  sortable: {
    anatomia: {
      pieza: {
        lead: "Cada fila lleva su contenido y, mientras se edita, el asa para moverla.",
        parts: [
          { mark: "El asa, de 56 px de ancho. Sale con `editing` y es el único sitio desde donde se arrastra.", at: "css:[aria-label^='Corte clásico, posición'] > div > div + div > div" },
          { mark: "El contenido de la fila (`renderItem`).", at: "css:[aria-label^='Corte clásico, posición'] > div > div" },
          { mark: "La fila entera se levanta al moverla y las demás se corren. El lector ofrece «Subir» y «Bajar».", at: "css:[aria-label^='Arreglo de barba, posición']" },
        ],
        render: () => <OrderableServices />,
      },
    },
  },
  "progress-ring": {
    anatomia: {
      pieza: {
        hug: true,
        lead: "Una pista, el arco de lo conseguido y, si hay, el tramo que suma ahora. Aquí, al doble de su tamaño.",
        parts: [
          { mark: "La pista, en el color del borde.", at: "css:[data-testid=pista]" },
          { mark: "El arco de `value` en color pleno.", at: "css:[data-testid=arco]" },
          { mark: "El tramo de `pending`, mismo color al 35 %.", at: "css:[data-testid=tramo]" },
          { mark: "El centro (`children`): el conteo o un icono. El lector oye `label`.", at: "5/10" },
        ],
        // Los tres trazos comparten caja: estas zonas vacías dicen dónde cae cada uno.
        render: () => (
          <View className="h-32 w-32 items-center justify-center">
            <View style={{ transform: [{ scale: 2 }] }}>
              <ProgressRing size="lg" value={5} max={10} pending={2} label="5 de 10 visitas y dos por sumar">
                <Text size="xs" weight="semibold" tabular>5/10</Text>
              </ProgressRing>
            </View>
            <View testID="pista" pointerEvents="none" className="absolute left-0 top-0 h-20 w-16" />
            <View testID="arco" pointerEvents="none" className="absolute right-0 top-0 h-32 w-16" />
            <View testID="tramo" pointerEvents="none" className="absolute bottom-0 left-0 h-12 w-16" />
          </View>
        ),
      },
    },
    tamanos: {
      sm: { hug: true, render: () => <ProgressRing size="sm" value={7} max={10} label="7 de 10 visitas" /> },
      md: { hug: true, render: () => <ProgressRing size="md" value={7} max={10} label="7 de 10 visitas" /> },
      lg: { hug: true, render: () => <ProgressRing size="lg" value={7} max={10} label="7 de 10 visitas" /> },
    },
  },
  "ticket-card": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El talón (`stub`), de 80 px: un número o una etiqueta. El lector lo salta.", at: "Parte ^1" },
          { mark: "La perforación punteada con sus muescas recortadas.", at: "css:[data-testid=perforacion]" },
          { mark: "El cuerpo (`children`): título, lo que sigue y las acciones.", at: "Corte clásico con Mateo ^1" },
        ],
        render: () => (
          <View>
            <TicketCard
              accessibilityLabel="Parte 1 de 3 de tu visita"
              stub={
                <>
                  <Text size="xs" weight="semibold">Parte</Text>
                  <Text size="xl" weight="semibold" tabular>1</Text>
                  <Text size="xs">de 3</Text>
                </>
              }
            >
              <Text weight="semibold">Corte clásico con Mateo</Text>
              <Text variant="caption">Jueves 19 · 4:30 p. m. · 30 min</Text>
              <Button variant="outline" size="sm" onPress={say("Junta las partes en una visita")}>Juntar todo</Button>
            </TicketCard>
            {/* La línea es un trazo sin caja: esta zona vacía dice dónde cae, con sus muescas. */}
            <View testID="perforacion" pointerEvents="none" className="absolute inset-y-0" style={{ left: 72, width: 16 }} />
          </View>
        ),
      },
    },
  },
  "journey-loop": {
    anatomia: {
      pieza: {
        lead: "Dos listas de arriba abajo: el camino del cliente y el ciclo de quien se aleja y vuelve.",
        parts: [
          { mark: "Las paradas del camino (`path`): etiqueta, cifra y `caption`.", at: "Llegaron ^2" },
          { mark: "Entre dos paradas, lo que pasa (`transitions`); la débil, en tono de aviso.", at: "Pasa el 53 % ^1" },
          { mark: "La salida (`outLabel`) abre la segunda lista.", at: "Se alejan desde cualquier etapa ^1" },
          { mark: "El ciclo (`loop`): se alejan, recuperados.", at: ["14 ^1", "5 ^1"] },
          { mark: "La vuelta (`backLabel`) la cierra.", at: "Vuelven al camino ^1" },
        ],
        render: () => (
          <JourneyLoop
            path={[
              { id: "new", label: "Nuevo", value: "120", caption: "Llegaron" },
              { id: "retained", label: "Retenido", value: "64", highlight: true },
              { id: "vip", label: "VIP", value: "18" },
            ]}
            transitions={["Pasa el 53 %", "Pasa el 28 %"]}
            weakTransition={0}
            loop={[
              { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
              { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" },
            ]}
            outLabel="Se alejan desde cualquier etapa"
            backLabel="Vuelven al camino"
            accessibilityLabel="El camino del cliente"
          />
        ),
      },
    },
  },
  "resource-day-grid": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un barbero por página: arriba el equipo; debajo, sus horas y sus citas.",
        parts: [
          { mark: "Las caras del equipo: toca una para cambiar de persona. En la agenda, deslizar de lado pasa de día.", at: "css:[role=tablist][aria-label='Agenda de']" },
          { mark: "De quién es la agenda: nombre y horario. Si hay un aviso, ocupa el sitio del horario.", at: "09:00–19:00 · 4 citas ^1" },
          { mark: "La regla de horas; cada franja mide `slotMinutes`.", at: ["10 a. m.", "1 p. m."] },
          { mark: "La cita: cliente, hora, servicio y estado. Mantenla pulsada para moverla.", at: "css:[aria-label^='Andrés Gómez']" },
          { mark: "La línea roja del ahora, con su punto en el borde de las horas.", at: "css:[data-testid=agenda] .bg-destructive" },
          { mark: "Un bloqueo va rayado, igual que las horas fuera de la jornada.", at: "css:[aria-label*='Almuerzo']" },
        ],
        render: () => (
          <View testID="agenda" className="flex-1">
            <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={DAY_EVENTS} startHour={8} endHour={20} onEventPress={openEvent} />
          </View>
        ),
      },
    },
    tamanos: {
      compact: { skip: "En la app cada franja mide 56 px: más baja no se acierta con el dedo." },
      normal: {
        full: true,
        label: "Único",
        note: "56 px por franja; crece con la letra del teléfono",
        lead: "En la app la franja tiene un solo alto, pensado para el dedo.",
        render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={DAY_EVENTS} startHour={8} endHour={20} onEventPress={openEvent} />,
      },
      wide: { skip: "En la app la franja no se agranda a mano: crece sola con la letra del teléfono." },
    },
  },
  "month-occupancy-grid": {
    anatomia: {
      pieza: {
        lead: "Siete columnas de lunes a domingo. Cada día es un botón y el elegido se detalla debajo.",
        parts: [
          { mark: "Los días de la semana. El lector los salta: cada día ya dice el suyo.", at: ["lun", "dom"] },
          { mark: "Cada día: número y porcentaje reservado. Desde el 80 %, en tono de aviso.", at: "css:[aria-label*='21 de septiembre']" },
          { mark: "El de hoy, en círculo.", at: "css:[aria-label^='Hoy'] > div" },
          { mark: "El elegido, teñido. El punto avisa de que hay algo que saber.", at: "css:[aria-label*='19 de septiembre']" },
          { mark: "Un día sin jornada (`occupancy: null`) va sin porcentaje y apagado.", at: "css:[aria-label*='20 de septiembre']" },
          { mark: "La franja del día elegido: su barra, sus citas y el texto de la marca.", at: "100 % ocupado, lleno · 14 citas ^2" },
        ],
        render: () => <Live<Date | null> start={new Date(2026, 8, 19)}>{(value, setValue) => <MonthOccupancyGrid month={SEPTEMBER} days={MONTH} today={TODAY} selected={value} onSelectDay={setValue} />}</Live>,
      },
    },
  },
  "time-slot-picker": {
    anatomia: {
      pieza: {
        lead: "Una tira de días que se desliza y, debajo, las horas de ese día por franja.",
        parts: [
          { mark: "Los días; los que no se pueden elegir salen apagados.", at: "css:[role=radiogroup][aria-label='Elige el día']" },
          { mark: "El título de cada franja.", at: "Mañana" },
          { mark: "Una hora ocupada o fuera de horario: tachada, y no responde.", at: "10:30 a. m. ^1" },
          { mark: "La elegida, teñida y con su check.", at: "11:00 a. m. ^1" },
        ],
        render: () => <Live start={at(11)}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onChange={setValue} startHour={10} endHour={14} isSlotDisabled={isTaken} isDayDisabled={(day) => day.getDay() === 6} />}</Live>,
      },
    },
    tamanos: {
      default: {
        label: "Único",
        note: "Días de 64 × 80 px y horas de 44; en Android, de 48",
        lead: "En la app hay un solo tamaño, y ya es el del dedo.",
        render: () => <Live start={at(11)}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onChange={setValue} startHour={10} endHour={14} />}</Live>,
      },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
  },
  "day-strip": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El día de la semana abreviado; el de hoy se llama «Hoy».", at: "Hoy" },
          { mark: "El número grande: lo que se lee de lejos.", at: "css:[role=radio] > div + div" },
          { mark: "El punto: ese día ya tiene algo apartado. El lector también lo dice.", at: "css:[role=radio] > div + div + div" },
          { mark: "El elegido va relleno y se centra solo.", at: "css:[role=radio].bg-primary" },
        ],
        render: () => <StripFromToday />,
      },
    },
    tamanos: {
      default: {
        label: "Único",
        note: "64 × 80 px por día",
        lead: "En la app hay un solo tamaño, y ya es el del dedo.",
        render: () => <Live start={TODAY}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onChange={setValue} />}</Live>,
      },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
  },
  "time-slot-groups": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El título de la franja (Mañana, Tarde, Noche); una franja vacía no se dibuja.", at: "Mañana" },
          { mark: "La pastilla de la hora, de 44 px de alto (48 en Android).", at: "9:00 a. m. ^1" },
          { mark: "La elegida, teñida y con su check.", at: "9:30 a. m. ^1" },
          { mark: "La ocupada, tachada. El lector dice el motivo (`reason`).", at: "10:30 a. m. ^1" },
          { mark: "trailing: algo pequeño a la derecha, como la cara de quien atiende.", at: "css:[data-testid=quien]" },
        ],
        render: () => (
          <Live start="09:30">
            {(value, setValue) => (
              <TimeSlotGroups
                onPick={setValue}
                groups={[
                  {
                    id: "morning",
                    label: "Mañana",
                    options: [
                      { time: "09:00", label: "9:00 a. m.", selected: value === "09:00" },
                      { time: "09:30", label: "9:30 a. m.", selected: value === "09:30" },
                      { time: "10:30", label: "10:30 a. m.", disabled: true, reason: "Ya está ocupada" },
                    ],
                  },
                  { id: "afternoon", label: "Tarde", options: [{ time: "14:00", label: "2:00 p. m.", selected: value === "14:00", trailing: <View testID="quien"><Avatar size="sm" name="Daniela" /></View> }] },
                ]}
              />
            )}
          </Live>
        ),
      },
    },
    tamanos: {
      default: {
        label: "Único",
        note: "44 px de alto; en Android, 48",
        lead: "En la app hay un solo tamaño, y ya es el del dedo.",
        render: () => <Live start="09:30">{(value, setValue) => <TimeSlotGroups onPick={setValue} groups={[{ id: "morning", label: "Mañana", options: [{ time: "09:00", label: "9:00 a. m.", selected: value === "09:00" }, { time: "09:30", label: "9:30 a. m.", selected: value === "09:30" }] }]} />}</Live>,
      },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
  },
  "shift-week-compact": {
    anatomia: {
      pieza: {
        lead: "Arriba se elige el día; debajo, una fila por persona con su turno de ese día.",
        parts: [
          { mark: "Los días de la semana; se abre en hoy. Un punto marca un cierre o un festivo.", at: "css:[role=radiogroup][aria-label='Día de la semana']" },
          { mark: "El día que se mira, escrito entero.", at: "viernes, 25 de septiembre" },
          { mark: "La persona, con su foto o sus iniciales, y su turno. Tocar la fila lo abre.", at: "css:[aria-label^='Mateo Ruiz']" },
          { mark: "«Cambiado solo este día»: ese turno no es el de siempre.", at: "10:00 a. m. a 6:00 p. m. Cambiado solo este día" },
          { mark: "«No trabaja» también se toca, para darle turno.", at: "No trabaja" },
        ],
        render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} onSelect={(row) => toast(`Abre el turno de ${row.name}`)} />,
      },
    },
  },
});
