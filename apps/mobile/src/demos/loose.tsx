import { addDays, addMonths, isSameDay, startOfMonth, startOfWeek } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes, findConflicts } from "@/components/scheduling/scheduleUtils";
import { AIButton } from "~/vaho/ai";
import { StatusBadge, type StatusVocabulary } from "~/vaho/data-display";
import { PeriodStepper } from "~/vaho/date/PeriodStepper";
import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer, toast } from "~/vaho/feedback";
import { Field, Input } from "~/vaho/forms";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { EmptyGalleryState } from "~/vaho/media";
import { PanelCard, PickerField, type PickerFieldHandle } from "~/vaho/panel";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { dropText, MonthOccupancyGrid, ResourceDayGrid, ShiftWeekCompact, type MonthOccupancyDay, type ShiftRow } from "~/vaho/scheduling";
import { SegmentedControl } from "~/vaho/selection";

import type { DemoEntry } from "./forms";

/** Las demos de las piezas sueltas de B, C y E. Se suman a DEMOS en `index.tsx`. */
const say = (text: string) => () => void toast.success(text);
/** Un miércoles fijo: las capturas no cambian cada día. */
const TODAY = new Date(2026, 11, 16, 10, 20);

function AIButtonDemo() {
  const [loading, setLoading] = React.useState(false);
  const run = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2500);
  };
  return (
    <View className="gap-5">
      <AIButton loading={loading} onPress={run} helperText="Con las notas de sus últimas 5 visitas">
        Redactar el mensaje
      </AIButton>
      <AIButton variant="secondary" onPress={say("Resumen listo")}>
        Resumir al cliente
      </AIButton>
      <AIButton variant="subtle" size="sm" onPress={say("Otra versión")}>
        Probar otra versión
      </AIButton>
      <AIButton size="lg" fullWidth leftIcon="magicWand" onPress={say("Campaña lista")}>
        Armar la campaña
      </AIButton>
      <AIButton loading>Redactar el mensaje</AIButton>
      <AIButton disabled>Redactar el mensaje</AIButton>
    </View>
  );
}

const SENDING: StatusVocabulary<"queued" | "sending" | "sent" | "failed"> = {
  queued: { label: "En cola", variant: "neutral", icon: "clock" },
  sending: { label: "Enviando", variant: "info", icon: "send" },
  sent: { label: "Enviado", variant: "positive", icon: "check" },
  failed: { label: "No se envió", variant: "negative", icon: "error" },
};
const STEPS = ["queued", "sending", "sent", "failed"] as const;

function LiveStatusDemo() {
  const [index, setIndex] = React.useState(1);
  return (
    <View className="gap-4">
      <StatusBadge vocabulary={SENDING} status={STEPS[index]} live busy={STEPS[index] === "sending"} />
      <Button variant="outline" onPress={() => setIndex((index + 1) % STEPS.length)}>
        Siguiente estado
      </Button>
    </View>
  );
}

function ScreenSkeletonsDemo() {
  return (
    <View className="gap-6">
      <SkeletonAttentionCenter />
      <SkeletonFilterRow />
      <SkeletonTabbedDrawer rows={3} />
      <SkeletonTabbedDrawer tabs={3} body="form" rows={2} />
    </View>
  );
}

const GLASS = [
  ["calendar", "violet"],
  ["users", "blue"],
  ["wallet", "green"],
  ["scissors", "orange"],
  ["star", "rose"],
  ["award", "amber"],
  ["chat", "teal"],
  ["barberChair", "brand"],
] as const;

function GlassIconDemo() {
  return (
    <View className="gap-6">
      <View className="flex-row flex-wrap gap-4">
        {GLASS.map(([name, tone]) => (
          <GlassIcon key={name} name={name} tone={tone} size={64} />
        ))}
      </View>
      <View className="flex-row items-end gap-4">
        <GlassIcon name="barbershop" tone="brand" size={48} />
        <GlassIcon name="barbershop" tone="brand" size={64} />
        <GlassIcon name="barbershop" tone="brand" size={96} label="Barbería" />
      </View>
    </View>
  );
}

