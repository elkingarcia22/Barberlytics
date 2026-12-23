import { isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { formatPeriodLabel, periodRange, previousPeriodRange, shiftPeriod, toIsoDate } from "@/components/date/periodRange";
import { Badge, IconTile } from "~/vaho/data-display";
import { DatePicker, DateRangePicker, PeriodNavigator, PeriodStepper, TimePicker, type DateRange, type PeriodGranularity } from "~/vaho/date";
import { longDate, shortDate, shortRange, shortWeekday } from "~/vaho/date/dateText";
import { Field } from "~/vaho/forms";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { PanelField, PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { CardSelection, SegmentedControl, SelectableRow, SelectionScreen, SelectMark, type CardOption, type SelectOption } from "~/vaho/selection";
import { TemplateTile } from "~/vaho/templates";
import type { TemplateDefinition } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { DANIELA_PHOTO, MATEO_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";

/** Fechas fijas: la muestra es la misma todos los días. */
const TODAY = new Date(2026, 11, 9);
const NOVEMBER = new Date(2026, 10, 18);
const IN_30_DAYS = new Date(2027, 0, 8);
const NINETY_DAYS_AGO = new Date(2026, 8, 10);
const DECEMBER: DateRange = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) };
const WEEK: DateRange = { from: new Date(2026, 11, 7), to: new Date(2026, 11, 13) };

/** El 25 de septiembre de 2026 es el «hoy» de las fichas de fecha. */
const SEP_9 = new Date(2026, 8, 9);
const SEP_23 = new Date(2026, 8, 23);
const SEP_25 = new Date(2026, 8, 25);
const SEP_29 = new Date(2026, 8, 29);
const DECEMBER_1 = new Date(2026, 11, 1);
const CHRISTMAS = new Date(2026, 11, 25);
const OCT_2 = new Date(2026, 9, 2);
const SEPTEMBER: DateRange = { from: new Date(2026, 8, 1), to: new Date(2026, 8, 30) };

/** El próximo día abierto, sin contar los domingos: el que abre elegido en el calendario de la web. */
function nextOpenDay(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getDay() === 0 ? 1 : 0));
}

