import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SegmentedControl } from "@/components/selection";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/feedback/Spinner";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { inputGroupMolde, kbdMolde, labelMolde, radioGroupMolde, sliderMolde, toggleGroupMolde, toggleMolde } from "./selectionVisuals2";

/**
 * Los bloques visuales de los primitivos de selección y apoyo (RadioGroup, Slider, Toggle,
 * ToggleGroup, ButtonGroup, InputGroup, Label y Kbd), con escenas de la barbería.
 */

const CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/* ── RadioGroup ────────────────────────────────────────────────────────────────────────── */

const CHANNELS = [
  { value: "sms", label: "SMS", hint: "Llega aunque no tenga datos." },
  { value: "email", label: "Correo", hint: "Con el detalle de la cita." },
  { value: "none", label: "No avisar", hint: "Solo si el cliente lo pide." },
] as const;

function RadioRow({ id, value, label, hint, disabled }: { id: string; value: string; label: string; hint?: string; disabled?: boolean }) {
  return (
    <div className="flex items-start gap-2.5">
      <RadioGroupItem id={id} value={value} disabled={disabled} className="mt-0.5" />
      <div className="flex flex-col">
        <Label htmlFor={id} className={cn("leading-5", disabled && "opacity-50")}>{label}</Label>
        {hint && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    </div>
  );
}

function ChannelGroup({ prefix, defaultValue, disabled, invalid }: { prefix: string; defaultValue?: string; disabled?: boolean; invalid?: boolean }) {
  return (
    <RadioGroup defaultValue={defaultValue} disabled={disabled} aria-label="Canal del recordatorio" aria-invalid={invalid || undefined} className="w-auto gap-3">
      {CHANNELS.slice(0, 2).map((channel) => (
        <div key={channel.value} className="flex items-center gap-2.5">
          <RadioGroupItem id={`${prefix}-${channel.value}`} value={channel.value} aria-invalid={invalid || undefined} />
          <Label htmlFor={`${prefix}-${channel.value}`} className={cn(disabled && "opacity-50")}>{channel.label}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}

const DURATIONS = [
  { value: "30", label: "30 min", note: "Corte rápido" },
  { value: "45", label: "45 min", note: "Corte + barba" },
  { value: "60", label: "60 min", note: "Servicio completo" },
] as const;

function addMinutes(start: string, minutes: number): string {
  const [hours, mins] = start.split(":").map(Number);
  const total = hours * 60 + mins + minutes;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function DurationScene() {
  const [duration, setDuration] = React.useState<string>("45");
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Duración de la cita</p>
      <p className="text-xs text-text-muted">Andrés Gómez · con Mateo · 10:30</p>
      <RadioGroup value={duration} onValueChange={setDuration} aria-label="Duración" className="mt-4 gap-2">
        {DURATIONS.map((option) => {
          const id = `dur-${option.value}`;
          const active = option.value === duration;
          return (
            <Label
              key={option.value}
              htmlFor={id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors",
                active ? "border-primary/40 bg-primary/5" : "border-border/60 hover:bg-muted/50",
              )}
            >
              <RadioGroupItem id={id} value={option.value} />
              <span className="flex flex-1 flex-col gap-1">
                <span className="text-sm font-semibold text-text-primary">{option.label}</span>
                <span className="text-xs font-normal text-text-muted">{option.note}</span>
              </span>
            </Label>
          );
        })}
      </RadioGroup>
      <p key={duration} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="clock" className="size-4 text-text-muted" />
        Termina a las <span className="font-semibold tabular-nums text-text-primary">{addMinutes("10:30", Number(duration))}</span>
      </p>
    </div>
  );
}

export const radioGroupVisual: DocVisual = {
  ...radioGroupMolde,
  states: {
    items: [
      { id: "empty", label: "Sin elegir", note: "Ninguna marcada: la persona tiene que decidir.", render: () => <ChannelGroup prefix="rg-empty" /> },
      { id: "picked", label: "Elegida", note: "Solo una a la vez; elegir otra suelta la anterior.", render: () => <ChannelGroup prefix="rg-picked" defaultValue="sms" /> },
      { id: "error", label: "Error", render: () => <div className="flex flex-col gap-2"><ChannelGroup prefix="rg-error" invalid /><p className="text-xs font-medium text-destructive-text">Elige cómo avisarle al cliente.</p></div> },
      { id: "disabled", label: "Deshabilitado", render: () => <ChannelGroup prefix="rg-dis" defaultValue="sms" disabled /> },
    ],
  },
  inAction: { lead: "Fijar cuánto dura la cita: la hora de salida sigue a la opción elegida.", hint: "Elige otra duración", render: () => <DurationScene /> },
  rules: [
    {
      title: "Cada opción con su etiqueta y una frase si hace falta",
      bad: { note: "Opciones sueltas sin decir qué implica cada una.", render: () => <RadioGroup defaultValue="sms" aria-label="Canal" className="w-auto"><div className="flex items-center gap-2.5"><RadioGroupItem value="sms" aria-label="SMS" /><span className="text-sm">SMS</span></div><div className="flex items-center gap-2.5"><RadioGroupItem value="none" aria-label="No" /><span className="text-sm">No</span></div></RadioGroup> },
      good: { note: "Label con htmlFor (se toca la frase entera) y la consecuencia debajo.", render: () => <RadioGroup defaultValue="sms" aria-label="Canal" className="w-auto gap-3"><RadioRow id="rg-rule-sms" value="sms" label={CHANNELS[0].label} hint={CHANNELS[0].hint} /><RadioRow id="rg-rule-none" value="none" label={CHANNELS[2].label} hint={CHANNELS[2].hint} /></RadioGroup> },
    },
    {
      title: "Con muchas opciones, una lista que se abre",
      bad: { note: "Ocho radios ocupan media pantalla para una sola respuesta.", render: () => <RadioGroup defaultValue="2" aria-label="Sede" className="w-auto grid-cols-2 gap-2">{["Centro", "Norte", "Sur", "Chapinero", "Usaquén", "Cedritos", "Suba", "Salitre"].map((name, index) => <div key={name} className="flex items-center gap-2"><RadioGroupItem id={`rg-many-${index}`} value={String(index)} /><Label htmlFor={`rg-many-${index}`}>{name}</Label></div>)}</RadioGroup> },
      good: { note: "A partir de cinco o seis, un Select: la elegida a la vista, el resto al abrir.", render: () => <div className="flex w-full max-w-[220px] flex-col gap-1.5"><Label>Sede</Label><Select defaultValue="Sur"><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent>{["Centro", "Norte", "Sur", "Chapinero"].map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div> },
    },
  ],
};

/* ── Slider ────────────────────────────────────────────────────────────────────────────── */

function SliderField({ label, value, unit, disabled, children }: { label: string; value: string; unit?: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex w-full max-w-[260px] flex-col gap-3", disabled && "opacity-80")}>
      <div className="flex items-baseline justify-between">
        <Label>{label}</Label>
        <span className="text-sm font-semibold tabular-nums text-text-primary">{value}{unit && <span className="ml-0.5 text-xs font-normal text-text-muted">{unit}</span>}</span>
      </div>
      {children}
    </div>
  );
}

const TIP_BASE = 45000;

function TipScene() {
  const [tip, setTip] = React.useState<number[]>([10]);
  const amount = Math.round((TIP_BASE * tip[0]) / 100 / 100) * 100;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Propina para Mateo</p>
      <p className="text-xs text-text-muted">Corte + barba · ${TIP_BASE.toLocaleString("es-CO")}</p>
      <div className="mt-5">
        <SliderField label="Porcentaje" value={`${tip[0]}`} unit="%">
          <Slider value={tip} onValueChange={setTip} min={0} max={25} step={5} aria-label="Porcentaje de propina" />
          <div className="flex justify-between text-[11px] tabular-nums text-text-muted" aria-hidden="true">
            {[0, 5, 10, 15, 20, 25].map((mark) => <span key={mark}>{mark}</span>)}
          </div>
        </SliderField>
      </div>
      <div className="mt-4 flex justify-between border-t border-border/60 pt-3 font-heading text-lg font-bold text-text-primary">
        <span>Total</span>
        <span className="tabular-nums">${(TIP_BASE + amount).toLocaleString("es-CO")}</span>
      </div>
    </div>
  );
}

export const sliderVisual: DocVisual = {
  ...sliderMolde,
  history: [{ date: "24 dic 2026", title: "El nombre es obligatorio", body: "TypeScript pide `aria-label`, `aria-labelledby` o `thumbLabels`: sin nombre, el tirador se anunciaba solo con su número.", breaking: "Agrega `aria-label` al control, o `thumbLabels` con un nombre por tirador en un rango." }, ...(sliderMolde.history ?? [])],
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "Un tirador para un valor; dos para un rango. Toca uno.",
    items: [
      { id: "single", label: "Un valor", note: "Un número dentro de un tramo, con el valor escrito al lado.", code: '<Slider defaultValue={[60]} max={100} step={5} aria-label="Ocupación" />', render: () => <SliderField label="Ocupación objetivo" value="60" unit="%"><Slider defaultValue={[60]} max={100} step={5} aria-label="Ocupación objetivo" /></SliderField> },
      { id: "range", label: "Rango", note: "Dos tiradores: mínimo y máximo, por ejemplo para filtrar precios.", code: '<Slider defaultValue={[20000, 60000]} min={0} max={100000} step={5000} aria-label="Precio" />', render: () => <SliderField label="Precio del servicio" value="$20.000 – $60.000"><Slider defaultValue={[20000, 60000]} min={0} max={100000} step={5000} aria-label="Precio" /></SliderField> },
    ],
  },
  states: {
    items: [
      { id: "min", label: "En el mínimo", render: () => <SliderField label="Descuento" value="0" unit="%"><Slider defaultValue={[0]} max={30} aria-label="Descuento" /></SliderField> },
      { id: "mid", label: "Con valor", render: () => <SliderField label="Descuento" value="15" unit="%"><Slider defaultValue={[15]} max={30} aria-label="Descuento" /></SliderField> },
      { id: "focus", label: "Foco", note: "Con el teclado, las flechas lo mueven de a un paso.", render: () => <SliderField label="Descuento" value="15" unit="%"><Slider defaultValue={[15]} max={30} aria-label="Descuento" className="[&_[data-slot=slider-thumb]]:ring-4 [&_[data-slot=slider-thumb]]:ring-primary/20" /></SliderField> },
      { id: "disabled", label: "Deshabilitado", render: () => <SliderField label="Descuento" value="15" unit="%" disabled><Slider defaultValue={[15]} max={30} disabled aria-label="Descuento" /></SliderField> },
    ],
  },
  inAction: { lead: "Dejar propina al pagar: el total cambia mientras arrastras.", hint: "Arrastra el tirador", render: () => <TipScene /> },
  rules: [
    {
      title: "El valor se lee escrito, no solo en la posición",
      bad: { note: "Sin número, nadie sabe si va en 12 o en 15 %.", render: () => <div className="flex w-full max-w-[260px] flex-col gap-3"><Label>Descuento</Label><Slider defaultValue={[12]} max={30} aria-label="Descuento" /></div> },
      good: { note: "La cifra al lado de la etiqueta, con su unidad.", render: () => <SliderField label="Descuento" value="12" unit="%"><Slider defaultValue={[12]} max={30} aria-label="Descuento" /></SliderField> },
    },
    {
      title: "Para un número exacto, un campo",
      bad: { note: "Atinarle a $47.300 arrastrando es imposible.", render: () => <SliderField label="Precio" value="$47.300"><Slider defaultValue={[47300]} max={100000} step={100} aria-label="Precio" /></SliderField> },
      good: { note: "El Slider es para aproximar; un precio exacto se escribe.", render: () => <div className="flex w-full max-w-[200px] flex-col gap-1.5"><Label htmlFor="sl-price">Precio</Label><InputGroup><InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon><InputGroupInput id="sl-price" inputMode="decimal" defaultValue="47.300" className="tabular-nums" /></InputGroup></div> },
    },
  ],
};

/* ── Toggle ────────────────────────────────────────────────────────────────────────────── */

type AgendaFilter = "mine" | "canceled" | "pending";

const AGENDA = [
  { time: "9:00", client: "Andrés Gómez", barber: "Mateo", status: "ok" },
  { time: "9:45", client: "Julián Mora", barber: "Daniela", status: "pending" },
  { time: "10:30", client: "Carlos Rojas", barber: "Mateo", status: "canceled" },
  { time: "11:15", client: "Julián Mora", barber: "Mateo", status: "pending" },
  { time: "12:00", client: "Carlos Rojas", barber: "Santiago", status: "ok" },
] as const;

function AgendaScene() {
  const [filters, setFilters] = React.useState<ReadonlySet<AgendaFilter>>(new Set(["mine"]));
  const set = (key: AgendaFilter) => (pressed: boolean) => setFilters((prev) => {
    const next = new Set(prev);
    if (pressed) next.add(key);
    else next.delete(key);
    return next;
  });
  const rows = AGENDA.filter((row) => (!filters.has("mine") || row.barber === "Mateo") && (filters.has("canceled") || row.status !== "canceled") && (!filters.has("pending") || row.status === "pending"));
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Hoy</p>
        <div className="flex gap-1">
          <Toggle size="sm" variant="outline" pressed={filters.has("mine")} onPressedChange={set("mine")}>Mis citas</Toggle>
          <Toggle size="sm" variant="outline" pressed={filters.has("pending")} onPressedChange={set("pending")}>Sin confirmar</Toggle>
          <Toggle size="sm" variant="outline" pressed={filters.has("canceled")} onPressedChange={set("canceled")} aria-label="Mostrar canceladas"><ThemaIcon name={filters.has("canceled") ? "eyeOn" : "eyeOff"} /></Toggle>
        </div>
      </div>
      <ul className="mt-4 flex flex-col divide-y divide-border/60">
        {rows.map((row) => (
          <li key={row.time} className="dos-rise flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="flex items-center gap-3">
              <span className="w-11 tabular-nums text-text-muted">{row.time}</span>
              <span className={cn("font-medium text-text-primary", row.status === "canceled" && "text-text-muted line-through")}>{row.client}</span>
            </span>
            <span className="text-xs text-text-muted">{row.barber}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="py-6 text-center text-sm text-text-muted">Nada con estos filtros.</li>}
      </ul>
    </div>
  );
}

export const toggleVisual: DocVisual = {
  ...toggleMolde,
  variants: {
    items: [
      { id: "default", label: "default", note: "Sin borde: barras de herramientas donde los iconos ya se agrupan.", code: '<Toggle aria-label="Fijar"><ThemaIcon name="flag" /></Toggle>', render: () => <div className="flex gap-1"><Toggle defaultPressed aria-label="Fijar la cita"><ThemaIcon name="flag" /></Toggle><Toggle aria-label="Ver notas"><ThemaIcon name="edit" /></Toggle></div> },
      { id: "outline", label: "outline", note: "Con borde: filtros sueltos encima de una lista.", code: '<Toggle variant="outline">Mis citas</Toggle>', render: () => <div className="flex gap-1"><Toggle variant="outline" defaultPressed>Mis citas</Toggle><Toggle variant="outline">Sin confirmar</Toggle></div> },
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Filtros y tablas", render: () => <Toggle size="sm" variant="outline" defaultPressed>Mis citas</Toggle> },
      { id: "default", label: "default", note: "Barras de la pantalla", render: () => <Toggle variant="outline" defaultPressed>Mis citas</Toggle> },
      { id: "lg", label: "lg", note: "Junto a un Button lg", render: () => <Toggle size="lg" variant="outline" defaultPressed>Mis citas</Toggle> },
    ],
  },
  states: {
    items: [
      { id: "off", label: "Suelto", render: () => <Toggle variant="outline">Sin confirmar</Toggle> },
      { id: "on", label: "Puesto", note: "data-state=on: fondo y texto marcados mientras el filtro vale.", render: () => <Toggle variant="outline" defaultPressed>Sin confirmar</Toggle> },
      { id: "focus", label: "Foco", render: () => <Toggle variant="outline" className="border-ring ring-2 ring-ring/50">Sin confirmar</Toggle> },
      { id: "disabled", label: "Deshabilitado", render: () => <Toggle variant="outline" disabled>Sin confirmar</Toggle> },
    ],
  },
  inAction: { lead: "Filtrar la agenda del día: cada filtro se pone y se quita con un toque, y la lista responde al instante.", hint: "Pon o quita un filtro", render: () => <AgendaScene /> },
  rules: [
    {
      title: "Solo icono, siempre con nombre",
      bad: { note: "Un ojo sin nombre: el lector de pantalla dice «botón» y nada más.", render: () => <Toggle variant="outline"><ThemaIcon name="eyeOff" /></Toggle> },
      good: { note: "aria-label con lo que hace; si hace falta, un Tooltip para quien usa ratón.", render: () => <Toggle variant="outline" aria-label="Mostrar canceladas"><ThemaIcon name="eyeOff" /></Toggle> },
    },
    {
      title: "Toggle cambia la vista; Switch cambia un ajuste",
      bad: { note: "Un Toggle para encender los recordatorios de toda la barbería se confunde con un filtro.", render: () => <Toggle variant="outline" defaultPressed>Recordatorios</Toggle> },
      good: { note: "Un ajuste que se guarda va en Switch con su etiqueta.", render: () => <div className="flex items-center gap-3"><Switch id="tg-rule-sw" defaultChecked /><Label htmlFor="tg-rule-sw">Recordatorios automáticos</Label></div> },
    },
  ],
};

/* ── ToggleGroup ───────────────────────────────────────────────────────────────────────── */

const WEEK = [
  { value: "mon", short: "L", name: "lunes" },
  { value: "tue", short: "M", name: "martes" },
  { value: "wed", short: "X", name: "miércoles" },
  { value: "thu", short: "J", name: "jueves" },
  { value: "fri", short: "V", name: "viernes" },
  { value: "sat", short: "S", name: "sábado" },
  { value: "sun", short: "D", name: "domingo" },
] as const;

function WeekGroup({ defaultValue, disabled, size }: { defaultValue?: string[]; disabled?: boolean; size?: "sm" | "default" }) {
  return (
    <ToggleGroup type="multiple" variant="outline" size={size} defaultValue={defaultValue} disabled={disabled} aria-label="Días">
      {WEEK.map((day) => <ToggleGroupItem key={day.value} value={day.value} aria-label={day.name}>{day.short}</ToggleGroupItem>)}
    </ToggleGroup>
  );
}

function ShiftScene() {
  const [days, setDays] = React.useState<string[]>(["tue", "wed", "thu", "fri", "sat"]);
  const hours = days.length * 9;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Días que trabaja Daniela</p>
      <p className="text-xs text-text-muted">9:00 a 18:00 · Sede Norte</p>
      <ToggleGroup type="multiple" variant="outline" value={days} onValueChange={setDays} aria-label="Días de trabajo" className="mt-4 w-full">
        {WEEK.map((day) => <ToggleGroupItem key={day.value} value={day.value} aria-label={day.name}>{day.short}</ToggleGroupItem>)}
      </ToggleGroup>
      <p key={days.length} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="clock" className="size-4 text-text-muted" />
        {days.length === 0 ? "Sin días: no aparece en la agenda." : <><span className="font-semibold tabular-nums text-text-primary">{hours} h</span> por semana, {days.length} {days.length === 1 ? "día" : "días"}</>}
      </p>
    </div>
  );
}

export const toggleGroupVisual: DocVisual = {
  history: [{ date: "22 dic 2026", title: "En la app se ven todas las opciones", body: "Los chips pasan a otra línea y los días de la semana se reparten el ancho en una fila. Antes se deslizaban y el domingo quedaba escondido." }],
  ...toggleGroupMolde,
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "El grupo fija variante y tamaño; cada ítem los hereda. Toca uno.",
    items: [
      { id: "single", label: "Una opción", note: "type=\"single\": elegir una anula la otra, como cambiar de vista.", code: '<ToggleGroup type="single" variant="outline" defaultValue="day">…</ToggleGroup>', render: () => <ToggleGroup type="single" variant="outline" defaultValue="day" aria-label="Vista"><ToggleGroupItem value="day">Día</ToggleGroupItem><ToggleGroupItem value="week">Semana</ToggleGroupItem><ToggleGroupItem value="month">Mes</ToggleGroupItem></ToggleGroup> },
      { id: "multiple", label: "Varias", note: "type=\"multiple\": cada ítem se pone y se quita solo, como los días de un horario.", code: '<ToggleGroup type="multiple" variant="outline">…</ToggleGroup>', render: () => <WeekGroup defaultValue={["tue", "wed", "thu", "fri", "sat"]} /> },
      { id: "segmented", label: "segmented", note: "La pista del SegmentedControl: fichas sueltas sobre un riel.", code: '<ToggleGroup type="single" variant="segmented">…</ToggleGroup>', render: () => <ToggleGroup type="single" variant="segmented" defaultValue="list" aria-label="Presentación"><ToggleGroupItem value="list">Lista</ToggleGroupItem><ToggleGroupItem value="cards">Tarjetas</ToggleGroupItem></ToggleGroup> },
      { id: "icons", label: "Iconos", note: "Sin borde y con aria-label en cada ítem.", code: '<ToggleGroup type="single"><ToggleGroupItem value="list" aria-label="Lista">…</ToggleGroupItem></ToggleGroup>', render: () => <ToggleGroup type="single" defaultValue="list" aria-label="Presentación"><ToggleGroupItem value="list" aria-label="Lista"><ThemaIcon name="templates" /></ToggleGroupItem><ToggleGroupItem value="calendar" aria-label="Calendario"><ThemaIcon name="calendar" /></ToggleGroupItem><ToggleGroupItem value="chart" aria-label="Gráfica"><ThemaIcon name="chart" /></ToggleGroupItem></ToggleGroup> },
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Cabeceras de tabla", render: () => <WeekGroup size="sm" defaultValue={["mon", "sat"]} /> },
      { id: "default", label: "default", note: "Formularios y barras", render: () => <WeekGroup defaultValue={["mon", "sat"]} /> },
    ],
  },
  states: {
    items: [
      { id: "none", label: "Nada elegido", render: () => <WeekGroup /> },
      { id: "some", label: "Con elegidos", render: () => <WeekGroup defaultValue={["tue", "wed", "thu"]} /> },
      { id: "disabled", label: "Deshabilitado", note: "Todo el grupo a la vez.", render: () => <WeekGroup defaultValue={["tue", "wed", "thu"]} disabled /> },
    ],
  },
  inAction: { lead: "Marcar los días que trabaja un barbero: las horas de la semana se recalculan con cada día.", hint: "Pon o quita un día", render: () => <ShiftScene /> },
  rules: [
    {
      title: "Variante y tamaño en el grupo, no en cada ítem",
      bad: { note: "Ítems sueltos con tamaños distintos: la barra queda dentada.", render: () => <div className="flex items-center"><Toggle variant="outline" size="sm" className="rounded-r-none">Día</Toggle><Toggle variant="outline" size="lg" className="-ml-px rounded-none" defaultPressed>Semana</Toggle><Toggle variant="outline" className="-ml-px rounded-l-none">Mes</Toggle></div> },
      good: { note: "El grupo lo fija una vez y los ítems encajan solos.", render: () => <ToggleGroup type="single" variant="outline" defaultValue="week" aria-label="Vista"><ToggleGroupItem value="day">Día</ToggleGroupItem><ToggleGroupItem value="week">Semana</ToggleGroupItem><ToggleGroupItem value="month">Mes</ToggleGroupItem></ToggleGroup> },
    },
    {
      title: "Una sola elección que no se puede quedar vacía",
      bad: { note: "Con type=\"single\" a secas, tocar la elegida la suelta y la vista queda sin nada.", render: () => <ToggleGroup type="single" variant="outline" aria-label="Vista"><ToggleGroupItem value="day">Día</ToggleGroupItem><ToggleGroupItem value="week">Semana</ToggleGroupItem></ToggleGroup> },
      good: { note: "Controla el valor e ignora el vacío (o usa SegmentedControl, que ya lo hace).", render: () => <SegmentedControl label="Vista" value="week" options={[{ value: "day", label: "Día" }, { value: "week", label: "Semana" }]} /> },
    },
  ],
};

/* ── ButtonGroup ───────────────────────────────────────────────────────────────────────── */

const DAY_NAMES = ["lunes 14", "martes 15", "miércoles 16", "jueves 17", "viernes 18", "sábado 19"] as const;

function DayStepper() {
  const [day, setDay] = React.useState(2);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <ButtonGroup aria-label="Cambiar de día">
          <Button variant="outline" size="icon" aria-label="Día anterior" disabled={day === 0} onClick={() => setDay((value) => value - 1)}><ThemaIcon name="chevronLeft" /></Button>
          <Button variant="outline" onClick={() => setDay(2)}>Hoy</Button>
          <Button variant="outline" size="icon" aria-label="Día siguiente" disabled={day === DAY_NAMES.length - 1} onClick={() => setDay((value) => value + 1)}><ThemaIcon name="chevronRight" /></Button>
        </ButtonGroup>
        <p key={day} className="dos-rise text-sm font-semibold capitalize text-text-primary">{DAY_NAMES[day]}</p>
      </div>
      <p className="mt-4 text-sm text-text-secondary">
        {day === 2 ? "Hoy: 14 citas, 3 huecos libres." : day < 2 ? "Día pasado: solo consulta." : `${8 + day} citas reservadas.`}
      </p>
    </div>
  );
}

const CHEVRON_DOWN = <ThemaIcon name="chevronDown" />;

/** Los botones se separan y se vuelven a pegar: se ve qué hace el grupo con los radios y los bordes. */
function JoinAnatomy() {
  const reduced = useReducedMotion();
  const [joined, setJoined] = React.useState(true);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setJoined((value) => !value), 1800);
    return () => window.clearInterval(timer);
  }, [reduced]);
  const shift = (index: number) => ({ transform: joined ? "translateX(0)" : `translateX(${(index - 1) * 14}px)` });
  return (
    <div className="flex flex-col items-center gap-5">
      <ButtonGroup aria-label="Exportar la agenda">
        {["Exportar", "Importar", "Enviar"].map((label, index) => (
          <Button key={label} variant="outline" className={cn("relative transition-transform duration-500 ease-out-expo motion-reduce:transition-none", !joined && "!rounded-md !border-l")} style={shift(index)}>
            {label}
            <span className="absolute -top-3 left-1/2 flex size-5 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{index + 1}</span>
          </Button>
        ))}
      </ButtonGroup>
      <button type="button" onClick={() => setJoined((value) => !value)} className="font-mono text-[11px] text-text-muted underline-offset-4 hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {joined ? "Pegados: un solo control" : "Sueltos: tres botones"} · toca para cambiar
      </button>
    </div>
  );
}