function EmptyGalleryDemo() {
  const [state, setState] = React.useState<"vacia" | "cargando" | "offline">("vacia");
  return (
    <View className="gap-4">
      <SegmentedControl
        value={state}
        onValueChange={(next) => setState(next as typeof state)}
        options={[
          { value: "vacia", label: "Vacía" },
          { value: "cargando", label: "Cargando" },
          { value: "offline", label: "Sin red" },
        ]}
        aria-label="Estado de la galería"
      />
      <EmptyGalleryState loading={state === "cargando"} offline={state === "offline"} onTakePhoto={say("Abre la cámara")} onPickPhoto={say("Abre tus fotos")} />
    </View>
  );
}

function LogoDemo() {
  return (
    <View className="items-start gap-6">
      <BarberlyticsLogo />
      <BarberlyticsLogo gradient="ai" />
      <BarberlyticsLogo gradient="mono" height={24} />
      <View className="flex-row items-center gap-6">
        <BarberlyticsLogo variant="mark" height={48} />
        <BarberlyticsLogo variant="mark" gradient="ai" height={48} title="" />
      </View>
    </View>
  );
}

function InputAffixDemo() {
  const [price, setPrice] = React.useState("45000");
  const [minutes, setMinutes] = React.useState("30");
  const [code, setCode] = React.useState("");
  return (
    <View className="gap-5">
      <Field label="Precio">
        <Input prefix="$" inputMode="numeric" value={price} onChangeText={setPrice} />
      </Field>
      <Field label="Duración">
        <Input suffix="min" inputMode="numeric" value={minutes} onChangeText={setMinutes} />
      </Field>
      <Field label="Código del bono">
        <Input
          leading={<ThemaIcon name="ticket" size="sm" tone="muted" />}
          value={code}
          onChangeText={setCode}
          trailing={
            <Button size="sm" variant="ghost" disabled={!code} onPress={say("Bono aplicado")}>
              Aplicar
            </Button>
          }
        />
      </Field>
    </View>
  );
}