const ignore = () => undefined;
/** «vie 25 sep». */
const dayLabel = (date: Date) => `${shortWeekday(date)} ${shortDate(date, date)}`;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const weekLabel = (date: Date) => {
  const { from, to } = periodRange(date, "week");
  return shortRange(from, to, date) ?? "";
};
const toggle = (list: readonly string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

/** Dónde se hace la cita. */
const PLACES: readonly CardOption[] = [
  { value: "shop", label: "En la sucursal", leading: <IconTile icon="barbershop" /> },
  { value: "home", label: "A domicilio", leading: <IconTile icon="home" /> },
];
const SHOP_PLACE: readonly CardOption[] = [{ value: "shop", label: "En la sucursal", description: "La silla de siempre, sin recargo.", leading: <IconTile icon="barbershop" /> }];
const EVENT_PLACE: readonly CardOption[] = [{ value: "event", label: "Evento", description: "Bodas y grados, con varios barberos.", leading: <IconTile icon="users" />, disabled: true }];
const PLANS: readonly CardOption[] = [
  { value: "monthly", label: "Plan corte", description: "Cada mes", leading: <IconTile icon="scissors" /> },
  { value: "full", label: "Corte y barba", description: "Cada mes", leading: <IconTile icon="mustache" /> },
];
/** Lo que se le avisa al cliente. */
const NOTICES: readonly CardOption[] = [
  { value: "reminder", label: "Recordatorio", leading: <IconTile icon="notification" /> },
  { value: "review", label: "Pedir reseña", leading: <IconTile icon="star" /> },
];
const PAYMENTS: readonly CardOption[] = [
  { value: "arrive", label: "Al llegar", description: "El cliente paga en la sucursal." },
  { value: "deposit", label: "Anticipo", description: "Un 30 % al reservar; el resto al llegar." },
  { value: "online", label: "Todo en línea", description: "Pide tarjeta al reservar." },
];
const PAYMENTS_ONE_OFF: readonly CardOption[] = [
  { value: "arrive", label: "Al llegar", description: "El cliente paga en la sucursal." },
  { value: "deposit", label: "Anticipo", description: "Un 30 % al reservar; el resto al llegar." },
  { value: "online", label: "Todo en línea", description: "Conecta primero la pasarela de pagos.", disabled: true },
];
const CHANNELS: readonly CardOption[] = [
  { value: "sms", label: "SMS", description: "Llega aunque no tenga internet.", leading: <IconTile icon="smsCode" /> },
  { value: "email", label: "Correo", description: "Con el recibo y cómo llegar.", leading: <IconTile icon="mail" /> },
  { value: "push", label: "Aviso en la app", description: "Solo si la tiene instalada.", leading: <IconTile icon="notification" /> },
];
const CHANNELS_ONE_OFF: readonly CardOption[] = [
  { value: "sms", label: "SMS", description: "Llega aunque no tenga internet." },
  { value: "email", label: "Correo", description: "Con el recibo y cómo llegar." },
  { value: "push", label: "Aviso en la app", description: "Todavía no está disponible.", disabled: true },
];
const PAY_MODELS: readonly CardOption[] = [
  { value: "commission", label: "Comisión", description: "Lo más usado: un porcentaje de cada servicio cobrado." },
  { value: "rent", label: "Renta", description: "El barbero paga un valor fijo por la silla." },
  { value: "salary", label: "Salario", description: "Un valor fijo por semana, cobre lo que cobre." },
];
const MODULES: readonly CardOption[] = [
  { value: "reports", label: "Reportes", description: "Ventas y ocupación por barbero.", leading: <IconTile icon="chart" /> },
  { value: "reminders", label: "Recordatorios", description: "Un mensaje antes de cada cita.", leading: <IconTile icon="notification" /> },
  { value: "loyalty", label: "Fidelización", description: "Premia a quien vuelve.", leading: <IconTile icon="loyalty" /> },
];
const VISIBILITY = [
  { value: "team", label: "El equipo", detail: "Todos los barberos de la sucursal.", icon: "users" },
  { value: "me", label: "Solo yo", detail: "Nadie más la ve.", icon: "lock" },
  { value: "all", label: "Todas las sucursales", detail: "También quienes trabajan en otra.", icon: "building" },
] as const;
const BRANCHES = [
  { id: "centro", name: "Centro", address: "Calle 12 # 5-40" },
  { id: "norte", name: "Norte", address: "Carrera 15 # 93-20" },
  { id: "chapinero", name: "Chapinero", address: "Calle 63 # 9-15" },
];
const SERVICES = [
  { id: "corte", name: "Corte clásico", detail: "30 min · $ 35.000" },
  { id: "barba", name: "Arreglo de barba", detail: "20 min · $ 20.000" },
  { id: "cejas", name: "Perfilado de cejas", detail: "10 min · $ 12.000" },
];
const SERVICE_OPTIONS: readonly SelectOption[] = [
  { value: "corte", label: "Corte clásico", detail: "30 min · $ 35.000", section: "Corte" },
  { value: "fade", label: "Fade", detail: "45 min · $ 38.000", section: "Corte" },
  { value: "nino", label: "Corte de niño", detail: "30 min · $ 25.000", section: "Corte" },
  { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000", section: "Barba y cejas" },
  { value: "afeitado", label: "Afeitado con toalla", detail: "30 min · $ 28.000", section: "Barba y cejas" },
  { value: "cejas", label: "Perfilado de cejas", detail: "10 min · $ 12.000", section: "Barba y cejas" },
];
const TWO_SERVICES: readonly SelectOption[] = [
  { value: "corte", label: "Corte clásico" },
  { value: "fade", label: "Fade" },
];
const SLOT_OPTIONS: readonly SelectOption[] = ["mié 1:00 p. m.", "mié 4:00 p. m.", "vie 1:00 p. m."].map((slot) => ({ value: slot, label: slot }));
const countServices = (ids: readonly string[]) => ({ label: "Vas sumando", value: ids.length === 1 ? "1 servicio" : `${ids.length} servicios` });

const pickedServices = (ids: readonly string[]) => ({ label: "Elegido", value: TWO_SERVICES.filter(({ value }) => ids.includes(value)).map(({ label }) => label).join(", ") });

const VIEWS = [
  { value: "day", label: "Día" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
];
const PERIODS = [
  { value: "7d", label: "7 días" },
  { value: "30d", label: "30 días" },
  { value: "90d", label: "90 días" },
  { value: "custom", label: "Elegir", disabled: true },
];
const PRESETS = [
  { id: "month", label: "Este mes" },
  { id: "quarter", label: "Trimestre" },
  { id: "year", label: "12 meses" },
];
const RANGE_PRESETS = [
  { id: "7", label: "7 días" },
  { id: "30", label: "30 días" },
  { id: "90", label: "Trimestre" },
];
const NAMED_PERIODS = [
  { id: "today", label: "Hoy" },
  { id: "last_7_days", label: "Últimos 7 días" },
  { id: "last_30_days", label: "Últimos 30 días" },
  { id: "this_month", label: "Este mes" },
];
/** Un atajo o unas fechas a mano: poner uno quita lo otro. */
interface PresetRange {
  preset: string | null;
  range: DateRange | null;
}
const TAKEN_HOURS = ["10:00", "10:30"];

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
const REVIEW_TEMPLATE: TemplateDefinition = {
  id: "resena",
  label: "Reseñas",
  name: "Pedir reseña",
  description: "Al día siguiente de cobrar, solo a quien salió contento.",
  meta: "2 pasos · Cada cita",
  icon: "star",
  tone: "positive",
  items: [
    { label: "Pregunta de satisfacción", weight: 60 },
    { label: "Enlace a Google", weight: 40 },
  ],
};
const LAUNCH_TEMPLATE: TemplateDefinition = {
  id: "lanzamiento",
  label: "Lanzamiento",
  name: "Nuevo servicio",
  description: "Anuncia la limpieza facial a los clientes de barba.",
  meta: "2 pasos · Una vez",
  icon: "notification",
  tone: "warning",
  items: [
    { label: "Anuncio con la foto del servicio", weight: 70 },
    { label: "Recordatorio a la semana", weight: 30 },
  ],
};
const MORE_TEMPLATES: TemplateDefinition = { ...TEMPLATE, id: "ver-mas", label: "Ver más plantillas", name: "Ver más plantillas", description: "Abre el catálogo completo.", meta: "Todo el catálogo", icon: "templates", tone: "neutral", items: [] };

function CardsWithIcons() {
  const [channel, setChannel] = React.useState<string | null>(null);
  return (
    <Field label="Por dónde avisar" description="Podrás cambiarlo después.">
      <CardSelection aria-label="Por dónde avisar" options={CHANNELS} value={channel} onChange={setChannel} />
    </Field>
  );
}

function CardsWithError() {
  const [payment, setPayment] = React.useState<string | null>(null);
  return (
    <Field label="Cómo se cobra la reserva" error={payment ? undefined : "Elige cómo se cobra para continuar."}>
      <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS_ONE_OFF} value={payment} onChange={setPayment} />
    </Field>
  );
}

function CardsInOneColumn() {
  const [payment, setPayment] = React.useState<string | null>("arrive");
  return <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value={payment} onChange={setPayment} />;
}

function ChannelForm() {
  const [channel, setChannel] = React.useState<string | null>(null);
  const [tried, setTried] = React.useState(false);
  return (
    <View className="gap-section">
      <Field label="Canal" error={tried && !channel ? "Elige un canal." : undefined}>
        <CardSelection aria-label="Canal" options={CHANNELS} value={channel} onChange={setChannel} />
      </Field>
      <Button onPress={() => (channel ? toast.success("Preferencia guardada") : setTried(true))}>Guardar preferencia</Button>
    </View>
  );
}

function PayModelCards() {
  const [model, setModel] = React.useState<string | null>("commission");
  return (
    <Field label="Cómo se le paga">
      <CardSelection aria-label="Cómo se le paga" options={PAY_MODELS} value={model} onChange={setModel} />
    </Field>
  );
}

function VisibilityRows() {
  const [visibility, setVisibility] = React.useState("team");
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Quién la ve" className="gap-2">
      {VISIBILITY.map((option) => (
        <SelectableRow
          key={option.value}
          checked={visibility === option.value}
          label={option.label}
          description={option.detail}
          leading={<IconTile icon={option.icon} />}
          onPress={() => setVisibility(option.value)}
        />
      ))}
    </View>
  );
}

function CompactRows() {
  const [picked, setPicked] = React.useState<readonly string[]>(["team"]);
  return (
    <View className="gap-2">
      {VISIBILITY.map((option) => (
        <SelectableRow
          key={option.value}
          role="checkbox"
          size="sm"
          checked={picked.includes(option.value)}
          label={option.label}
          leading={<IconTile icon={option.icon} size="sm" />}
          onPress={() => setPicked(toggle(picked, option.value))}
        />
      ))}
    </View>
  );
}

function ModuleCards() {
  const [modules, setModules] = React.useState<string[]>(["reports", "reminders"]);
  return (
    <Field label="Módulos activos" description="Puedes activar varios.">
      <CardSelection mode="multiple" aria-label="Módulos activos" options={MODULES} value={modules} onChange={setModules} />
    </Field>
  );
}

function ModulesWithMinimum() {
  const [modules, setModules] = React.useState<string[]>(["reports"]);
  return (
    <Field label="Elige al menos un módulo" error={modules.length === 0 ? "Elige al menos uno." : undefined}>
      <CardSelection mode="multiple" aria-label="Elige al menos un módulo" options={MODULES} value={modules} onChange={setModules} />
    </Field>
  );
}

function ModulesWithMaximum() {
  const [modules, setModules] = React.useState<string[]>(["reports", "loyalty"]);
  const isFull = modules.length >= 2;
  return (
    <Field label="Elige hasta dos" description={`${modules.length} de 2`}>
      <CardSelection
        mode="multiple"
        aria-label="Elige hasta dos"
        options={MODULES.map((option) => ({ ...option, disabled: isFull && !modules.includes(option.value) }))}
        value={modules}
        onChange={setModules}
      />
    </Field>
  );
}

function ViewSwitch() {
  const [view, setView] = React.useState("day");
  return <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={view} onChange={setView} />;
}

function PeriodSwitch() {
  const [period, setPeriod] = React.useState("30d");
  return <SegmentedControl accessibilityLabel="Periodo" options={PERIODS} value={period} onChange={setPeriod} />;
}

function StatusSwitch() {
  const [status, setStatus] = React.useState("active");
  return (
    <Field label="Estado" description="Filtra la lista de servicios.">
      <SegmentedControl
        accessibilityLabel="Estado"
        options={[
          { value: "all", label: "Todos", count: 14 },
          { value: "active", label: "Activos", count: 12 },
          { value: "off", label: "Fuera", count: 2 },
        ]}
        value={status}
        onChange={setStatus}
      />
    </Field>
  );
}

function BranchRows() {
  const [branch, setBranch] = React.useState("centro");
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Sucursal" className="gap-2">
      {BRANCHES.map(({ id, name, address }) => (
        <SelectableRow
          key={id}
          checked={branch === id}
          label={name}
          description={address}
          leading={<IconTile icon="building" />}
          onPress={() => setBranch(id)}
          action={<Button variant="ghost" size="icon" aria-label={`Ver detalle de ${name}`} onPress={say(`Abre la sucursal ${name}`)}><ThemaIcon name="info" /></Button>}
        />
      ))}
    </View>
  );
}