function SplitWithMenu() {
  return (
    <ButtonGroup>
      <Button>Cobrar</Button>
      <ButtonGroupSeparator className="bg-primary-foreground/30" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" aria-label="Más formas de cobro">{CHEVRON_DOWN}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem>Cobrar en efectivo</DropdownMenuItem>
          <DropdownMenuItem>Cobrar con tarjeta</DropdownMenuItem>
          <DropdownMenuItem>Cobrar con saldo a favor</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}

function ChairsStepper() {
  const [chairs, setChairs] = React.useState(3);
  return (
    <div className="flex items-center gap-3">
      <ButtonGroup aria-label="Sillas abiertas">
        <Button variant="outline" size="icon" aria-label="Cerrar una silla" disabled={chairs <= 1} onClick={() => setChairs((n) => n - 1)}><ThemaIcon name="close" /></Button>
        <span className="flex h-8 min-w-10 items-center justify-center border border-border px-2 text-sm font-semibold tabular-nums text-text-primary">{chairs}</span>
        <Button variant="outline" size="icon" aria-label="Abrir una silla" disabled={chairs >= 6} onClick={() => setChairs((n) => n + 1)}><ThemaIcon name="plus" /></Button>
      </ButtonGroup>
      <span className="text-xs text-text-muted">sillas hoy</span>
    </div>
  );
}

const SIBLINGS = (
  <ButtonGroup aria-label="Agenda">
    <Button variant="outline"><ThemaIcon name="download" />Exportar</Button>
    <Button variant="outline"><ThemaIcon name="upload" />Importar</Button>
  </ButtonGroup>
);

export const buttonGroupVisual: DocVisual = {
  variants: {
    lead: "Botones pegados que se leen como un solo control. Toca uno.",
    items: [
      { id: "siblings", label: "Hermanas", note: "Dos o tres acciones del mismo peso, en contorno: el solape de bordes hace de línea.", code: '<ButtonGroup><Button variant="outline">Exportar</Button><Button variant="outline">Importar</Button></ButtonGroup>', render: () => SIBLINGS },
      { id: "nav", label: "Navegación", note: "Anterior, hoy y siguiente: un paso a la vez sobre la agenda.", code: '<ButtonGroup><Button variant="outline" size="icon" aria-label="Día anterior">…</Button><Button variant="outline">Hoy</Button>…</ButtonGroup>', render: () => <ButtonGroup aria-label="Cambiar de día"><Button variant="outline" size="icon" aria-label="Día anterior"><ThemaIcon name="chevronLeft" /></Button><Button variant="outline">Hoy</Button><Button variant="outline" size="icon" aria-label="Día siguiente"><ThemaIcon name="chevronRight" /></Button></ButtonGroup> },
      { id: "split", label: "Acción + más", note: "La acción de siempre y, pegada, la flecha con las variantes.", code: '<ButtonGroup><Button>Cobrar</Button><ButtonGroupSeparator /><Button size="icon" aria-label="Más formas de cobro">…</Button></ButtonGroup>', render: () => <ButtonGroup><Button>Cobrar</Button><ButtonGroupSeparator className="bg-primary-foreground/30" /><Button size="icon" aria-label="Más formas de cobro">{CHEVRON_DOWN}</Button></ButtonGroup> },
      { id: "stepper", label: "Contador", note: "Restar y sumar con el valor en medio, para cantidades cortas.", code: '<ButtonGroup><Button variant="outline" size="icon" aria-label="Quitar uno">…</Button><span>2</span>…</ButtonGroup>', render: () => <ButtonGroup aria-label="Cantidad"><Button variant="outline" size="icon" aria-label="Quitar uno"><ThemaIcon name="close" /></Button><span className="flex h-8 min-w-10 items-center justify-center border border-border px-2 text-sm font-semibold tabular-nums">2</span><Button variant="outline" size="icon" aria-label="Añadir uno"><ThemaIcon name="plus" /></Button></ButtonGroup> },
      { id: "vertical", label: "Vertical", note: "orientation=\"vertical\" para columnas estrechas, como el zoom del mapa de sillas.", code: '<ButtonGroup orientation="vertical">…</ButtonGroup>', render: () => <ButtonGroup orientation="vertical" aria-label="Zoom"><Button variant="outline" size="icon" aria-label="Acercar"><ThemaIcon name="zoomIn" /></Button><Button variant="outline" size="icon" aria-label="Alejar"><ThemaIcon name="zoomOut" /></Button></ButtonGroup> },
    ],
  },
  anatomy: {
    lead: "El grupo no dibuja nada propio: pega botones normales y les quita lo que sobra entre ellos.",
    render: () => <JoinAnatomy />,
    marks: [
      "El primero conserva sus esquinas de fuera y pierde las de dentro.",
      "Los del medio pierden todas: los bordes se solapan un píxel y hacen una sola línea.",
      "El último cierra el grupo con sus esquinas de fuera. Todo el grupo es role=\"group\" con su aria-label.",
    ],
  },
  sizes: {
    lead: "El grupo toma el tamaño de sus botones: todos iguales. Pasa por encima para medirlos.",
    items: [
      { id: "sm", label: "sm", note: "Cabeceras de tabla", render: () => <ButtonGroup><Button variant="outline" size="sm">Día</Button><Button variant="outline" size="sm">Semana</Button></ButtonGroup> },
      { id: "default", label: "default", note: "Barras de la pantalla", render: () => <ButtonGroup><Button variant="outline">Día</Button><Button variant="outline">Semana</Button></ButtonGroup> },
      { id: "lg", label: "lg", note: "Pantallas táctiles (kiosco)", render: () => <ButtonGroup><Button variant="outline" size="lg">Día</Button><Button variant="outline" size="lg">Semana</Button></ButtonGroup> },
    ],
  },
  cases: {
    lead: "Lo que se arma con el grupo en la barbería. Pruébalos: son de verdad.",
    items: [
      { id: "split-menu", label: "Dividido con menú", note: "La flecha abre las otras formas de cobro.", code: '<ButtonGroup>\n  <Button>Cobrar</Button>\n  <ButtonGroupSeparator className="bg-primary-foreground/30" />\n  <DropdownMenu>\n    <DropdownMenuTrigger asChild>\n      <Button size="icon" aria-label="Más formas de cobro"><ThemaIcon name="chevronDown" /></Button>\n    </DropdownMenuTrigger>\n    <DropdownMenuContent align="end">…</DropdownMenuContent>\n  </DropdownMenu>\n</ButtonGroup>', render: () => <SplitWithMenu /> },
      { id: "counter", label: "Contador con tope", note: "Cualquier hijo entra: aquí un valor con borde propio.", code: '<ButtonGroup aria-label="Sillas abiertas">\n  <Button variant="outline" size="icon" aria-label="Cerrar una silla" disabled={chairs <= 1}>…</Button>\n  <span className="flex h-8 min-w-10 items-center justify-center border border-border">{chairs}</span>\n  <Button variant="outline" size="icon" aria-label="Abrir una silla">…</Button>\n</ButtonGroup>', render: () => <ChairsStepper /> },
      { id: "vertical-separator", label: "Vertical con separador", note: "En vertical el separador va horizontal.", code: '<ButtonGroup orientation="vertical">\n  <Button variant="secondary" size="sm">Subir plantilla</Button>\n  <ButtonGroupSeparator orientation="horizontal" />\n  <Button variant="secondary" size="sm">Descargar ejemplo</Button>\n</ButtonGroup>', render: () => <ButtonGroup orientation="vertical"><Button variant="secondary" size="sm"><ThemaIcon name="upload" />Subir plantilla</Button><ButtonGroupSeparator orientation="horizontal" /><Button variant="secondary" size="sm"><ThemaIcon name="download" />Descargar ejemplo</Button></ButtonGroup> },
    ],
  },
  states: {
    lead: "Cada botón del grupo tiene sus propios estados; el grupo no cambia. Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Los tres listos.", render: () => SIBLINGS },
      { id: "focus", label: "Foco en uno", note: "El anillo rodea solo al que tiene el foco y queda encima de sus vecinos.", render: () => <ButtonGroup aria-label="Agenda"><Button variant="outline">Exportar</Button><Button variant="outline" className="relative z-raised ring-2 ring-ring ring-offset-2 ring-offset-background">Importar</Button></ButtonGroup> },
      { id: "disabled", label: "Uno deshabilitado", note: "En el primer día no hay «anterior»: ese botón se apaga y los demás siguen.", render: () => <ButtonGroup aria-label="Cambiar de día"><Button variant="outline" size="icon" aria-label="Día anterior" disabled><ThemaIcon name="chevronLeft" /></Button><Button variant="outline">Hoy</Button><Button variant="outline" size="icon" aria-label="Día siguiente"><ThemaIcon name="chevronRight" /></Button></ButtonGroup> },
      { id: "loading", label: "Cargando", note: "La acción trabaja; la flecha espera deshabilitada.", render: () => <ButtonGroup><Button disabled><Spinner size="sm" tone="inverse" />Cobrando…</Button><ButtonGroupSeparator className="bg-primary-foreground/30" /><Button size="icon" aria-label="Más formas de cobro" disabled>{CHEVRON_DOWN}</Button></ButtonGroup> },
    ],
  },
  inAction: { lead: "Moverse por la agenda día a día: el grupo se lee como un solo control.", hint: "Avanza o vuelve a hoy", render: () => <DayStepper /> },
  rules: [
    {
      title: "Botones sin borde llevan separador",
      bad: { note: "Dos botones primarios pegados se funden en una sola mancha.", render: () => <ButtonGroup><Button>Cobrar</Button><Button size="icon" aria-label="Más formas de cobro"><ThemaIcon name="chevronDown" /></Button></ButtonGroup> },
      good: { note: "ButtonGroupSeparator marca dónde acaba uno y empieza el otro.", render: () => <ButtonGroup><Button>Cobrar</Button><ButtonGroupSeparator className="bg-primary-foreground/30" /><Button size="icon" aria-label="Más formas de cobro"><ThemaIcon name="chevronDown" /></Button></ButtonGroup> },
    },
    {
      title: "Si una opción queda elegida, es un ToggleGroup",
      bad: { note: "Botones que hacen de pestañas: no dicen cuál está activa ni lo anuncian.", render: () => <ButtonGroup><Button variant="outline" className="bg-muted">Día</Button><Button variant="outline">Semana</Button></ButtonGroup> },
      good: { note: "ButtonGroup es para acciones; para elegir, ToggleGroup marca la elegida (aria-pressed).", render: () => <ToggleGroup type="single" variant="outline" defaultValue="day" aria-label="Vista"><ToggleGroupItem value="day">Día</ToggleGroupItem><ToggleGroupItem value="week">Semana</ToggleGroupItem></ToggleGroup> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa al siguiente botón del grupo, uno por uno" },
    { key: "Shift + Tab", does: "vuelve al anterior" },
    { key: "Enter / Espacio", does: "activa el que tiene el foco" },
  ],
  checks: [
    { id: "name", title: "El grupo tiene nombre", detail: "aria-label dice qué agrupa, sobre todo si son solo iconos.", code: 'aria-label="Cambiar de día"' },
    { id: "icons", title: "Cada icono, su nombre", detail: "Un botón de solo icono lleva aria-label con la acción.", code: 'aria-label="Día anterior"' },
    { id: "same", title: "Mismo tamaño y variante", detail: "Todos los botones del grupo iguales; si no, el solape no cuadra.", code: 'size="sm"' },
    { id: "focus", title: "El foco queda encima", detail: "El anillo del botón enfocado no lo tapan sus vecinos.", code: "focus-visible:z-raised" },
    { id: "choice", title: "Elegir no es actuar", detail: "Si una opción queda marcada, usa ToggleGroup con aria-pressed.", code: "<ToggleGroup>" },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Mídelo arriba con el tema del producto.", code: "AA · texto normal" },
  ],
  history: [
    { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, casos, estados y teclado en el mismo orden que el resto del sistema." },
    { date: "22 sep 2026", title: "Nace ButtonGroup", body: "Une botones normales: quita los radios internos y solapa los bordes un píxel." },
  ],
};

/* ── InputGroup ────────────────────────────────────────────────────────────────────────── */

const CLIENTS = ["Andrés Gómez", "Carlos Rojas", "Julián Mora"] as const;

function ClientSearch() {
  const [query, setQuery] = React.useState("Ju");
  const term = query.trim().toLowerCase();
  const matches = term ? CLIENTS.filter((name) => name.toLowerCase().includes(term)) : [];
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Buscar cliente</p>
      <InputGroup className="mt-3">
        <InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon>
        <InputGroupInput type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre o celular" aria-label="Buscar cliente" />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupText className="tabular-nums">{matches.length}</InputGroupText>
            <InputGroupButton size="icon-xs" aria-label="Borrar la búsqueda" onClick={() => setQuery("")}><ThemaIcon name="close" /></InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      <ul className="mt-3 flex min-h-[72px] flex-col gap-1 text-sm">
        {matches.map((name) => <li key={name} className="dos-rise rounded-lg px-2 py-1.5 text-text-primary hover:bg-muted/60">{name}</li>)}
        {term && matches.length === 0 && <li className="px-2 py-1.5 text-text-muted">Nadie con «{query}».</li>}
        {!term && <li className="px-2 py-1.5 text-text-muted">Escribe al menos una letra.</li>}
      </ul>
    </div>
  );
}

function SecretField() {
  const [visible, setVisible] = React.useState(false);
  return (
    <InputGroup className="max-w-[260px]">
      <InputGroupInput type={visible ? "text" : "password"} defaultValue="clave-de-ejemplo" aria-label="Clave del datáfono" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label={visible ? "Ocultar" : "Mostrar"} onClick={() => setVisible((value) => !value)}><ThemaIcon name={visible ? "eyeOff" : "eyeOn"} /></InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export const inputGroupVisual: DocVisual = {
  ...inputGroupMolde,
  variants: {
    layout: "wide",
    title: "Tipos de complemento",
    lead: "Lo que va pegado al campo vive en un InputGroupAddon. Toca uno.",
    items: [
      { id: "icon", label: "Icono", note: "Dice qué es el campo antes de escribir; tocarlo enfoca el input.", code: '<InputGroup><InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon><InputGroupInput /></InputGroup>', render: () => <InputGroup className="max-w-[260px]"><InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon><InputGroupInput type="search" placeholder="Buscar cliente" aria-label="Buscar cliente" /></InputGroup> },
      { id: "text", label: "Prefijo y sufijo", note: "La unidad fuera del valor: el $ o los minutos no se borran al editar.", code: '<InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>', render: () => <InputGroup className="max-w-[200px]"><InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon><InputGroupInput inputMode="decimal" defaultValue="45.000" className="tabular-nums" aria-label="Precio" /><InputGroupAddon align="inline-end"><InputGroupText>COP</InputGroupText></InputGroupAddon></InputGroup> },
      { id: "button", label: "Botón", note: "InputGroupButton para una acción del propio campo: mostrar, copiar, borrar.", code: '<InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" aria-label="Mostrar">…</InputGroupButton></InputGroupAddon>', render: () => <SecretField /> },
      { id: "kbd", label: "Atajo", note: "Un Kbd al final avisa cómo llegar al campo con el teclado.", code: '<InputGroupAddon align="inline-end"><Kbd>⌘K</Kbd></InputGroupAddon>', render: () => <InputGroup className="max-w-[260px]"><InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon><InputGroupInput placeholder="Buscar en Barberlytics" aria-label="Buscar" /><InputGroupAddon align="inline-end"><Kbd>⌘K</Kbd></InputGroupAddon></InputGroup> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <InputGroup className="max-w-[240px]"><InputGroupAddon><ThemaIcon name="phone" /></InputGroupAddon><InputGroupInput inputMode="tel" placeholder="300 123 4567" aria-label="Celular" /></InputGroup> },
      { id: "filled", label: "Con valor", render: () => <InputGroup className="max-w-[240px]"><InputGroupAddon><ThemaIcon name="phone" /></InputGroupAddon><InputGroupInput inputMode="tel" defaultValue="300 123 4567" aria-label="Celular" /></InputGroup> },
      { id: "error", label: "Error", note: "aria-invalid en el input: el borde de todo el grupo se pone en rojo.", render: () => <div className="flex w-full max-w-[240px] flex-col gap-1.5"><InputGroup><InputGroupAddon><ThemaIcon name="phone" /></InputGroupAddon><InputGroupInput inputMode="tel" defaultValue="300 12" aria-invalid aria-label="Celular" /></InputGroup><p className="text-xs font-medium text-destructive-text">Faltan 4 dígitos</p></div> },
      { id: "disabled", label: "Deshabilitado", note: "El complemento se apaga con el campo.", render: () => <InputGroup className="max-w-[240px]" data-disabled="true"><InputGroupAddon><ThemaIcon name="phone" /></InputGroupAddon><InputGroupInput inputMode="tel" defaultValue="300 123 4567" disabled aria-label="Celular" /></InputGroup> },
    ],
  },
  inAction: { lead: "Encontrar a un cliente en mostrador: el contador y el botón de borrar aparecen cuando hay algo escrito.", hint: "Escribe un nombre", render: () => <ClientSearch /> },
  rules: [
    {
      title: "El icono va en un Addon, no posicionado a mano",
      bad: { note: "Un icono con absolute encima de un Input: tapa el texto y no enfoca el campo al tocarlo.", render: () => <div className="relative w-full max-w-[240px]"><ThemaIcon name="search" className="absolute left-2 top-1/2 size-4 -translate-y-1/2 text-text-muted" /><input className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm" defaultValue="Andrés Gómez" aria-label="Buscar" /></div> },
      good: { note: "InputGroupAddon reserva su sitio y lleva el foco al input.", render: () => <InputGroup className="max-w-[240px]"><InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon><InputGroupInput defaultValue="Andrés Gómez" aria-label="Buscar" /></InputGroup> },
    },
    {
      title: "La unidad fuera del valor",
      bad: { note: "«$45.000» escrito dentro: al editar se borra el signo y el número no se valida bien.", render: () => <InputGroup className="max-w-[200px]"><InputGroupInput defaultValue="$45.000 COP" aria-label="Precio" /></InputGroup> },
      good: { note: "El valor es solo el número; el $ va en InputGroupText.", render: () => <InputGroup className="max-w-[200px]"><InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon><InputGroupInput inputMode="decimal" defaultValue="45.000" className="tabular-nums" aria-label="Precio" /></InputGroup> },
    },
  ],
};

/* ── Label ─────────────────────────────────────────────────────────────────────────────── */

function LabeledInput({ id, label, hint, required, disabled, defaultValue }: { id: string; label: string; hint?: string; required?: boolean; disabled?: boolean; defaultValue?: string }) {
  return (
    <div className="flex w-full max-w-[260px] flex-col gap-1.5">
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-0.5 text-destructive-text" aria-hidden="true">*</span>}
      </Label>
      <Input id={id} defaultValue={defaultValue} required={required} disabled={disabled} aria-describedby={hint ? `${id}-hint` : undefined} className="peer" />
      {hint && <p id={`${id}-hint`} className="text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

function ConsentScene() {
  const [accepted, setAccepted] = React.useState(false);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Ficha del cliente</p>
      <p className="text-xs text-text-muted">Toca cualquier texto: la etiqueta lleva al control.</p>
      <div className="mt-4 flex flex-col gap-4">
        <LabeledInput id="lb-scene-name" label="Nombre" defaultValue="Andrés Gómez" required />
        <div className="flex items-start gap-2.5">
          <Checkbox id="lb-scene-consent" checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} className="mt-0.5" />
          <div className="flex flex-col gap-1">
            <Label htmlFor="lb-scene-consent" className="cursor-pointer leading-snug">Acepta recibir recordatorios por SMS</Label>
            <span key={String(accepted)} className={cn("dos-rise text-xs", accepted ? "text-success-text" : "text-text-muted")}>{accepted ? "Le llegará un aviso 24 h antes." : "Sin aceptar no se le avisa."}</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="lb-scene-vip" className="cursor-pointer">Cliente frecuente</Label>
          <Switch id="lb-scene-vip" />
        </div>
      </div>
    </div>
  );
}

export const labelVisual: DocVisual = {
  ...labelMolde,
  variants: {
    layout: "wide",
    title: "Con qué va",
    lead: "La misma etiqueta; cambia dónde se pone según el control. Toca uno.",
    items: [
      { id: "field", label: "Campo", note: "Encima del input, alineada a la izquierda.", code: '<Label htmlFor="name">Nombre</Label><Input id="name" />', render: () => <LabeledInput id="lb-v-field" label="Nombre" defaultValue="Andrés Gómez" /> },
      { id: "check", label: "Casilla", note: "A la derecha del Checkbox; toda la frase marca.", code: '<Checkbox id="sms" /><Label htmlFor="sms">…</Label>', render: () => <div className="flex items-center gap-2.5"><Checkbox id="lb-v-check" defaultChecked /><Label htmlFor="lb-v-check">Enviar recordatorio por SMS</Label></div> },
      { id: "switch", label: "Interruptor", note: "En filas de ajustes: etiqueta a la izquierda, Switch al final.", code: '<Label htmlFor="online">Agenda online</Label><Switch id="online" />', render: () => <div className="flex w-full max-w-[260px] items-center justify-between gap-3"><Label htmlFor="lb-v-switch">Agenda online</Label><Switch id="lb-v-switch" defaultChecked /></div> },
      { id: "required", label: "Obligatorio", note: "Un asterisco que no se lee en voz alta; el input lleva required.", code: '<Label htmlFor="phone">Celular<span aria-hidden="true">*</span></Label>', render: () => <LabeledInput id="lb-v-req" label="Celular" required hint="Le llega el recordatorio de la cita." /> },
    ],
  },
  states: {
    items: [
      { id: "default", label: "Normal", render: () => <LabeledInput id="lb-s-def" label="Correo" defaultValue="andres@correo.com" /> },
      { id: "hint", label: "Con ayuda", note: "La ayuda va debajo, enlazada con aria-describedby.", render: () => <LabeledInput id="lb-s-hint" label="Correo" defaultValue="andres@correo.com" hint="Para enviarle el recibo." /> },
      { id: "disabled", label: "Control deshabilitado", note: "La etiqueta se atenúa con el control (peer-disabled).", render: () => <div className="flex w-full max-w-[260px] items-center gap-2.5"><Checkbox id="lb-s-dis" disabled className="peer" /><Label htmlFor="lb-s-dis">Enviar por WhatsApp</Label></div> },
    ],
  },
  inAction: { lead: "Llenar la ficha en mostrador: tocar la frase marca la casilla y tocar el nombre del ajuste mueve el interruptor.", hint: "Toca una etiqueta", render: () => <ConsentScene /> },
  rules: [
    {
      title: "Sin dos puntos y en pocas palabras",
      bad: { note: "«Nombre completo del cliente:» con dos puntos y una instrucción dentro.", render: () => <LabeledInput id="lb-r-bad" label="Nombre completo del cliente (como aparece en la cédula):" /> },
      good: { note: "La etiqueta nombra el dato; la instrucción va como ayuda debajo.", render: () => <LabeledInput id="lb-r-good" label="Nombre" hint="Como aparece en la cédula." /> },
    },
    {
      title: "Siempre enlazada con htmlFor",
      bad: { note: "Un texto suelto junto al Switch: tocarlo no hace nada y el control queda sin nombre.", render: () => <div className="flex w-full max-w-[260px] items-center justify-between gap-3"><span className="text-sm font-medium text-text-primary">Agenda online</span><Switch aria-label="Interruptor" /></div> },
      good: { note: "Label htmlFor + id: más área para tocar y el lector lee «Agenda online, interruptor».", render: () => <div className="flex w-full max-w-[260px] items-center justify-between gap-3"><Label htmlFor="lb-r-sw">Agenda online</Label><Switch id="lb-r-sw" /></div> },
    },
  ],
};

/* ── Kbd ───────────────────────────────────────────────────────────────────────────────── */

const SHORTCUTS = [
  { keys: ["⌘", "K"], label: "Buscar en todo", result: "Se abre la búsqueda." },
  { keys: ["N"], label: "Nueva cita", result: "Se abre «Arma la cita»." },
  { keys: ["T"], label: "Ir a hoy", result: "La agenda vuelve a hoy." },
  { keys: ["⇧", "?"], label: "Ver atajos", result: "Esta lista." },
] as const;

function ShortcutsScene() {
  const [last, setLast] = React.useState<number | null>(null);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Atajos de la agenda</p>
      <ul className="mt-3 flex flex-col">
        {SHORTCUTS.map((shortcut, index) => (
          <li key={shortcut.label}>
            <button
              type="button"
              onClick={() => setLast(index)}
              className={cn("flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", last === index && "bg-primary/5")}
            >
              <span className="text-text-primary">{shortcut.label}</span>
              <KbdGroup>{shortcut.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</KbdGroup>
            </button>
          </li>
        ))}
      </ul>
      <p key={last ?? -1} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="bolt" className="size-4 text-text-muted" />
        {last === null ? "Toca un atajo para probarlo." : SHORTCUTS[last].result}
      </p>
    </div>
  );
}

export const kbdVisual: DocVisual = {
  ...kbdMolde,
  variants: {
    title: "Tipos",
    lead: "Una tecla o una combinación. Toca uno.",
    items: [
      { id: "single", label: "Tecla", note: "Una sola tecla, en un <kbd> real.", code: "<Kbd>N</Kbd>", render: () => <Kbd>N</Kbd> },
      { id: "combo", label: "Combinación", note: "KbdGroup pone el «+» entre teclas y lo oculta al lector.", code: "<KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>", render: () => <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> },
      { id: "sequence", label: "Secuencia", note: "Una tras otra: separator=\"luego\".", code: '<KbdGroup separator="luego"><Kbd>G</Kbd><Kbd>C</Kbd></KbdGroup>', render: () => <KbdGroup separator="luego"><Kbd>G</Kbd><Kbd>C</Kbd></KbdGroup> },
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Dentro de menús y tooltips", render: () => <KbdGroup><Kbd size="sm">⌘</Kbd><Kbd size="sm">K</Kbd></KbdGroup> },
      { id: "default", label: "default", note: "En campos y listas de atajos", render: () => <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> },
    ],
  },
  inAction: { lead: "La lista de atajos de la agenda: cada acción con su combinación a la derecha.", hint: "Toca un atajo", render: () => <ShortcutsScene /> },
  rules: [
    {
      title: "Cada tecla en su Kbd",
      bad: { note: "«Ctrl+Shift+N» en un solo bloque: no se distingue dónde acaba cada tecla.", render: () => <Kbd>Ctrl+Shift+N</Kbd> },
      good: { note: "KbdGroup con una tecla por Kbd.", render: () => <KbdGroup><Kbd>Ctrl</Kbd><Kbd>⇧</Kbd><Kbd>N</Kbd></KbdGroup> },
    },
    {
      title: "El atajo acompaña; no sustituye el nombre",
      bad: { note: "Un botón que solo enseña «⌘K»: quien no conoce el atajo no sabe qué hace.", render: () => <Button variant="outline"><Kbd>⌘K</Kbd></Button> },
      good: { note: "La acción con su nombre y el atajo como pista al lado.", render: () => <Button variant="outline"><ThemaIcon name="search" />Buscar<Kbd className="ml-1">⌘K</Kbd></Button> },
    },
  ],
};
