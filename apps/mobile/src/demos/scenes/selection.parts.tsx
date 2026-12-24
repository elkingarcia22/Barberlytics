import { isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { shiftPeriod } from "@/components/date/periodRange";
import { Avatar, Badge, Card, IconTile } from "~/vaho/data-display";
import { DatePicker, DateRangePicker, PeriodNavigator, PeriodStepper, TimePicker, type DateRange, type PeriodGranularity } from "~/vaho/date";
import { shortDate, shortWeekday } from "~/vaho/date/dateText";
import { PanelField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { CardSelection, RadioGroup, SegmentedControl, SelectableRow, SelectionScreen, SelectMark, type CardOption, type SelectOption } from "~/vaho/selection";
import { TemplateTile } from "~/vaho/templates";
import type { TemplateDefinition } from "~/vaho/templates";

import { Live } from "../Live";
import { MATEO_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";

/** Fechas fijas: la muestra es la misma todos los días. */
const TODAY = new Date(2026, 11, 9);
const CHRISTMAS = new Date(2026, 11, 25);
const SEPTEMBER = new Date(2026, 8, 25);
const WEEK: DateRange = { from: new Date(2026, 11, 7), to: new Date(2026, 11, 13) };

/** «Vie 25 dic». */
const dayLabel = (date: Date) => {
  const weekday = shortWeekday(date);
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${shortDate(date, date)}`;
};

const CHANNELS: readonly CardOption[] = [
  { value: "sms", label: "SMS", description: "Llega aunque no tenga internet.", leading: <IconTile icon="smsCode" /> },
  { value: "email", label: "Correo", description: "Con el recibo y cómo llegar.", leading: <IconTile icon="mail" /> },
];
const PAYMENTS: readonly CardOption[] = [
  { value: "arrive", label: "Al llegar", description: "Lo más usado: paga en la sucursal.", leading: <IconTile icon="building" /> },
  { value: "online", label: "Todo en línea", description: "Pide tarjeta al reservar.", leading: <IconTile icon="lock" /> },
];
const MODULES: readonly CardOption[] = [
  { value: "reports", label: "Reportes", description: "Ventas y ocupación por barbero.", leading: <IconTile icon="chart" /> },
  { value: "loyalty", label: "Fidelización", description: "Premia a quien vuelve.", leading: <IconTile icon="loyalty" /> },
];
const VIEWS = [
  { value: "day", label: "Día" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
];
const SERVICE_OPTIONS: readonly SelectOption[] = [
  { value: "corte", label: "Corte clásico", detail: "30 min · $ 35.000" },
  { value: "fade", label: "Fade", detail: "45 min · $ 38.000" },
  { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000" },
];
const PRESETS = [
  { id: "month", label: "Este mes" },
  { id: "quarter", label: "Trimestre" },
];
const PRESET_OPTIONS = [
  { value: "month", label: "Este mes" },
  { value: "quarter", label: "Trimestre" },
];
const TEMPLATE: TemplateDefinition = {
  id: "vuelve",
  label: "Que vuelva",
  name: "Clientes que no vuelven",
  description: "Un mensaje a quien pasó su ritmo de visitas, con un hueco sugerido.",
  meta: "3 pasos · 45 días",
  icon: "users",
  tone: "primary",
  items: [
    { label: "Mensaje con su barbero de siempre", weight: 50 },
    { label: "Recordatorio a los 7 días", weight: 30 },
    { label: "Descuento si no reserva", weight: 20 },
  ],
};
const countServices = (ids: readonly string[]) => ({ label: "Vas sumando", value: ids.length === 1 ? "1 servicio" : `${ids.length} servicios` });

/** Anatomía y tamaños de esta familia; sus muestras están en `selection.tsx`. */
export const SELECTION_PARTS = defineScenes({
  "card-selection": {
    anatomia: {
      pieza: {
        lead: "Cada tarjeta es una `SelectableRow`; `CardSelection` las apila a todo el ancho.",
        parts: [
          { mark: "El icono en su recuadro (`leading`): se distingue la opción de un vistazo.", at: "css:[role=radio] > :first-child" },
          { mark: "El nombre: lo que se elige.", at: "SMS" },
          { mark: "La descripción: una línea que dice qué cambia al elegirla.", at: "Llega aunque no tenga internet." },
          { mark: "La marca, siempre a la derecha: llena en la elegida y vacía en las demás.", at: "css:[role=radio] > :last-child" },
        ],
        render: () => <Live start="sms">{(value, setValue) => <CardSelection aria-label="Por dónde avisar" options={CHANNELS} value={value} onChange={setValue} />}</Live>,
      },
    },
  },
  "radio-card-group": {
    anatomia: {
      pieza: {
        lead: "En la app es `CardSelection`: un grupo de opciones del que se elige una.",
        parts: [
          { mark: "La tarjeta entera se toca. La elegida se tiñe y toma el borde del color primario.", at: "css:[role=radio] ^2" },
          { mark: "El icono en su recuadro (`leading`): se distingue la opción de un vistazo.", at: "css:[role=radio] > :first-child" },
          { mark: "El nombre y qué cambia al elegirla. La recomendada se dice aquí, sin etiqueta aparte.", at: ["Al llegar", "Lo más usado: paga en la sucursal."] },
          { mark: "La marca redonda: solo una va llena.", at: "css:[role=radio] > :last-child" },
        ],
        render: () => <Live start="arrive">{(value, setValue) => <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value={value} onChange={setValue} />}</Live>,
      },
    },
  },
  "option-tile": {
    anatomia: {
      pieza: {
        lead: "Todo en una fila que se toca entera. En la app es `SelectableRow`.",
        parts: [
          { mark: "El icono de la opción.", at: "css:[role=radio] > :first-child" },
          { mark: "El nombre y su descripción. Si es la sugerida, dilo en la descripción.", at: ["El equipo", "Todos los barberos de la sucursal."] },
          { mark: "La marca: llena en la elegida.", at: "css:[role=radio] > :last-child" },
        ],
        render: () => (
          <Live start="team">
            {(value, setValue) => (
              <View accessibilityRole="radiogroup" accessibilityLabel="Quién la ve" className="gap-2">
                <SelectableRow checked={value === "team"} label="El equipo" description="Todos los barberos de la sucursal." leading={<IconTile icon="users" />} onPress={() => setValue("team")} />
                <SelectableRow checked={value === "me"} label="Solo yo" description="Nadie más la ve." leading={<IconTile icon="lock" />} onPress={() => setValue("me")} />
              </View>
            )}
          </Live>
        ),
      },
    },
  },
  "checkbox-card-group": {
    anatomia: {
      pieza: {
        lead: "En la app es `CardSelection` con `mode=\"multiple\"`: se eligen varias.",
        parts: [
          { mark: "El icono en su recuadro (`leading`): se distingue la opción de un vistazo.", at: "css:[role=checkbox] > :first-child" },
          { mark: "El nombre: lo que se elige.", at: "Reportes" },
          { mark: "La descripción: una línea que dice qué cambia al elegirla.", at: "Ventas y ocupación por barbero." },
          { mark: "La casilla: cuadrada y con visto, porque caben varias. Tocar otra vez la quita.", at: "css:[role=checkbox] > :last-child" },
        ],
        render: () => <Live start={["reports"]}>{(value, setValue) => <CardSelection mode="multiple" aria-label="Módulos activos" options={MODULES} value={value} onChange={setValue} />}</Live>,
      },
    },
  },
  "segmented-control": {
    anatomia: {
      pieza: {
        lead: "Opciones pegadas sobre una pista, a todo el ancho. En el teléfono la pinta el sistema.",
        parts: [
          { mark: "La pista: el grupo, con su nombre para el lector (`accessibilityLabel`).", at: "css:[role=tablist]" },
          { mark: "El segmento activo, elevado sobre la pista.", at: "css:[role=tab][aria-selected=true]" },
          { mark: "Los demás segmentos, en reposo. Como mucho, cinco en total.", at: ["Semana ^1", "Mes ^1"] },
        ],
        render: () => <Live start="day">{(value, setValue) => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={value} onChange={setValue} />}</Live>,
      },
    },
    tamanos: {
      sm: { skip: "El control del sistema tiene un solo tamaño." },
      md: { note: "El único: el alto lo pone el sistema y va a todo el ancho", render: () => <Live start="week">{(value, setValue) => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={value} onChange={setValue} />}</Live> },
    },
  },
  "template-tile": {
    anatomia: {
      pieza: {
        lead: "La miniatura se dibuja con los tokens: sigue al tema.",
        parts: [
          { mark: "La portada, teñida con el tono de la plantilla.", at: "css:[data-testid=plantilla] [role=button] > :first-child" },
          { mark: "La miniatura: una línea por cada parte, tan larga como su peso.", at: "css:[data-testid=plantilla] [role=button] > :first-child > :first-child" },
          { mark: "El nombre y para qué sirve, en dos líneas como mucho.", at: ["Clientes que no vuelven", "Un mensaje a quien pasó su ritmo de visitas, con un hueco sugerido."] },
          { mark: "La medida (`meta`), que escribe quien tiene el dato.", at: "3 pasos · 45 días" },
        ],
        render: () => (
          <View testID="plantilla">
            <TemplateTile variant="card" template={TEMPLATE} onPress={say("Abre «Clientes que no vuelven»")} />
          </View>
        ),
      },
    },
  },
  "select-mark": {
    anatomia: {
      pieza: {
        lead: "Solo una marca: el nombre y el estado los lleva la fila que la contiene.",
        parts: [
          { mark: "La marca elegida: rellena con el color de la marca y un punto; la casilla lleva un visto.", at: "css:[data-testid=elegida] [role=radio] > :last-child" },
          { mark: "La marca vacía: solo el borde.", at: "css:[data-testid=vacia] [role=radio] > :last-child" },
          { mark: "La fila que la contiene es lo que se toca. El lector lee la fila y salta la marca.", at: "css:[data-testid=elegida] [role=radio]" },
        ],
        render: () => (
          <Live start="centro">
            {(value, setValue) => (
              <View className="gap-2">
                <View testID="elegida">
                  <SelectableRow checked={value === "centro"} label="Centro" description="Calle 12 # 5-40" onPress={() => setValue("centro")} />
                </View>
                <View testID="vacia">
                  <SelectableRow checked={value === "norte"} label="Norte" description="Carrera 15 # 93-20" onPress={() => setValue("norte")} />
                </View>
              </View>
            )}
          </Live>
        ),
      },
    },
    tamanos: {
      sm: {
        hug: true,
        note: "20 px, en sitios estrechos",
        render: () => (
          <View className="flex-row gap-4">
            <SelectMark size="sm" kind="radio" checked />
            <SelectMark size="sm" kind="checkbox" checked />
          </View>
        ),
      },
      default: {
        hug: true,
        note: "24 px, en filas y tarjetas",
        render: () => (
          <View className="flex-row gap-4">
            <SelectMark kind="radio" checked />
            <SelectMark kind="checkbox" checked />
          </View>
        ),
      },
    },
  },
  "selectable-row": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "`leading`: la foto o un icono en su recuadro. Sin foto salen las iniciales.", at: "css:[role=radio] > :first-child" },
          { mark: "El nombre (`label`) y su descripción.", at: ["Mateo Ruiz", "Libre a las 3:30 p. m."] },
          { mark: "La marca de elegir (`SelectMark`): redonda para una, casilla para varias.", at: "css:[role=radio] > :last-child" },
          { mark: "`action`: un botón aparte, al lado de la fila.", at: "Ver ficha ^1" },
        ],
        render: () => (
          <Live start={true}>{(value, setValue) => <SelectableRow
            checked={value}
            label="Mateo Ruiz"
            description="Libre a las 3:30 p. m."
            leading={<Avatar name="Mateo Ruiz" src={MATEO_PHOTO} />}
            onPress={() => setValue(!value)}
            action={<Button variant="link" size="sm" onPress={say("Abre la ficha de Mateo")}>Ver ficha</Button>}
          />}</Live>
        ),
      },
    },
    tamanos: {
      sm: { label: "sm", note: "48 de alto, sin descripción: listas largas", render: () => <Live start={true}>{(value, setValue) => <SelectableRow size="sm" checked={value} label="Mateo Ruiz" leading={<Avatar name="Mateo Ruiz" src={MATEO_PHOTO} size="sm" />} onPress={() => setValue(!value)} />}</Live> },
      default: { note: "56 de alto o más: la de siempre", render: () => <Live start={true}>{(value, setValue) => <SelectableRow checked={value} label="Mateo Ruiz" description="Libre a las 3:30 p. m." leading={<Avatar name="Mateo Ruiz" src={MATEO_PHOTO} />} onPress={() => setValue(!value)} />}</Live> },
      lg: { skip: "En la app las tallas son dos: la de siempre y `sm`." },
    },
  },
  "panel-field": {
    anatomia: {
      pieza: {
        lead: "Se lee como un campo con foto; al tocarlo, la lista se abre en su propia pantalla.",
        parts: [
          { mark: "La foto o el icono (`round` para personas). Sin foto salen las iniciales.", at: "css:[data-testid=campo] > :first-child" },
          { mark: "El nombre del campo (`eyebrow`) y lo elegido.", at: ["Barbero", "Mateo Ruiz"] },
          { mark: "El detalle: una línea más, pequeña.", at: "Su barbero de siempre" },
          { mark: "La flecha apunta a la derecha: entra a otra pantalla, no despliega. Bloqueado, sale un candado.", at: "css:[data-testid=campo] > svg" },
        ],
        render: () => <PanelField testID="campo" eyebrow="Barbero" value="Mateo Ruiz" detail="Su barbero de siempre" imageUrl={MATEO_PHOTO} round onOpen={say("Abre la lista de barberos")} />,
      },
    },
  },
  "inline-list": {
    anatomia: {
      pieza: {
        full: true,
        lead: "En la app la lista ocupa su propia pantalla. Se cierra volviendo atrás.",
        parts: [
          { mark: "La línea de ayuda, bajo el título de la pantalla.", at: "Los servicios de la sucursal." },
          { mark: "La lista, con su propio scroll. Al elegir varios, cada toque guarda.", at: ["css:[role=checkbox]", "Arreglo de barba ^3"] },
          { mark: "El pie (`summary`): lo que llevas, que cambia con cada toque.", at: ["Vas sumando", "2 servicios"] },
          { mark: "«Listo» solo vuelve: ya está todo guardado.", at: "Listo ^1" },
        ],
        render: () => (
          <Live<readonly string[]> start={["corte", "barba"]}>
            {(value, setValue) => <SelectionScreen request={{ title: "¿Qué se va a hacer?", description: "Los servicios de la sucursal.", mode: "multiple", options: SERVICE_OPTIONS, value, onChange: (next) => setValue([...next]), summary: countServices }} />}
          </Live>
        ),
      },
    },
  },
  "date-picker": {
    anatomia: {
      pieza: {
        lead: "Una fila: la etiqueta a la izquierda, la fecha a la derecha y la ayuda o el error debajo.",
        parts: [
          { mark: "La etiqueta nombra la fecha para el lector.", at: "Fecha de la cita" },
          { mark: "La fecha: tocarla abre el calendario del teléfono, que no deja salir de `minDate` y `maxDate`.", at: "css:[role=button]" },
          { mark: "La cruz quita la fecha. Solo sale con `clearable`.", at: "Quitar fecha de la cita" },
          { mark: "La ayuda; con error, el mismo sitio lleva el mensaje en rojo y el borde se tiñe.", at: "Solo desde el 9 de diciembre." },
        ],
        render: () => <Live<Date | null> start={TODAY}>{(value, setValue) => <DatePicker label="Fecha de la cita" description="Solo desde el 9 de diciembre." value={value} onChange={(next) => setValue(next ?? null)} minDate={TODAY} clearable />}</Live>,
      },
    },
  },
  "time-picker": {
    anatomia: {
      pieza: {
        lead: "Un campo que abre la lista de horas en una hoja. La etiqueta va en la misma pieza.",
        parts: [
          { mark: "La etiqueta: también es el título de la hoja.", at: "Abre" },
          { mark: "La hora elegida. No se teclea: tocar el campo abre la lista, ya situada en ella.", at: "css:[role=combobox]" },
          { mark: "La flecha dice que se abre una lista.", at: "css:[role=combobox] svg" },
          { mark: "La ayuda o, si hay, el error en su lugar.", at: "Cada 30 minutos." },
        ],
        render: () => <Live start="09:30">{(value, setValue) => <TimePicker label="Abre" description="Cada 30 minutos." value={value} onChange={setValue} />}</Live>,
      },
    },
    tamanos: {
      default: { note: "44 de alto, a todo el ancho. En Android, 48", render: () => <Live start="09:30">{(value, setValue) => <TimePicker label="Abre" value={value} onChange={setValue} />}</Live> },
      sm: { skip: "En la app hay un solo tamaño: más bajo no se acierta con el dedo." },
    },
  },
  "date-range-picker": {
    anatomia: {
      pieza: {
        lead: "Un campo con las dos fechas. Al tocarlo se abre una hoja: los atajos arriba y las fechas debajo.",
        parts: [
          { mark: "La etiqueta, que también es el título de la hoja.", at: "Periodo" },
          { mark: "El campo: «inicio – fin», o el nombre del atajo puesto.", at: "css:[role=combobox]" },
          { mark: "La ayuda o el error, bajo el campo.", at: "Se compara con el periodo anterior." },
          { mark: "En la hoja, los atajos: tocar uno lo aplica y la cierra.", at: "css:[role=radiogroup]" },
          { mark: "«Desde» y «Hasta», cada una con el calendario del teléfono. No dejan cruzar las fechas.", at: "css:[data-testid=fechas]" },
        ],
        render: () => (
          <View className="gap-stack">
            <Live<DateRange | null> start={WEEK}>{(value, setValue) => <DateRangePicker variant="field" label="Periodo" description="Se compara con el periodo anterior." presets={PRESETS} value={value} onChange={(next) => setValue(next ?? null)} />}</Live>
            <Card>
              <Live start="">{(value, setValue) => <RadioGroup aria-label="Atajos" options={PRESET_OPTIONS} value={value} onValueChange={setValue} />}</Live>
              <View testID="fechas" className="gap-1">
                <Live<Date | null> start={WEEK.from ?? null}>{(value, setValue) => <DatePicker label="Desde" value={value} onChange={(next) => setValue(next ?? null)} clearable />}</Live>
                <Live<Date | null> start={WEEK.to ?? null}>{(value, setValue) => <DatePicker label="Hasta" value={value} onChange={(next) => setValue(next ?? null)} clearable />}</Live>
              </View>
            </Card>
          </View>
        ),
      },
    },
    tamanos: {
      sm: { hug: true, label: "chip", note: "`variant=\"chip\"`: 32 de alto, junto a los filtros. Al dedo responde en 44", render: () => <Live<DateRange | null> start={WEEK}>{(value, setValue) => <DateRangePicker label="Periodo" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      default: { label: "field", note: "`variant=\"field\"`: 44 de alto, en formularios. En Android, 48", render: () => <Live<DateRange | null> start={WEEK}>{(value, setValue) => <DateRangePicker variant="field" label="Periodo" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
    },
  },
  "period-navigator": {
    anatomia: {
      pieza: {
        lead: "Dos filas: arriba el grano; debajo, las flechas, el periodo y «Hoy».",
        parts: [
          { mark: "El grano en un `SegmentedControl`: al cambiarlo se conserva la fecha.", at: "css:[role=tablist]" },
          { mark: "El periodo anterior.", at: "Periodo anterior" },
          { mark: "El periodo escrito. El lector lo anuncia al cambiar.", at: "Septiembre" },
          { mark: "El siguiente: se apaga cuando el periodo ya incluye hoy (`clampToToday`).", at: "Periodo siguiente" },
          { mark: "«Hoy» vuelve al periodo actual. Solo sale cuando miras otro.", at: "Hoy ^1" },
        ],
        render: () => <Live<{ granularity: PeriodGranularity; date: Date }> start={{ granularity: "month", date: SEPTEMBER }}>{(period, setPeriod) => <PeriodNavigator granularity={period.granularity} onGranularityChange={(granularity) => setPeriod({ ...period, granularity })} date={period.date} onDateChange={(date) => setPeriod({ ...period, date })} />}</Live>,
      },
    },
  },
  "period-stepper": {
    anatomia: {
      pieza: {
        lead: "Dos flechas a los lados y el periodo al centro. «Hoy» solo sale cuando se está mirando otro día.",
        parts: [
          { mark: "La flecha de atrás, con su periodo en el nombre: «Día anterior».", at: "Día anterior" },
          { mark: "El periodo, ya escrito. Puede llevar una marca: un festivo, un cierre.", at: ["Vie 25 dic", "Festivo ^1"] },
          { mark: "Con `picker`, esta flecha: tocar el periodo abre el calendario del teléfono.", at: "css:[aria-label='Vie 25 dic. Ir a una fecha'] svg" },
          { mark: "La flecha de adelante. Con `nextDisabled` se apaga.", at: "Día siguiente" },
          { mark: "«Hoy», para volver de un toque.", at: "Hoy ^1" },
        ],
        render: () => (
          <Live start={CHRISTMAS}>
            {(date, setDate) => (
              <PeriodStepper
                label={dayLabel(date)}
                badge={isSameDay(date, CHRISTMAS) ? <Badge variant="caution">Festivo</Badge> : undefined}
                onStep={(direction) => setDate(shiftPeriod(date, "day", direction))}
                previousLabel="Día anterior"
                nextLabel="Día siguiente"
                today={isSameDay(date, TODAY) ? undefined : { label: "Hoy", onSelect: () => setDate(TODAY) }}
                picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }}
              />
            )}
          </Live>
        ),
      },
    },
  },
});