const SERVICES = [
  { value: "corte", label: "Corte clásico", detail: "30 min · $ 30.000", price: 30000 },
  { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000", price: 20000 },
  { value: "cejas", label: "Perfilado de cejas", detail: "10 min · $ 12.000", price: 12000 },
  { value: "nino", label: "Corte de niño", detail: "30 min · $ 25.000", price: 25000 },
];
const BARBERS = ["Emilio Rojas", "Andrés Gómez", "Julián Ríos"];

function PickerFieldDemo() {
  const [services, setServices] = React.useState<readonly string[]>(["corte"]);
  const [barber, setBarber] = React.useState<string | null>(null);
  const [time, setTime] = React.useState<string | null>(null);
  const hour = React.useRef<PickerFieldHandle>(null);
  const names = SERVICES.filter((service) => services.includes(service.value)).map((service) => service.label);
  return (
    <PanelCard>
      <PickerField
        field={{ eyebrow: "Servicios", value: names.join(", "), placeholder: "Elige los servicios", icon: "scissors" }}
        list={{
          title: "Servicios",
          options: SERVICES,
          multiple: true,
          value: services,
          onValueChange: (next) => setServices(next as readonly string[]),
          summary: (ids) => ({ label: ids.length === 1 ? "1 servicio" : `${ids.length} servicios`, value: `$ ${SERVICES.filter((service) => ids.includes(service.value)).reduce((sum, service) => sum + service.price, 0).toLocaleString("es-CO")}` }),
        }}
      />
      <PickerField
        field={{ eyebrow: "Barbero", value: barber ?? "", placeholder: "Elige el barbero", icon: "users" }}
        list={{ title: "Barbero", options: BARBERS.map((name) => ({ value: name, label: name })), value: barber, onValueChange: (next) => setBarber(next as string) }}
        next={() => hour.current?.open()}
      />
      <PickerField
        ref={hour}
        field={{ eyebrow: "Hora", value: time ?? "", placeholder: "Elige la hora", icon: "clock" }}
        list={{ title: "Hora", options: ["10:00 a. m.", "10:30 a. m.", "11:00 a. m."].map((label) => ({ value: label, label })), value: time, onValueChange: (next) => setTime(next as string) }}
      />
      <PickerField field={{ eyebrow: "Sucursal", value: "Chapinero", icon: "building", locked: true, lockedHint: "La cita ya se cobró" }} list={{ title: "Sucursal", options: [], value: null, onValueChange: () => undefined }} />
    </PanelCard>
  );
}

const MONTH_LABEL = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric" });
const OCCUPANCY = [0.35, 0.52, 0.68, 0.82, 1, 0.94];

function occupancyDays(month: Date): MonthOccupancyDay[] {
  const first = startOfMonth(month);
  return Array.from({ length: 31 }, (_, index) => addDays(first, index))
    .filter((date) => date.getMonth() === month.getMonth())
    .map((date) => {
      const weekday = date.getDay();
      const occupancy = weekday === 0 ? null : OCCUPANCY[(date.getDate() * date.getDate() + weekday) % OCCUPANCY.length];
      return { date, occupancy, count: occupancy === null ? 0 : Math.round(occupancy * 24), marker: date.getDate() === 19 ? "Día pesado" : undefined };
    });
}

function MonthOccupancyDemo() {
  const [month, setMonth] = React.useState(startOfMonth(TODAY));
  const [day, setDay] = React.useState<Date | null>(new Date(2026, 11, 19));
  const step = (direction: 1 | -1) => setMonth(addMonths(month, direction));
  return (
    <View className="gap-3">
      <PeriodStepper label={MONTH_LABEL.format(month)} onStep={step} previousLabel="Mes anterior" nextLabel="Mes siguiente" />
      <MonthOccupancyGrid month={month} days={occupancyDays(month)} selected={day} onSelectDay={setDay} onOpenDay={say("Abre ese día")} onStep={step} today={TODAY} />
    </View>
  );
}

const WEEK = Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(TODAY, { weekStartsOn: 1 }), index));
const shiftRow = (id: string, name: string, start: string, end: string, off: number, changed?: number): ShiftRow => ({
  id,
  name,
  days: WEEK.map((date, index) => ({ date, range: index === off ? null : { start, end: index === changed ? "15:00" : end }, overridden: index === changed })),
});
const SHIFTS: readonly ShiftRow[] = [shiftRow("1", "Emilio Rojas", "09:00", "18:00", 6, 2), shiftRow("2", "Andrés Gómez", "11:00", "20:00", 2), shiftRow("3", "Julián Ríos", "09:00", "14:00", 0), shiftRow("4", "Daniela Osorio", "10:00", "19:00", 6)];

function ShiftWeekDemo() {
  return <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} onSelect={(row) => void toast.success(`Abre el turno de ${row.name}`)} dayNote={(date) => (isSameDay(date, WEEK[5]) ? { name: "Inventario de fin de año", closed: true } : undefined)} />;
}