function ServiceRows() {
  const [picked, setPicked] = React.useState<readonly string[]>(["corte"]);
  return (
    <View className="gap-2">
      {SERVICES.map(({ id, name, detail }) => (
        <SelectableRow
          key={id}
          role="checkbox"
          checked={picked.includes(id)}
          label={name}
          description={detail}
          leading={<IconTile icon="scissors" />}
          onPress={() => setPicked(toggle(picked, id))}
        />
      ))}
    </View>
  );
}

function SelectAllRows() {
  const [picked, setPicked] = React.useState<readonly string[]>(["corte", "barba"]);
  const isAll = picked.length === SERVICES.length;
  return (
    <View className="gap-2">
      <SelectableRow role="checkbox" size="sm" markPosition="start" checked={isAll} label="Elegir todos" onPress={() => setPicked(isAll ? [] : SERVICES.map(({ id }) => id))} />
      {SERVICES.map(({ id, name }) => (
        <SelectableRow key={id} role="checkbox" size="sm" markPosition="start" checked={picked.includes(id)} label={name} onPress={() => setPicked(toggle(picked, id))} />
      ))}
    </View>
  );
}

function SlotThenBook() {
  const [slot, setSlot] = React.useState<string | null>("mié 1:00 p. m.");
  return (
    <View className="gap-3">
      <PickerField
        field={{ eyebrow: "Para agendarlo", value: slot ?? "", placeholder: "Elige un hueco", icon: "clock" }}
        list={{ title: "Para agendarlo", description: "Huecos reales con su barbero.", options: SLOT_OPTIONS, value: slot, onChange: (next) => setSlot(String(next)) }}
      />
      <Button fullWidth disabled={!slot} onPress={say("Cita agendada")}>{slot ? `Agendar ${slot}` : "Elige un hueco"}</Button>
    </View>
  );
}

function ServicesField() {
  const [services, setServices] = React.useState<readonly string[]>(["corte"]);
  const names = SERVICE_OPTIONS.filter(({ value }) => services.includes(value)).map(({ label }) => label);
  return (
    <PickerField
      field={{ eyebrow: "Servicios", value: names.join(", "), placeholder: "Elige los servicios", icon: "scissors" }}
      list={{
        title: "¿Qué se va a hacer?",
        description: "Los servicios de la sucursal.",
        multiple: true,
        options: SERVICE_OPTIONS,
        value: services,
        onChange: (next) => setServices([...next]),
        summary: countServices,
      }}
    />
  );
}

function ControlledDate() {
  const [date, setDate] = React.useState<Date | null>(null);
  return <DatePicker label="Fecha de la cita" value={date} onChange={(next) => setDate(next ?? null)} clearable />;
}

function BirthDate() {
  const [date, setDate] = React.useState<Date | null>(new Date(1990, 2, 15));
  return <DatePicker label="Fecha de nacimiento" value={date} onChange={(next) => setDate(next ?? null)} maxDate={TODAY} clearable />;
}

function BoundedDate() {
  const [date, setDate] = React.useState<Date | null>(new Date(2026, 11, 12));
  return <DatePicker label="Fecha de inicio" description="Solo del 9 de diciembre al 8 de enero." value={date} onChange={(next) => setDate(next ?? null)} minDate={TODAY} maxDate={IN_30_DAYS} />;
}

function OpeningTime() {
  const [open, setOpen] = React.useState<string | null>("09:30");
  return <TimePicker label="Abre" value={open} onChange={setOpen} />;
}

function FreeTime() {
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <TimePicker
      label="Hora de la cita"
      min="08:00"
      max="12:00"
      isTimeDisabled={(hour) => (TAKEN_HOURS.includes(hour) ? "Ya tiene cita" : false)}
      value={time}
      onChange={setTime}
    />
  );
}

function RangeWithPresets() {
  const [range, setRange] = React.useState<DateRange | null>(null);
  const [preset, setPreset] = React.useState<string | null>("month");
  return (
    <DateRangePicker
      label="Periodo"
      presets={PRESETS}
      preset={preset}
      onPresetChange={(id) => {
        setPreset(id);
        setRange(null);
      }}
      value={range}
      onChange={(next) => {
        setRange(next ?? null);
        setPreset(null);
      }}
    />
  );
}

function ControlledRange() {
  const [range, setRange] = React.useState<DateRange | null>(null);
  return <DateRangePicker variant="field" label="Periodo del informe" value={range} onChange={(next) => setRange(next ?? null)} />;
}

