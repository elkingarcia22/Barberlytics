import * as React from "react";
import { View } from "react-native";

import { formatPeriodLabel, periodRange, previousPeriodRange, toIsoDate } from "@/components/date/periodRange";
import { Avatar, Badge, IconTile } from "~/vaho/data-display";
import { DatePicker, DateRangePicker, PeriodNavigator, PeriodStepper, TimePicker, type DateRange, type PeriodGranularity } from "~/vaho/date";
import { longDate, shortDate, shortRange } from "~/vaho/date/dateText";
import { Field } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { PanelField, PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { CardSelection, SegmentedControl, SelectableRow, SelectionScreen, SelectMark, type CardOption, type SelectOption } from "~/vaho/selection";
import { TemplateTile } from "~/vaho/templates";
import type { TemplateDefinition } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

/** Fechas fijas: la muestra es la misma todos los días. */
const TODAY = new Date(2026, 11, 9);
const NOVEMBER = new Date(2026, 10, 18);
const IN_30_DAYS = new Date(2027, 0, 8);
const NINETY_DAYS_AGO = new Date(2026, 8, 10);
const DECEMBER: DateRange = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) };
const WEEK: DateRange = { from: new Date(2026, 11, 7), to: new Date(2026, 11, 13) };

const ignore = () => undefined;
const toggle = (list: readonly string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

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
  { id: "corte", name: "Corte clásico", detail: "30 min · $ 30.000" },
  { id: "barba", name: "Arreglo de barba", detail: "20 min · $ 20.000" },
  { id: "cejas", name: "Perfilado de cejas", detail: "10 min · $ 12.000" },
];
const SERVICE_OPTIONS: readonly SelectOption[] = [
  { value: "corte", label: "Corte clásico", detail: "30 min · $ 30.000", section: "Corte" },
  { value: "fade", label: "Fade", detail: "45 min · $ 38.000", section: "Corte" },
  { value: "nino", label: "Corte de niño", detail: "30 min · $ 25.000", section: "Corte" },
  { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000", section: "Barba y cejas" },
  { value: "afeitado", label: "Afeitado con toalla", detail: "30 min · $ 28.000", section: "Barba y cejas" },
  { value: "cejas", label: "Perfilado de cejas", detail: "10 min · $ 12.000", section: "Barba y cejas" },
];
const BARBER_OPTIONS: readonly SelectOption[] = [
  { value: "mateo", label: "Mateo Ruiz", detail: "Libre a las 3:30 p. m.", leading: <Avatar name="Mateo Ruiz" size="sm" /> },
  { value: "andres", label: "Andrés Gómez", detail: "Libre a las 4:00 p. m.", leading: <Avatar name="Andrés Gómez" size="sm" /> },
  { value: "daniela", label: "Daniela Osorio", detail: "Libre a las 4:30 p. m.", leading: <Avatar name="Daniela Osorio" size="sm" /> },
  { value: "julian", label: "Julián Ríos", detail: "Sin huecos hoy", leading: <Avatar name="Julián Ríos" size="sm" />, disabled: true },
];
const SLOT_OPTIONS: readonly SelectOption[] = ["mié 1:00 p. m.", "mié 4:00 p. m.", "vie 1:00 p. m."].map((slot) => ({ value: slot, label: slot }));
const countServices = (ids: readonly string[]) => ({ label: "Vas sumando", value: ids.length === 1 ? "1 servicio" : `${ids.length} servicios` });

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
const TAKEN_HOURS = ["09:00", "10:30"];

const TEMPLATE: TemplateDefinition = {
  id: "frecuente",
  label: "Cliente frecuente",
  name: "Cliente frecuente",
  description: "Cada cinco visitas, la sexta va por la casa.",
  meta: "3 reglas · 1 mes",
  icon: "star",
  tone: "primary",
  items: [
    { label: "Cuenta las visitas", weight: 5 },
    { label: "Avisa en la cuarta", weight: 3 },
    { label: "Regala la sexta", weight: 2 },
  ],
};
const MORE_TEMPLATES: TemplateDefinition = { ...TEMPLATE, id: "ver-mas", label: "Ver más plantillas", meta: "Todo el catálogo", icon: "templates", tone: "neutral", items: [] };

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
      <Button onPress={() => setTried(true)}>Guardar preferencia</Button>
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
          { value: "archived", label: "Archivados" },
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
          action={<Button variant="ghost" size="icon" aria-label={`Ver detalle de ${name}`}><ThemaIcon name="info" /></Button>}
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
      <Button fullWidth disabled={!slot}>{slot ? `Agendar ${slot}` : "Elige un hueco"}</Button>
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

export const SELECTION_SCENES = defineScenes({
  "card-selection": {
    tipos: {
      icon: {
        note: "El icono va en leading y reconoce la opción antes de leerla.",
        render: () => (
          <CardSelection
            aria-label="Por dónde avisar"
            value="sms"
            onChange={ignore}
            options={[
              { value: "sms", label: "SMS", description: "Llega aunque no tenga internet.", leading: <IconTile icon="smsCode" /> },
              { value: "email", label: "Correo", description: "Con el recibo y cómo llegar.", leading: <IconTile icon="mail" /> },
            ]}
          />
        ),
      },
      eyebrow: { skip: "En la app la tarjeta no lleva etiquetas: lo que la distingue va en la descripción." },
      column: { note: "En el teléfono siempre va en una columna, sin pedirla.", render: () => <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value="arrive" onChange={ignore} /> },
    },
    casos: {
      basic: { label: "Con iconos", note: "Toda la tarjeta se toca; la marca está siempre a la derecha.", render: () => <CardsWithIcons /> },
      validation: { label: "Error y opción deshabilitada", note: "El error lo pone el Field y desaparece al elegir.", render: () => <CardsWithError /> },
      "single-column": { note: "Las tarjetas se apilan a todo el ancho del teléfono.", render: () => <CardsInOneColumn /> },
    },
    estados: {
      empty: { render: () => <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value={null} onChange={ignore} /> },
      selected: { render: () => <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value="deposit" onChange={ignore} /> },
      error: {
        note: "El Field muestra el mensaje bajo las tarjetas.",
        render: () => (
          <Field label="Cómo se cobra la reserva" error="Elige cómo se cobra para continuar.">
            <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value={null} onChange={ignore} />
          </Field>
        ),
      },
      disabled: { render: () => <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS_ONE_OFF} value="arrive" onChange={ignore} /> },
    },
  },
  "radio-card-group": {
    tipos: {
      two: { skip: "En el teléfono las tarjetas van en una columna: en dos, el texto no cabe." },
      one: { note: "La forma de la app: CardSelection, que elige una.", render: () => <CardSelection aria-label="Canal" options={CHANNELS} value="sms" onChange={ignore} /> },
      form: {
        note: "El Field pone la etiqueta y la ayuda; el valor lo guarda tu pantalla.",
        render: () => (
          <Field label="Cómo se cobra la reserva" description="Se aplica a las reservas nuevas.">
            <CardSelection aria-label="Cómo se cobra la reserva" options={PAYMENTS} value="arrive" onChange={ignore} />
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
      empty: { render: () => <CardSelection aria-label="Canal" options={CHANNELS} value={null} onChange={ignore} /> },
      selected: { render: () => <CardSelection aria-label="Canal" options={CHANNELS} value="email" onChange={ignore} /> },
      error: {
        render: () => (
          <Field label="Canal" error="Elige un canal.">
            <CardSelection aria-label="Canal" options={CHANNELS} value={null} onChange={ignore} />
          </Field>
        ),
      },
      disabled: { render: () => <CardSelection disabled aria-label="Canal" options={CHANNELS} value="sms" onChange={ignore} /> },
    },
  },
  "option-tile": {
    tipos: {
      row: {
        note: "Icono, nombre y descripción; la marca a la derecha. En la app es SelectableRow.",
        render: () => <SelectableRow checked label="El equipo" description="Todos los barberos de la sucursal." leading={<IconTile icon="users" />} onPress={ignore} />,
      },
      compact: {
        note: "size=\"sm\" y sin descripción: baja a 48 de alto, que aún se toca bien.",
        render: () => <SelectableRow size="sm" checked label="El equipo" leading={<IconTile icon="users" size="sm" />} onPress={ignore} />,
      },
      stacked: { skip: "En la app las opciones van en filas: lado a lado, el nombre se corta con letra grande." },
    },
    casos: {
      list: { note: "Las filas se apilan; quien las contiene lleva el papel de grupo para el lector.", render: () => <VisibilityRows /> },
      compact: { label: "Compacto, selección múltiple", note: "Sin descripción y con casilla: se pueden elegir varias.", render: () => <CompactRows /> },
      stacked: { skip: "En la app las opciones van en filas: lado a lado, el nombre se corta con letra grande." },
    },
    estados: {
      rest: { render: () => <SelectableRow checked={false} label="Solo yo" description="Nadie más la ve." leading={<IconTile icon="lock" />} onPress={ignore} /> },
      selected: { render: () => <SelectableRow checked label="Solo yo" description="Nadie más la ve." leading={<IconTile icon="lock" />} onPress={ignore} /> },
      disabled: { render: () => <SelectableRow disabled checked={false} label="Solo yo" description="Nadie más la ve." leading={<IconTile icon="lock" />} onPress={ignore} /> },
    },
  },
  "checkbox-card-group": {
    tipos: {
      two: { skip: "En el teléfono las tarjetas van en una columna: en dos, el texto no cabe." },
      one: { note: "La forma de la app: CardSelection con mode=\"multiple\".", render: () => <CardSelection mode="multiple" aria-label="Módulos activos" options={MODULES} value={["reports"]} onChange={ignore} /> },
      badge: { skip: "En la app la tarjeta no lleva etiquetas: lo que la distingue va en la descripción." },
    },
    casos: {
      basic: { render: () => <ModuleCards /> },
      minimum: { render: () => <ModulesWithMinimum /> },
      maximum: { render: () => <ModulesWithMaximum /> },
    },
    estados: {
      none: { render: () => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={[]} onChange={ignore} /> },
      some: { render: () => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={["sms", "email"]} onChange={ignore} /> },
      error: {
        render: () => (
          <Field label="Por dónde avisar" error="Elige al menos uno.">
            <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS} value={[]} onChange={ignore} />
          </Field>
        ),
      },
      disabled: { render: () => <CardSelection mode="multiple" aria-label="Por dónde avisar" options={CHANNELS_ONE_OFF} value={["sms"]} onChange={ignore} /> },
    },
  },
  "segmented-control": {
    tipos: {
      solid: { note: "El activo se eleva sobre la pista. En el teléfono lo pinta el sistema.", render: () => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value="day" onChange={ignore} /> },
      outline: { skip: "El control del sistema tiene una sola forma: la sólida." },
      underline: { skip: "El control del sistema tiene una sola forma: la sólida." },
      icons: { skip: "En la app el segmento lleva texto y, si acaso, un número: el sistema no mezcla iconos." },
    },
    casos: {
      views: { label: "Cambio de vista", note: "De dos a cinco opciones cortas, a todo el ancho.", render: () => <ViewSwitch /> },
      periods: { label: "Periodos con una opción deshabilitada", render: () => <PeriodSwitch /> },
      underline: { label: "Con etiqueta y número", note: "El Field pone la etiqueta y la ayuda; count suma un número al lado.", render: () => <StatusSwitch /> },
    },
    estados: {
      default: { render: () => <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value="week" onChange={ignore} /> },
      "option-disabled": { render: () => <SegmentedControl accessibilityLabel="Periodo" options={PERIODS} value="30d" onChange={ignore} /> },
      disabled: { render: () => <SegmentedControl disabled accessibilityLabel="Vista de la agenda" options={VIEWS} value="day" onChange={ignore} /> },
      error: {
        note: "El Field pone el mensaje debajo.",
        render: () => (
          <Field label="Vista de la agenda" error="No se guardó la vista. Intenta de nuevo.">
            <SegmentedControl accessibilityLabel="Vista de la agenda" options={VIEWS} value="day" onChange={ignore} />
          </Field>
        ),
      },
    },
  },
  "template-tile": {
    tipos: {
      compact: { hug: true, note: "Nombre y medida, a 240 de ancho: para un estante que se desliza.", render: () => <TemplateTile template={TEMPLATE} onPress={ignore} /> },
      card: { note: "Portada teñida, nombre, para qué sirve y medida: la recomendada o una galería.", render: () => <TemplateTile variant="card" template={TEMPLATE} onPress={ignore} /> },
      row: { render: () => <TemplateTile variant="row" template={TEMPLATE} onPress={ignore} /> },
      dashed: { hug: true, render: () => <TemplateTile dashed template={MORE_TEMPLATES} onPress={ignore} /> },
    },
    casos: {
      brand: { label: "primary", note: "tone=\"primary\": el color de la marca.", render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "primary" }} onPress={ignore} /> },
      positive: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "positive" }} onPress={ignore} /> },
      warning: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "warning" }} onPress={ignore} /> },
      negative: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "negative" }} onPress={ignore} /> },
      neutral: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "neutral" }} onPress={ignore} /> },
      ai: { render: () => <TemplateTile variant="card" template={{ ...TEMPLATE, tone: "ai" }} onPress={ignore} /> },
    },
    estados: {
      rest: { hug: true, render: () => <TemplateTile template={TEMPLATE} onPress={ignore} /> },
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
      radio: { render: () => <SelectableRow role="radio" checked label="Mateo Ruiz" description="Libre a las 3:30 p. m." leading={<Avatar name="Mateo Ruiz" />} onPress={ignore} /> },
      checkbox: { render: () => <SelectableRow role="checkbox" checked label="Corte clásico" description="30 min · $ 30.000" leading={<IconTile icon="scissors" />} onPress={ignore} /> },
      action: {
        note: "action pone un botón aparte, al lado de la marca.",
        render: () => <SelectableRow checked label="Centro" description="Calle 12 # 5-40" onPress={ignore} action={<Button variant="link" size="sm">Ver mapa</Button>} />,
      },
      start: { render: () => <SelectableRow role="checkbox" markPosition="start" checked label="Arreglo de barba" description="20 min · $ 20.000" onPress={ignore} /> },
    },
    casos: {
      radio: { note: "La marca es un círculo. El detalle es otro botón, al lado de la fila y no dentro.", render: () => <BranchRows /> },
      checkbox: { note: "Con role=\"checkbox\" la marca es una casilla y se eligen varias.", render: () => <ServiceRows /> },
      "select-all": { render: () => <SelectAllRows /> },
    },
    estados: {
      rest: { render: () => <SelectableRow checked={false} label="Mateo Ruiz" description="Libre a las 3:30 p. m." leading={<Avatar name="Mateo Ruiz" />} onPress={ignore} /> },
      checked: { note: "Borde y fondo de marca en toda la fila.", render: () => <SelectableRow checked label="Mateo Ruiz" description="Libre a las 3:30 p. m." leading={<Avatar name="Mateo Ruiz" />} onPress={ignore} /> },
      disabled: { render: () => <SelectableRow disabled checked={false} label="Julián Ríos" description="Sin huecos hoy" leading={<Avatar name="Julián Ríos" />} onPress={ignore} /> },
    },
  },
  "panel-field": {
    tipos: {
      value: { note: "Nombre del campo, lo elegido y un detalle. La flecha dice que entra a su lista.", render: () => <PanelField eyebrow="Barbero" value="Mateo Ruiz" detail="Su barbero de siempre" round onOpen={ignore} /> },
      empty: { render: () => <PanelField eyebrow="Servicio" value="" placeholder="Elige el servicio" icon="scissors" onOpen={ignore} /> },
      locked: { note: "Con candado y su porqué. Al tocarlo, un aviso lo repite.", render: () => <PanelField eyebrow="Barbero" value="Mateo Ruiz" round locked lockedHint="Es la columna de este barbero" /> },
      action: { render: () => <PanelField eyebrow="Cliente" value="Carlos Pérez" detail="12 visitas" round action={<Button variant="link" size="sm">Ver historial</Button>} /> },
    },
    casos: {
      "inline-footer": { label: "Elegir y confirmar", note: "La lista se abre en su pantalla. Al volver, el botón dice qué va a pasar.", render: () => <SlotThenBook /> },
    },
    estados: {
      closed: { label: "En reposo", render: () => <PanelField eyebrow="Hora" value="3:30 p. m." detail="Mié 9 dic" icon="clock" onOpen={ignore} /> },
      open: { skip: "En la app la lista se abre en su propia pantalla: el campo no queda abierto." },
      empty: { render: () => <PanelField eyebrow="Barbero" value="" placeholder="Elige el barbero" round onOpen={ignore} /> },
      locked: { render: () => <PanelField eyebrow="Cliente" value="Carlos Pérez" round locked lockedHint="La cita ya se cobró" /> },
    },
  },
  "inline-list": {
    tipos: {
      footer: {
        full: true,
        label: "Con la suma al pie",
        note: "Para elegir varios: cada toque guarda y el pie dice cuánto llevas.",
        render: () => (
          <SelectionScreen
            request={{ title: "¿Qué se va a hacer?", description: "Los servicios de la sucursal.", mode: "multiple", options: SERVICE_OPTIONS, value: ["corte", "barba"], onChange: ignore, summary: countServices }}
          />
        ),
      },
      plain: {
        full: true,
        note: "Para elegir uno: tocarlo elige y vuelve.",
        render: () => <SelectionScreen request={{ title: "¿Con quién?", description: "Los barberos de la sucursal.", mode: "single", options: BARBER_OPTIONS, value: "mateo", onChange: ignore }} />,
      },
    },
    casos: {
      basic: { label: "Desde su campo", note: "PickerField une el campo y su lista, que se abre en otra pantalla.", render: () => <ServicesField /> },
    },
  },
  "date-picker": {
    tipos: {
      label: { note: "La etiqueta a la izquierda y la fecha a la derecha, como en los ajustes del teléfono.", render: () => <DatePicker label="Fecha de la cita" value={TODAY} onChange={ignore} /> },
      bare: { skip: "En la app la fecha siempre lleva su etiqueta en la misma fila." },
      help: { render: () => <DatePicker label="Inicio" description="Solo desde el 9 de diciembre." minDate={TODAY} value={TODAY} onChange={ignore} /> },
      locale: { skip: "En la app el idioma no se elige por campo: es el mismo en toda la app." },
    },
    casos: {
      basic: { note: "El valor lo guarda tu pantalla. clearable suma un botón para quitar la fecha.", render: () => <ControlledDate /> },
      bounded: { note: "El calendario del sistema no deja elegir fuera de minDate y maxDate.", render: () => <BoundedDate /> },
      "birth-date": { note: "El año se elige en el calendario del teléfono, sin pasar mes a mes.", render: () => <BirthDate /> },
      locale: { skip: "En la app el idioma no se elige por campo: es el mismo en toda la app." },
    },
    estados: {
      empty: { note: "«Elegir» dice que falta la fecha.", render: () => <DatePicker label="Fecha de la cita" value={null} onChange={ignore} /> },
      filled: { render: () => <DatePicker label="Fecha de la cita" value={TODAY} onChange={ignore} /> },
      error: { render: () => <DatePicker label="Fecha del bloqueo" required error="Elige la fecha del bloqueo." value={null} onChange={ignore} /> },
      disabled: { render: () => <DatePicker disabled label="Fecha de ingreso" value={TODAY} onChange={ignore} /> },
    },
  },
  "time-picker": {
    tipos: {
      half: { note: "Lo normal en un horario. La lista se abre en una hoja, ya en la hora elegida.", render: () => <TimePicker label="Abre" value="09:00" onChange={ignore} /> },
      quarter: { render: () => <TimePicker step={15} label="Empieza el turno" description="Cada 15 minutos" value="09:15" onChange={ignore} /> },
      bounds: { render: () => <TimePicker min="08:00" max="12:00" label="Cita de la mañana" description="De 8:00 a. m. a 12:00 p. m." value="08:00" onChange={ignore} /> },
      taken: {
        note: "En la lista salen apagadas, con el porqué debajo de la hora.",
        render: () => <TimePicker label="Hora de la cita" description="Las ocupadas no se pueden elegir." isTimeDisabled={(hour) => (TAKEN_HOURS.includes(hour) ? "Ya tiene cita" : false)} value="09:30" onChange={ignore} />,
      },
    },
    casos: {
      basic: { note: "La etiqueta, la ayuda y el error van en la misma pieza.", render: () => <OpeningTime /> },
      taken: { note: "Abre la lista: las 9:00 y las 10:30 están apagadas y dicen por qué.", render: () => <FreeTime /> },
    },
    estados: {
      filled: { render: () => <TimePicker label="Abre" value="09:30" onChange={ignore} /> },
      empty: { render: () => <TimePicker label="Abre" value={null} onChange={ignore} /> },
      error: { note: "Borde de error y el mensaje debajo.", render: () => <TimePicker label="Cierra" error="Elige una hora después de la de abrir." value="08:00" onChange={ignore} /> },
      disabled: { render: () => <TimePicker disabled label="Abre" value="09:30" onChange={ignore} /> },
    },
  },
  "date-range-picker": {
    tipos: {
      range: { note: "Un campo que abre una hoja con «Desde» y «Hasta».", render: () => <DateRangePicker variant="field" label="Vacaciones" value={WEEK} onChange={ignore} /> },
      presets: { hug: true, note: "Los atajos van arriba en la hoja; el botón dice el que está puesto.", render: () => <DateRangePicker label="Periodo" presets={PRESETS} preset="quarter" value={null} onChange={ignore} /> },
      sm: { hug: true, note: "La forma de serie: un botón de 32 de alto, junto a los filtros.", render: () => <DateRangePicker label="Periodo" value={WEEK} onChange={ignore} /> },
      bounded: { render: () => <DateRangePicker variant="field" label="Periodo" description="Solo los últimos 90 días." minDate={NINETY_DAYS_AGO} maxDate={WEEK.to} value={WEEK} onChange={ignore} /> },
    },
    casos: {
      presets: { hug: true, note: "Un atajo se aplica y cierra la hoja. Debajo están las fechas a mano.", render: () => <RangeWithPresets /> },
      basic: { note: "La hoja sigue abierta hasta elegir las dos fechas: «Desde» y «Hasta».", render: () => <ControlledRange /> },
      preset: { note: "Un rango ya puesto, aquí diciembre, sale escrito en el campo.", render: () => <RangeOfTheMonth /> },
      bounded: { note: "minDate y maxDate no dejan elegir días fuera de la ventana.", render: () => <BoundedRange /> },
    },
    estados: {
      empty: { render: () => <DateRangePicker variant="field" label="Vacaciones" value={null} onChange={ignore} /> },
      range: { render: () => <DateRangePicker variant="field" label="Vacaciones" value={WEEK} onChange={ignore} /> },
      preset: { render: () => <DateRangePicker variant="field" label="Periodo" presets={PRESETS} preset="month" value={null} onChange={ignore} /> },
      error: { render: () => <DateRangePicker variant="field" label="Vacaciones" error="Elige los días de vacaciones." value={null} onChange={ignore} /> },
      disabled: { render: () => <DateRangePicker disabled variant="field" label="Vacaciones" value={WEEK} onChange={ignore} /> },
    },
  },
  "period-navigator": {
    tipos: {
      month: { note: "Para tableros de lo que ya pasó: «Noviembre de 2026».", render: () => <PeriodNavigator granularity="month" onGranularityChange={ignore} date={NOVEMBER} onDateChange={ignore} /> },
      week: { render: () => <PeriodNavigator granularity="week" onGranularityChange={ignore} date={NOVEMBER} onDateChange={ignore} /> },
      day: { render: () => <PeriodNavigator granularity="day" onGranularityChange={ignore} date={NOVEMBER} onDateChange={ignore} /> },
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
          <View className="gap-2">
            <Text>{shortDate(TODAY, TODAY)}</Text>
            <Text>{shortRange(WEEK.from, WEEK.to, TODAY)}</Text>
            <Text>{longDate(TODAY)}</Text>
          </View>
        ),
      },
      periods: {
        note: "El mes y la semana se escriben igual en toda la app.",
        render: () => (
          <View className="gap-2">
            <Text>{formatPeriodLabel(TODAY, "month", "es-CO")}</Text>
            <Text>{formatPeriodLabel(TODAY, "week", "es-CO")}</Text>
          </View>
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
        render: () => <PeriodStepper label="Mié 9 dic" onStep={ignore} previousLabel="Día anterior" nextLabel="Día siguiente" picker={{ selected: TODAY, onSelect: ignore, ariaLabel: "Ir a una fecha" }} />,
      },
      spread: {
        label: "De lado a lado",
        note: "Las flechas a los extremos y el periodo al centro. caption dice de quién es.",
        render: () => <PeriodStepper caption="Citas de Mateo" label="Mié 9 dic" onStep={ignore} previousLabel="Día anterior" nextLabel="Día siguiente" />,
      },
    },
    casos: {
      week: { render: () => <PeriodStepper label="7 – 13 dic" onStep={ignore} previousLabel="Semana anterior" nextLabel="Semana siguiente" /> },
      badge: { render: () => <PeriodStepper label="Vie 25 dic" badge={<Badge variant="caution">Festivo</Badge>} onStep={ignore} previousLabel="Día anterior" nextLabel="Día siguiente" /> },
      limit: { render: () => <PeriodStepper label="Diciembre de 2026" nextDisabled onStep={ignore} previousLabel="Mes anterior" nextLabel="Mes siguiente" /> },
    },
    estados: {
      today: { render: () => <PeriodStepper label="Mié 9 dic" onStep={ignore} previousLabel="Día anterior" nextLabel="Día siguiente" /> },
      away: { render: () => <PeriodStepper label="Vie 11 dic" onStep={ignore} previousLabel="Día anterior" nextLabel="Día siguiente" today={{ label: "Hoy", onSelect: ignore }} /> },
      end: { render: () => <PeriodStepper label="Diciembre de 2026" nextDisabled onStep={ignore} previousLabel="Mes anterior" nextLabel="Mes siguiente" /> },
    },
  },
});