const HOURS = [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }];
const TEAM: readonly ScheduleResource[] = [
  { id: "emilio", name: "Emilio Rojas", subtitle: "9:00 a. m. a 7:00 p. m. · 6 citas", workingHours: HOURS },
  { id: "andres", name: "Andrés Gómez", subtitle: "9:00 a. m. a 7:00 p. m. · 2 citas", workingHours: HOURS, alert: { label: "Hueco a las 3:00 p. m.", tone: "warning" } },
  { id: "julian", name: "Julián Ríos", workingHours: [] },
  { id: "daniela", name: "Daniela Osorio", subtitle: "Desde las 11:00 a. m.", workingHours: [{ start: "11:00", end: "19:00" }] },
];
const at = (hour: number, minute = 0) => atMinutes(TODAY, hour * 60 + minute);
const DAY_EVENTS: readonly ScheduleEvent[] = [
  { id: "1", resourceId: "emilio", start: at(9), end: at(9, 45), title: "Carlos Pérez", subtitle: "Corte y barba", tone: "positive", fill: "tone", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "2", resourceId: "emilio", start: at(10), end: at(11), title: "Mateo Vargas", subtitle: "Corte con textura", tone: "info", fill: "tone", status: { label: "En silla", tone: "info" }, meta: "$ 45.000", markers: [{ id: "n", label: "Reservó en línea", icon: "online" }] },
  { id: "3", resourceId: "emilio", start: at(11), end: at(11, 30), title: "Andrés Ruiz", subtitle: "Corte clásico", color: 3, fill: "category", group: { id: "g", index: 1, size: 2, color: 4, highlight: true } },
  { id: "4", resourceId: "emilio", start: at(11, 30), end: at(11, 45), title: "Samuel Ruiz", color: 3, fill: "category", group: { id: "g", index: 2, size: 2, color: 4, highlight: true } },
  { id: "5", resourceId: "emilio", start: at(13), end: at(14), title: "Almuerzo", kind: "block" },
  { id: "6", resourceId: "emilio", start: at(14, 30), end: at(15, 30), title: "Julián Mora", subtitle: "Color", tone: "primary", urgent: "12 min tarde", warning: "Sin teléfono" },
  { id: "7", resourceId: "emilio", start: at(16), end: at(16, 30), title: "Nicolás Peña", subtitle: "Corte", ghost: true, note: "Sin dejar hueco entre citas", tone: "primary" },
  { id: "8", resourceId: "andres", start: at(10, 30), end: at(11, 30), title: "Felipe Cano", subtitle: "Corte y barba", color: 1, fill: "category" },
  { id: "9", resourceId: "andres", start: at(11), end: at(12), title: "Tomás Gil", subtitle: "Corte", color: 5, fill: "category" },
];

function ResourceDayDemo() {
  const [events, setEvents] = React.useState(DAY_EVENTS);
  return (
    <ResourceDayGrid
      date={TODAY}
      now={TODAY}
      resources={TEAM}
      events={events}
      startHour={8}
      endHour={20}
      onSlotPress={say("Abre la cita nueva")}
      onEventPress={(event) => void toast.success(`Abre la cita de ${event.title}`)}
      eventActions={(event) => (event.kind === "block" ? [{ id: "remove", label: "Quitar el bloqueo", destructive: true }] : [{ id: "charge", label: "Cobrar" }, { id: "cancel", label: "Cancelar la cita", destructive: true }])}
      onEventAction={(event) => void toast.success(`Listo: ${event.title}`)}
      validateDrop={(event, drop) => {
        const [clash] = findConflicts(events, drop.resourceId, drop.start, drop.end, event.id);
        return clash ? `Se pisa con ${clash.title}` : null;
      }}
      onDropRejected={(_, __, reason) => void toast.error(reason)}
      onEventMove={(event, drop) => {
        setEvents((current) => current.map((item) => (item.id === event.id ? { ...item, ...drop } : item)));
        toast.success(`${event.title}: ${dropText(drop)}`);
      }}
    />
  );
}

export const LOOSE_DEMOS: Readonly<Record<string, DemoEntry>> = {
  "ai-button": { title: "AIButton", Demo: AIButtonDemo },
  "status-badge-animated": { title: "StatusBadge en vivo", Demo: LiveStatusDemo },
  "screen-skeletons": { title: "Siluetas de pantalla", Demo: ScreenSkeletonsDemo },
  "glass-icon": { title: "GlassIcon", Demo: GlassIconDemo },
  "empty-gallery-state": { title: "Galería vacía", Demo: EmptyGalleryDemo },
  "barberlytics-logo": { title: "Logo", Demo: LogoDemo },
  "input-group": { title: "Input con complementos", Demo: InputAffixDemo },
  "picker-field": { title: "PickerField", Demo: PickerFieldDemo },
  "month-occupancy-grid": { title: "Ocupación del mes", Demo: MonthOccupancyDemo },
  "shift-week-compact": { title: "Turnos de la semana", Demo: ShiftWeekDemo },
  "resource-day-grid": { title: "Agenda del día", Demo: ResourceDayDemo, fullScreen: true },
};