function RangeOfTheMonth() {
  const [range, setRange] = React.useState<DateRange | null>(DECEMBER);
  return <DateRangePicker variant="field" label="Mes en curso" value={range} onChange={(next) => setRange(next ?? null)} />;
}

function BoundedRange() {
  const [range, setRange] = React.useState<DateRange | null>(WEEK);
  return <DateRangePicker variant="field" label="Últimos 90 días" description="Hasta el 13 de diciembre." value={range} onChange={(next) => setRange(next ?? null)} minDate={NINETY_DAYS_AGO} maxDate={WEEK.to} />;
}

function PeriodToQuery() {
  const [granularity, setGranularity] = React.useState<PeriodGranularity>("week");
  const [date, setDate] = React.useState(NOVEMBER);
  const { from, to } = periodRange(date, granularity);
  const previous = previousPeriodRange(date, granularity);
  return (
    <View className="gap-3">
      <PeriodNavigator granularity={granularity} onGranularityChange={setGranularity} date={date} onDateChange={setDate} />
      <Text size="sm" tone="secondary">{`Consulta: ${toIsoDate(from)} a ${toIsoDate(to)}`}</Text>
      <Text size="sm" tone="muted">{`Compara con: ${toIsoDate(previous.from)} a ${toIsoDate(previous.to)}`}</Text>
    </View>
  );
}

/** La fecha ya escrita y para qué sirve, como en la web. */
function Written({ items }: { items: readonly { text: string; use: string }[] }) {
  return (
    <View className="gap-2">
      {items.map((item) => (
        <View key={item.use} className="rounded-xl border border-border/60 bg-card px-4 py-3">
          <Text weight="semibold" tabular>{item.text}</Text>
          <Text size="xs" tone="muted">{item.use}</Text>
        </View>
      ))}
    </View>
  );
}

export const SELECTION_SCENES = defineScenes({
  "card-selection": {
    tipos: {
      icon: {
        note: "El icono va en leading y reconoce la opción antes de leerla.",
        render: () => (
          <Live start="shop">
            {(value, setValue) => (
              <CardSelection
                aria-label="Dónde es la cita"
                value={value}
                onChange={setValue}
                options={[
                  { value: "shop", label: "En la sucursal", leading: <IconTile icon="barbershop" /> },
                  { value: "home", label: "A domicilio", leading: <IconTile icon="home" /> },
                ]}
              />
            )}
          </Live>
        ),
      },
      eyebrow: { skip: "En la app la tarjeta no lleva etiquetas: lo que la distingue va en la descripción." },
      column: { note: "En el teléfono siempre va en una columna, sin pedirla.", render: () => <Live start="home">{(value, setValue) => <CardSelection aria-label="Dónde es la cita" options={PLACES} value={value} onChange={setValue} />}</Live> },
    },
    casos: {
      campaign: {
        label: "Tipo de campaña",
        note: "Se elige al tocarla: queda marcada y suelta la anterior.",
        render: () => (
          <Live start="birthday">
            {(value, setValue) => (
              <CardSelection
                aria-label="Tipo de campaña"
                value={value}
                onChange={setValue}
                options={[
                  { value: "return", label: "Que vuelvan", description: "Clientes que pasaron su ritmo.", leading: <IconTile icon="loyalClients" /> },
                  { value: "birthday", label: "Cumpleaños", description: "Un detalle la semana de su día.", leading: <IconTile icon="award" /> },
                  { value: "review", label: "Reseña", description: "Pedirla al día siguiente.", leading: <IconTile icon="star" /> },
                ]}
              />
            )}
          </Live>
        ),
      },
      basic: { label: "Con iconos", note: "Toda la tarjeta se toca; la marca está siempre a la derecha.", render: () => <CardsWithIcons /> },
      validation: { label: "Error y opción deshabilitada", note: "El error lo pone el Field y desaparece al elegir.", render: () => <CardsWithError /> },
      "single-column": { note: "Las tarjetas se apilan a todo el ancho del teléfono.", render: () => <CardsInOneColumn /> },
    },
    estados: {
      empty: { render: () => <Live<string | null> start={null}>{(value, setValue) => <CardSelection aria-label="Dónde es la cita" options={SHOP_PLACE} value={value} onChange={setValue} />}</Live> },
      selected: { render: () => <Live start="shop">{(value, setValue) => <CardSelection aria-label="Dónde es la cita" options={SHOP_PLACE} value={value} onChange={setValue} />}</Live> },
      error: {
        note: "El Field muestra el mensaje bajo las tarjetas.",
        render: () => (
          <Live<string | null> start={null}>{(value, setValue) => <Field label="¿Dónde?" error={value ? undefined : "Elige dónde se hace la cita."}>
            <CardSelection aria-label="¿Dónde?" options={PLACES} value={value} onChange={setValue} />
          </Field>}</Live>
        ),
      },
      disabled: { render: () => <CardSelection aria-label="Dónde es la cita" options={EVENT_PLACE} value={null} onChange={ignore} /> },
    },
  },
  "radio-card-group": {
    tipos: {
      two: { skip: "En el teléfono las tarjetas van en una columna: en dos, el texto no cabe." },
      one: { note: "La forma de la app: CardSelection, que elige una.", render: () => <Live start="home">{(value, setValue) => <CardSelection aria-label="Dónde es la cita" options={PLACES} value={value} onChange={setValue} />}</Live> },
      form: {
        note: "El Field pone la etiqueta; el valor lo guarda tu pantalla.",
        render: () => (
          <Field label="Plan">
            <Live start="full">{(value, setValue) => <CardSelection aria-label="Plan" options={PLANS} value={value} onChange={setValue} />}</Live>
          </Field>
        ),
      },
    },
    casos: {
      keyboard: { skip: "En el teléfono no se elige con flechas: se toca la tarjeta." },
      form: { note: "Guarda sin elegir para ver el error del Field.", render: () => <ChannelForm /> },
      "single-column": { label: "Con la recomendada", note: "La descripción dice cuál es la más usada, sin elegirla por nadie.", render: () => <PayModelCards /> },
    },
    estados: {
      empty: { render: () => <Live<string | null> start={null}>{(value, setValue) => <CardSelection aria-label="Canal" options={CHANNELS} value={value} onChange={setValue} />}</Live> },
      selected: { render: () => <Live start="email">{(value, setValue) => <CardSelection aria-label="Canal" options={CHANNELS} value={value} onChange={setValue} />}</Live> },
      error: {
        render: () => (
          <Live<string | null> start={null}>{(value, setValue) => <Field label="Canal" error={value ? undefined : "Elige un canal."}>
            <CardSelection aria-label="Canal" options={CHANNELS} value={value} onChange={setValue} />
          </Field>}</Live>
        ),
      },
      disabled: { render: () => <CardSelection disabled aria-label="Canal" options={CHANNELS} value="sms" onChange={ignore} /> },
    },
  },
  "option-tile": {
    tipos: {
      row: {
        note: "Icono, nombre y descripción; la marca a la derecha. En la app es SelectableRow.",
        render: () => <Live start={true}>{(value, setValue) => <SelectableRow checked={value} label="Tarjeta" description="Datáfono de la sucursal." leading={<IconTile icon="wallet" />} onPress={() => setValue(!value)} />}</Live>,
      },
      compact: {
        note: "size=\"sm\" y sin descripción: baja a 48 de alto, que aún se toca bien.",
        render: () => (
          <Live start="cash">
            {(value, setValue) => (
              <View accessibilityRole="radiogroup" accessibilityLabel="Cómo paga" className="gap-2">
                <SelectableRow size="sm" checked={value === "cash"} label="Efectivo" leading={<IconTile icon="cashRegister" size="sm" />} onPress={() => setValue("cash")} />
                <SelectableRow size="sm" checked={value === "card"} label="Tarjeta" leading={<IconTile icon="wallet" size="sm" />} onPress={() => setValue("card")} />
              </View>
            )}
          </Live>
        ),
      },
      stacked: { skip: "En la app las opciones van en filas: lado a lado, el nombre se corta con letra grande." },
    },
    casos: {
      list: { note: "Las filas se apilan; quien las contiene lleva el papel de grupo para el lector.", render: () => <VisibilityRows /> },
      compact: { label: "Compacto, selección múltiple", note: "Sin descripción y con casilla: se pueden elegir varias.", render: () => <CompactRows /> },
      stacked: { skip: "En la app las opciones van en filas: lado a lado, el nombre se corta con letra grande." },
    },
    estados: {
      rest: { render: () => <Live start={false}>{(value, setValue) => <SelectableRow checked={value} label="Efectivo" description="Se cuadra en la caja del día." leading={<IconTile icon="cashRegister" />} onPress={() => setValue(!value)} />}</Live> },
      selected: { render: () => <Live start={true}>{(value, setValue) => <SelectableRow checked={value} label="Efectivo" description="Se cuadra en la caja del día." leading={<IconTile icon="cashRegister" />} onPress={() => setValue(!value)} />}</Live> },
      disabled: { render: () => <SelectableRow disabled checked={false} label="Saldo a favor" description="Tiene $ 20.000 disponibles." leading={<IconTile icon="loyalty" />} onPress={ignore} /> },
    },
  },
  "checkbox-card-group": {
    tipos: {
      two: { skip: "En el teléfono las tarjetas van en una columna: en dos, el texto no cabe." },
      one: { note: "La forma de la app: CardSelection con mode=\"multiple\".", render: () => <Live start={["reminder", "review"]}>{(value, setValue) => <CardSelection mode="multiple" aria-label="Avisos al cliente" options={NOTICES} value={value} onChange={setValue} />}</Live> },
      badge: { skip: "En la app la tarjeta no lleva etiquetas: lo que la distingue va en la descripción." },
    },
    casos: {
      basic: { render: () => <ModuleCards /> },
      minimum: { render: () => <ModulesWithMinimum /> },
      maximum: { render: () => <ModulesWithMaximum /> },
    },
    estados: {
      none: { render: () => <Live<string[]> start={[]}>{(value, setValue) => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={value} onChange={setValue} />}</Live> },
      some: { render: () => <Live start={["sms", "email"]}>{(value, setValue) => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={value} onChange={setValue} />}</Live> },
      error: {
        render: () => (
          <Live<string[]> start={[]}>{(value, setValue) => <Field label="Por dónde avisar" error={value.length ? undefined : "Elige al menos uno."}>
            <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={value} onChange={setValue} />
          </Field>}</Live>
        ),
      },
      disabled: { render: () => <Live start={["sms"]}>{(value, setValue) => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS_ONE_OFF} value={value} onChange={setValue} />}</Live> },
    },
  },
  "segmented-control": {
    tipos: {
      solid: { note: "El activo se eleva sobre la pista. En el teléfono lo pinta el sistema.", render: () => <Live start="day">{(value, setValue) => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={value} onChange={setValue} />}</Live> },
      outline: { skip: "El control del sistema tiene una sola forma: la sólida." },
      underline: { skip: "El control del sistema tiene una sola forma: la sólida." },
      icons: { skip: "En la app el segmento lleva texto y, si acaso, un número: el sistema no mezcla iconos." },
    },
    casos: {
      client: { label: "Secciones de una ficha", render: () => <Live start="summary">{(value, setValue) => <SegmentedControl accessibilityLabel="Ficha del cliente" options={[{ value: "summary", label: "Resumen" }, { value: "visits", label: "Visitas" }, { value: "payments", label: "Pagos" }]} value={value} onChange={setValue} />}</Live> },
      views: { label: "Cambio de vista", note: "De dos a cinco opciones cortas, a todo el ancho.", render: () => <ViewSwitch /> },
      periods: { label: "Periodos con una opción deshabilitada", render: () => <PeriodSwitch /> },
      underline: { label: "Con etiqueta y número", note: "El Field pone la etiqueta y la ayuda; count suma un número al lado.", render: () => <StatusSwitch /> },
    },
    estados: {
      default: { render: () => <Live start="week">{(value, setValue) => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={value} onChange={setValue} />}</Live> },
      "option-disabled": { render: () => <Live start="30d">{(value, setValue) => <SegmentedControl accessibilityLabel="Periodo" options={PERIODS} value={value} onChange={setValue} />}</Live> },
      disabled: { render: () => <SegmentedControl disabled accessibilityLabel="Vista de la agenda" options={VIEWS} value="day" onChange={ignore} /> },
      error: {
        note: "El Field pone el mensaje debajo.",
        render: () => (
          <Field label="Vista de la agenda" error="No se guardó la vista. Intenta de nuevo.">
            <Live start="day">{(value, setValue) => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value={value} onChange={setValue} />}</Live>
          </Field>
        ),
      },
    },
  },
  "template-tile": {
    tipos: {
      compact: { hug: true, note: "Nombre y medida, a 240 de ancho: para un estante que se desliza.", render: () => <TemplateTile template={TEMPLATE} onPress={say("Abre «Clientes que no vuelven»")} /> },
      card: { note: "Portada teñida, nombre, para qué sirve y medida: la recomendada o una galería.", render: () => <TemplateTile variant="card" template={REVIEW_TEMPLATE} onPress={say("Abre «Pedir reseña»")} /> },
      row: { render: () => <TemplateTile variant="row" template={LAUNCH_TEMPLATE} onPress={say("Abre «Nuevo servicio»")} /> },
      dashed: { hug: true, render: () => <TemplateTile dashed template={MORE_TEMPLATES} onPress={say("Abre el catálogo de plantillas")} /> },
    },
    casos: {
      brand: { label: "primary", note: "tone=\"primary\": el color de la marca.", render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "primary" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
      positive: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "positive" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
      warning: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "warning" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
      negative: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "negative" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
      neutral: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "neutral" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
      ai: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "ai" }} onPress={say("Abre «Clientes que no vuelven»")} /> },
    },
    estados: {
      rest: { hug: true, render: () => <TemplateTile template={TEMPLATE} onPress={say("Abre «Clientes que no vuelven»")} /> },
      focus: { skip: "En el teléfono no hay foco de teclado: la ficha responde al pulsarla." },
    },
  },
  "select-mark": {
    tipos: {
      radio: { hug: true, note: "kind=\"radio\": se elige una (sucursal, barbero).", render: () => <SelectMark kind="radio" checked /> },
      checkbox: { hug: true, render: () => <SelectMark kind="checkbox" checked /> },
    },
    estados: {
      empty: {
        hug: true,
        render: () => (
          <View className="flex-row gap-4">
            <SelectMark kind="radio" />
            <SelectMark kind="checkbox" />
          </View>
        ),
      },
      checked: {
        hug: true,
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
    tipos: {
      radio: { render: () => <Live start={true}>{(value, setValue) => <SelectableRow role="radio" checked={value} label="Sede Chapinero" description="Cra. 13 # 63-40" leading={<IconTile icon="barbershop" />} onPress={() => setValue(!value)} />}</Live> },
      checkbox: { render: () => <Live start={true}>{(value, setValue) => <SelectableRow role="checkbox" checked={value} label="Corte clásico" description="30 min · $ 35.000" leading={<IconTile icon="scissors" />} onPress={() => setValue(!value)} />}</Live> },
      action: {
        note: "action pone un botón aparte, al lado de la marca.",
        render: () => <Live start={false}>{(value, setValue) => <SelectableRow checked={value} label="Sede Usaquén" description="Cl. 119 # 6-12" leading={<IconTile icon="barbershop" />} onPress={() => setValue(!value)} action={<Button variant="link" size="sm" onPress={say("Abre el mapa")}>Ver en el mapa</Button>} />}</Live>,
      },
      start: { render: () => <Live start={true}>{(value, setValue) => <SelectableRow role="radio" markPosition="start" checked={value} label="Sede Chapinero" description="Cra. 13 # 63-40" leading={<IconTile icon="barbershop" />} onPress={() => setValue(!value)} />}</Live> },
    },
    casos: {
      radio: { note: "La marca es un círculo. El detalle es otro botón, al lado de la fila y no dentro.", render: () => <BranchRows /> },
      checkbox: { note: "Con role=\"checkbox\" la marca es una casilla y se eligen varias.", render: () => <ServiceRows /> },
      "select-all": { render: () => <SelectAllRows /> },
    },
    estados: {
      rest: { render: () => <Live start={false}>{(value, setValue) => <SelectableRow checked={value} label="Sede Chapinero" description="Cra. 13 # 63-40" leading={<IconTile icon="barbershop" />} onPress={() => setValue(!value)} />}</Live> },
      checked: { note: "Borde y fondo de marca en toda la fila.", render: () => <Live start={true}>{(value, setValue) => <SelectableRow checked={value} label="Sede Chapinero" description="Cra. 13 # 63-40" leading={<IconTile icon="barbershop" />} onPress={() => setValue(!value)} />}</Live> },
      disabled: { render: () => <SelectableRow disabled checked={false} label="Sede Usaquén" description="Cl. 119 # 6-12" leading={<IconTile icon="barbershop" />} onPress={ignore} /> },
    },
  },
  "panel-field": {
    tipos: {
      value: { note: "Nombre del campo, lo elegido y un detalle. La flecha dice que entra a su lista.", render: () => <PanelField eyebrow="Barbero" value="Mateo Ruiz" detail="Su barbero de siempre" imageUrl={MATEO_PHOTO} round onOpen={say("Abre la lista de barberos")} /> },
      empty: { render: () => <PanelField eyebrow="Servicio" value="" placeholder="Elige el servicio" icon="scissors" onOpen={say("Abre la lista de servicios")} /> },
      locked: { note: "Con candado y su porqué. Al tocarlo, un aviso lo repite.", render: () => <PanelField eyebrow="Barbero" value="Daniela Osorio" imageUrl={DANIELA_PHOTO} round locked lockedHint="Es la columna de esta barbera" /> },
      action: { render: () => <PanelField eyebrow="Cliente" value="Santiago Pérez" detail="12 visitas" round action={<Button variant="link" size="sm" onPress={say("Abre su historial")}>Ver historial</Button>} /> },
    },
    casos: {
      "inline-footer": { label: "Elegir y confirmar", note: "La lista se abre en su pantalla. Al volver, el botón dice qué va a pasar.", render: () => <SlotThenBook /> },
    },
    estados: {
      closed: { label: "En reposo", render: () => <PanelField eyebrow="Hora" value="3:30 p. m." detail="Mié 9 dic" icon="clock" onOpen={say("Abre las horas libres")} /> },
      open: { skip: "En la app la lista se abre en su propia pantalla: el campo no queda abierto." },
      empty: { render: () => <PanelField eyebrow="Barbero" value="" placeholder="Elige el barbero" round onOpen={say("Abre la lista de barberos")} /> },
      locked: { render: () => <PanelField eyebrow="Cliente" value="Santiago Pérez" round locked lockedHint="La cita ya se cobró" /> },
    },
  },
  "inline-list": {
    tipos: {
      footer: {
        full: true,
        label: "Con lo elegido al pie",
        note: "Para elegir varios: cada toque guarda y el pie dice lo que llevas.",
        render: () => (
          <Live<readonly string[]> start={["fade"]}>
            {(value, setValue) => <SelectionScreen request={{ title: "¿Qué se va a hacer?", mode: "multiple", options: TWO_SERVICES, value, onChange: (next) => setValue([...next]), summary: pickedServices }} />}
          </Live>
        ),
      },
      plain: {
        full: true,
        note: "Para elegir uno: tocarlo elige y vuelve.",
        render: () => <Live start="fade">{(value, setValue) => <SelectionScreen key={value} request={{ title: "¿Qué se va a hacer?", mode: "single", options: TWO_SERVICES, value, onChange: (next) => setValue(String(next)) }} />}</Live>,
      },
    },
    casos: {
      basic: { label: "Desde su campo", note: "PickerField une el campo y su lista, que se abre en otra pantalla.", render: () => <ServicesField /> },
    },
  },
  "date-picker": {
    tipos: {
      label: { note: "La etiqueta a la izquierda y la fecha a la derecha, como en los ajustes del teléfono.", render: () => <Live<Date | null> start={SEP_25}>{(value, setValue) => <DatePicker label="Fecha de la cita" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      bare: { skip: "En la app la fecha siempre lleva su etiqueta en la misma fila." },
      help: { render: () => <Live<Date | null> start={OCT_2}>{(value, setValue) => <DatePicker label="Inicio de la promoción" description="Solo desde hoy." minDate={SEP_25} value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      locale: { skip: "En la app el idioma no se elige por campo: es el mismo en toda la app." },
    },
    casos: {
      basic: { note: "El valor lo guarda tu pantalla. clearable suma un botón para quitar la fecha.", render: () => <ControlledDate /> },
      bounded: { note: "El calendario del sistema no deja elegir fuera de minDate y maxDate.", render: () => <BoundedDate /> },
      "birth-date": { note: "El año se elige en el calendario del teléfono, sin pasar mes a mes.", render: () => <BirthDate /> },
      locale: { skip: "En la app el idioma no se elige por campo: es el mismo en toda la app." },
    },
    estados: {
      empty: { note: "«Elegir» dice que falta la fecha.", render: () => <Live<Date | null> start={null}>{(value, setValue) => <DatePicker label="Fecha de la cita" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      filled: { render: () => <Live<Date | null> start={nextOpenDay()}>{(value, setValue) => <DatePicker label="Fecha de la cita" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      error: { render: () => <Live<Date | null> start={null}>{(value, setValue) => <DatePicker label="Fecha de la cita" required error={value ? undefined : "Elige el día de la cita."} value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      disabled: { render: () => <DatePicker disabled label="Fecha de la cita" value={SEP_25} onChange={ignore} /> },
    },
  },
  "time-picker": {
    tipos: {
      half: { note: "Lo normal en un horario. La lista se abre en una hoja, ya en la hora elegida.", render: () => <Live start="09:30">{(value, setValue) => <TimePicker label="Hora" value={value} onChange={setValue} />}</Live> },
      quarter: { render: () => <Live start="09:15">{(value, setValue) => <TimePicker label="Hora" step={15} value={value} onChange={setValue} />}</Live> },
      bounds: { render: () => <Live start="09:30">{(value, setValue) => <TimePicker label="Hora" min="08:00" max="12:00" value={value} onChange={setValue} />}</Live> },
      taken: {
        note: "En la lista salen apagadas, con el porqué debajo de la hora.",
        render: () => <Live start="09:30">{(value, setValue) => <TimePicker label="Hora" min="08:00" max="12:00" isTimeDisabled={(hour) => (TAKEN_HOURS.includes(hour) ? "Ya tiene cita" : false)} value={value} onChange={setValue} />}</Live>,
      },
    },
    casos: {
      basic: { note: "La etiqueta, la ayuda y el error van en la misma pieza.", render: () => <OpeningTime /> },
      taken: { note: "Abre la lista: las 10:00 y las 10:30 están apagadas y dicen por qué.", render: () => <FreeTime /> },
    },
    estados: {
      filled: { render: () => <Live<string | null> start="09:30">{(value, setValue) => <TimePicker label="Abre" value={value} onChange={setValue} />}</Live> },
      empty: { render: () => <Live<string | null> start={null}>{(value, setValue) => <TimePicker label="Abre" value={value} onChange={setValue} />}</Live> },
      error: { note: "Borde de error y el mensaje debajo.", render: () => <Live<string | null> start="08:00">{(value, setValue) => <TimePicker label="Cierra" error={value && value > "08:00" ? undefined : "Elige una hora después de la de abrir."} value={value} onChange={setValue} />}</Live> },
      disabled: { render: () => <TimePicker disabled label="Abre" value="09:30" onChange={ignore} /> },
    },
  },
  "date-range-picker": {
    tipos: {
      range: { note: "Un campo que abre una hoja con «Desde» y «Hasta».", render: () => <Live<DateRange | null> start={SEPTEMBER}>{(value, setValue) => <DateRangePicker variant="field" label="Periodo del informe" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      presets: { hug: true, note: "Los atajos van arriba en la hoja; el botón dice el que está puesto.", render: () => <Live<PresetRange> start={{ preset: "30", range: null }}>{(period, setPeriod) => <DateRangePicker label="Periodo" presets={RANGE_PRESETS} preset={period.preset} onPresetChange={(preset) => setPeriod({ preset, range: null })} value={period.range} onChange={(range) => setPeriod({ preset: null, range: range ?? null })} />}</Live> },
      sm: { hug: true, note: "La forma de serie: un botón de 32 de alto, junto a los filtros.", render: () => <Live<DateRange | null> start={SEPTEMBER}>{(value, setValue) => <DateRangePicker label="Periodo" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      bounded: { render: () => <Live<DateRange | null> start={null}>{(value, setValue) => <DateRangePicker variant="field" label="Últimos 90 días" description="Solo fechas pasadas." maxDate={SEP_25} value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
    },
    casos: {
      presets: { hug: true, note: "Un atajo se aplica y cierra la hoja. Debajo están las fechas a mano.", render: () => <RangeWithPresets /> },
      basic: { note: "La hoja sigue abierta hasta elegir las dos fechas: «Desde» y «Hasta».", render: () => <ControlledRange /> },
      preset: { note: "Un rango ya puesto, aquí diciembre, sale escrito en el campo.", render: () => <RangeOfTheMonth /> },
      bounded: { note: "minDate y maxDate no dejan elegir días fuera de la ventana.", render: () => <BoundedRange /> },
    },
    estados: {
      empty: { render: () => <Live<PresetRange> start={{ preset: null, range: null }}>{(period, setPeriod) => <DateRangePicker variant="field" label="Periodo" presets={NAMED_PERIODS} preset={period.preset} onPresetChange={(preset) => setPeriod({ preset, range: null })} value={period.range} onChange={(range) => setPeriod({ preset: null, range: range ?? null })} />}</Live> },
      range: { render: () => <Live<DateRange | null> start={SEPTEMBER}>{(value, setValue) => <DateRangePicker variant="field" label="Rango" value={value} onChange={(next) => setValue(next ?? null)} />}</Live> },
      preset: { render: () => <Live<PresetRange> start={{ preset: "this_month", range: null }}>{(period, setPeriod) => <DateRangePicker variant="field" label="Periodo" presets={NAMED_PERIODS} preset={period.preset} onPresetChange={(preset) => setPeriod({ preset, range: null })} value={period.range} onChange={(range) => setPeriod({ preset: null, range: range ?? null })} />}</Live> },
      "disabled-day": { label: "Un día, bloqueado", render: () => <DatePicker disabled label="Un día" value={new Date(2026, 8, 25)} onChange={ignore} /> },
      error: { render: () => <Live<PresetRange> start={{ preset: null, range: null }}>{(period, setPeriod) => <DateRangePicker variant="field" label="Periodo" presets={NAMED_PERIODS} error={period.range || period.preset ? undefined : "Elige un periodo."} preset={period.preset} onPresetChange={(preset) => setPeriod({ preset, range: null })} value={period.range} onChange={(range) => setPeriod({ preset: null, range: range ?? null })} />}</Live> },
      disabled: { render: () => <DateRangePicker disabled variant="field" label="Periodo" presets={NAMED_PERIODS} preset="today" value={null} onChange={ignore} /> },
    },
  },
  "period-navigator": {
    tipos: {
      month: { note: "Para tableros de lo que ya pasó. El año solo sale si no es el de ahora.", render: () => <Live<{ granularity: PeriodGranularity; date: Date }> start={{ granularity: "month", date: SEP_25 }}>{(period, setPeriod) => <PeriodNavigator granularity={period.granularity} onGranularityChange={(granularity) => setPeriod({ ...period, granularity })} date={period.date} onDateChange={(date) => setPeriod({ ...period, date })} />}</Live> },
      week: { render: () => <Live<{ granularity: PeriodGranularity; date: Date }> start={{ granularity: "week", date: SEP_25 }}>{(period, setPeriod) => <PeriodNavigator granularity={period.granularity} onGranularityChange={(granularity) => setPeriod({ ...period, granularity })} date={period.date} onDateChange={(date) => setPeriod({ ...period, date })} />}</Live> },
      day: { render: () => <Live<{ granularity: PeriodGranularity; date: Date }> start={{ granularity: "day", date: SEP_25 }}>{(period, setPeriod) => <PeriodNavigator granularity={period.granularity} onGranularityChange={(granularity) => setPeriod({ ...period, granularity })} date={period.date} onDateChange={(date) => setPeriod({ ...period, date })} />}</Live> },
    },
    casos: {
      consulta: { note: "La pantalla guarda la fecha y el grano; periodRange y previousPeriodRange dan el rango y el de comparar.", render: () => <PeriodToQuery /> },
      rotulos: {
        note: "Un día, una semana y un mes con la misma fecha. Solo la primera letra va en mayúscula.",
        render: () => (
          <View className="gap-2">
            <Text>{formatPeriodLabel(NOVEMBER, "day", "es-CO")}</Text>
            <Text>{formatPeriodLabel(NOVEMBER, "week", "es-CO")}</Text>
            <Text>{formatPeriodLabel(NOVEMBER, "month", "es-CO")}</Text>
            <Text tone="muted">{formatPeriodLabel(NOVEMBER, "month", "en-US")}</Text>
          </View>
        ),
      },
    },
  },
  "date-utils": {
    tipos: {
      format: {
        note: "shortDate y shortRange para lo que se ve; longDate para el lector.",
        render: () => (
          <Written items={[{ text: shortDate(SEP_9, SEP_25), use: "Una fecha" }, { text: shortRange(SEP_9, SEP_23, SEP_25) ?? "", use: "Un rango" }, { text: longDate(SEP_9), use: "Entera, para el lector de pantalla" }]} />
        ),
      },
      periods: {
        note: "El mes y la semana se escriben igual en toda la app.",
        render: () => (
          <Written items={[{ text: formatPeriodLabel(SEP_9, "month", "es-CO"), use: "El mes" }, { text: formatPeriodLabel(SEP_9, "week", "es-CO"), use: "La semana" }]} />
        ),
      },
      compare: { skip: "La app no trae compareDates: los selectores ya comparan por día." },
    },
    casos: {
      header: { note: "La cabecera escribe el rango con la misma función que el selector.", render: () => <Text weight="semibold">{shortRange(DECEMBER.from, DECEMBER.to, TODAY)}</Text> },
      quarter: { skip: "La app todavía no agrupa por trimestre: sus periodos son día, semana y mes." },
    },
  },
  "period-stepper": {
    tipos: {
      chip: { skip: "En la app hay una sola forma, a todo el ancho: así las flechas quedan al alcance del pulgar." },
      toolbar: {
        label: "Con calendario",
        note: "Con picker, tocar el periodo abre el calendario del sistema.",
        render: () => <Live start={SEP_25}>{(date, setDate) => <PeriodStepper label={dayLabel(date)} onStep={(direction) => setDate(shiftPeriod(date, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }} />}</Live>,
      },
      spread: {
        label: "De lado a lado",
        note: "Las flechas a los extremos y el periodo al centro. caption dice de quién es.",
        render: () => <Live start={SEP_25}>{(date, setDate) => <PeriodStepper caption="Citas de Mateo" label={dayLabel(date)} onStep={(direction) => setDate(shiftPeriod(date, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" />}</Live>,
      },
    },
    casos: {
      week: { render: () => <Live start={TODAY}>{(date, setDate) => <PeriodStepper label={weekLabel(date)} onStep={(direction) => setDate(shiftPeriod(date, "week", direction))} previousLabel="Semana anterior" nextLabel="Semana siguiente" />}</Live> },
      badge: { render: () => <Live start={CHRISTMAS}>{(date, setDate) => <PeriodStepper label={capitalize(dayLabel(date))} badge={isSameDay(date, CHRISTMAS) ? <Badge variant="caution">Festivo</Badge> : undefined} onStep={(direction) => setDate(shiftPeriod(date, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" />}</Live> },
      limit: { render: () => <Live start={DECEMBER_1}>{(date, setDate) => <PeriodStepper label={formatPeriodLabel(date, "month", "es-CO")} nextDisabled={date >= DECEMBER_1} onStep={(direction) => setDate(shiftPeriod(date, "month", direction))} previousLabel="Mes anterior" nextLabel="Mes siguiente" />}</Live> },
    },
    estados: {
      today: { render: () => <Live start={SEP_25}>{(date, setDate) => <PeriodStepper label={dayLabel(date)} onStep={(direction) => setDate(shiftPeriod(date, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" />}</Live> },
      away: { render: () => <Live start={SEP_29}>{(date, setDate) => <PeriodStepper label={dayLabel(date)} onStep={(direction) => setDate(shiftPeriod(date, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" today={isSameDay(date, SEP_25) ? undefined : { label: "Hoy", onSelect: () => setDate(SEP_25) }} />}</Live> },
      end: { render: () => <Live start={DECEMBER_1}>{(date, setDate) => <PeriodStepper label={formatPeriodLabel(date, "month", "es-CO")} nextDisabled={date >= DECEMBER_1} onStep={(direction) => setDate(shiftPeriod(date, "month", direction))} previousLabel="Mes anterior" nextLabel="Mes siguiente" />}</Live> },
    },
  },
});
