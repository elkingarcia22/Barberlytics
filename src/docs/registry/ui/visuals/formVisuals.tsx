import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { checkboxMolde, inputMolde, selectMolde, switchMolde, textareaMolde } from "./formVisuals2";

/**
 * Los bloques visuales de los primitivos de formulario (Input, Textarea, Select, Checkbox y Switch),
 * con escenas de la barbería: la ficha del cliente, la cita, los avisos.
 */

const FIELD = "flex w-full max-w-[260px] flex-col gap-1.5";

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={FIELD}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs font-medium text-destructive-text">{error}</p> : hint ? <p className="text-xs text-text-muted">{hint}</p> : null}
    </div>
  );
}

/* ── Input ─────────────────────────────────────────────────────────────────────────────── */

function ClientForm() {
  const [phone, setPhone] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const digits = phone.replace(/\D/g, "");
  const missing = Math.max(0, 10 - digits.length);
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Cliente nuevo</p>
      <div className="mt-4 flex flex-col gap-4">
        <Field label="Nombre">
          <Input aria-label="Nombre" defaultValue="Andrés Gómez" />
        </Field>
        <Field label="Celular" hint={digits.length === 0 ? "Le llega el recordatorio de la cita." : missing ? `Faltan ${missing} dígitos` : "Listo"}>
          <Input inputMode="tel" placeholder="300 123 4567" value={phone} aria-invalid={digits.length > 10 || undefined} onChange={(event) => { setPhone(event.target.value); setSaved(false); }} />
        </Field>
      </div>
      <div className="mt-5 flex justify-end">
        <Button disabled={missing > 0} onClick={() => setSaved(true)}>
          {saved && <ThemaIcon name="check" />}
          {saved ? "Guardado" : "Guardar cliente"}
        </Button>
      </div>
    </div>
  );
}

export const inputVisual: DocVisual = {
  ...inputMolde,
  variants: {
    layout: "wide",
    title: "Tipos de campo",
    lead: "El mismo Input; cambia lo que pide y cómo lo ayuda. Toca uno.",
    items: [
      { id: "text", label: "Texto", note: "Nombres y textos cortos, con su Label encima.", code: '<Input placeholder="Nombre del cliente" />', render: () => <Field label="Nombre"><Input placeholder="Nombre del cliente" /></Field> },
      { id: "tel", label: "Celular", note: "inputMode=\"tel\" abre el teclado numérico en el celular.", code: '<Input inputMode="tel" />', render: () => <Field label="Celular"><Input inputMode="tel" defaultValue="300 123 4567" /></Field> },
      { id: "search", label: "Búsqueda", note: "El icono va en InputGroup, no posicionado a mano.", code: "<InputGroup><InputGroupAddon><ThemaIcon name=\"search\" /></InputGroupAddon><InputGroupInput /></InputGroup>", render: () => <InputGroup className="max-w-[220px]"><InputGroupAddon><ThemaIcon name="search" /></InputGroupAddon><InputGroupInput type="search" placeholder="Buscar cliente" /></InputGroup> },
      { id: "money", label: "Dinero", note: "Prefijo con InputGroupText y cifras tabulares: el valor no baila al escribir.", code: "<InputGroup><InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon><InputGroupInput inputMode=\"decimal\" /></InputGroup>", render: () => <InputGroup className="max-w-[160px]"><InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon><InputGroupInput inputMode="decimal" defaultValue="45.000" className="tabular-nums" /></InputGroup> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", note: "El placeholder es un ejemplo, no la etiqueta.", render: () => <Field label="Correo"><Input placeholder="nombre@correo.com" /></Field> },
      { id: "filled", label: "Con valor", render: () => <Field label="Correo"><Input defaultValue="andres@correo.com" /></Field> },
      { id: "focus", label: "Foco", note: "Borde y halo del primario.", render: () => <Field label="Correo"><Input defaultValue="andres@" className="border-primary ring-2 ring-primary/30" /></Field> },
      { id: "error", label: "Error", note: "aria-invalid y el mensaje debajo, en texto.", render: () => <Field label="Correo" error="Falta la parte después de la @"><Input defaultValue="andres@" aria-invalid /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Correo" hint="Lo cambia el cliente desde su cuenta."><Input defaultValue="andres@correo.com" disabled /></Field> },
    ],
  },
  inAction: { lead: "Registrar a un cliente en mostrador: escribe su celular.", hint: "Escribe 10 dígitos", render: () => <ClientForm /> },
  rules: [
    {
      title: "La etiqueta va fuera, no en el placeholder",
      bad: { note: "Al escribir desaparece y ya no se sabe qué era el campo.", render: () => <div className={FIELD}><Input placeholder="Celular" /><Input placeholder="Correo" /></div> },
      good: { note: "Label arriba, siempre a la vista; el placeholder solo da un ejemplo.", render: () => <div className="flex w-full max-w-[260px] flex-col gap-3"><Field label="Celular"><Input placeholder="300 123 4567" /></Field><Field label="Correo"><Input placeholder="nombre@correo.com" /></Field></div> },
    },
    {
      title: "El error dice qué arreglar",
      bad: { note: "Solo el borde rojo: no dice qué está mal ni lo lee un lector de pantalla.", render: () => <div className={FIELD}><Label>Celular</Label><Input defaultValue="300 12" className="border-destructive" /></div> },
      good: { note: "aria-invalid y una frase concreta debajo del campo.", render: () => <Field label="Celular" error="Faltan 4 dígitos"><Input defaultValue="300 12" aria-invalid /></Field> },
    },
  ],
};

/* ── Textarea ──────────────────────────────────────────────────────────────────────────── */

const NOTE_MAX = 160;

function AppointmentNote() {
  const [text, setText] = React.useState("Prefiere la máquina en 2 a los lados.");
  const left = NOTE_MAX - text.length;
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Nota para el barbero</p>
      <p className="text-xs text-text-muted">Andrés Gómez · Corte + barba · 10:30</p>
      <Textarea className="mt-4 min-h-[96px]" value={text} maxLength={NOTE_MAX} onChange={(event) => setText(event.target.value)} aria-label="Nota para el barbero" />
      <div className="mt-2 flex justify-between text-xs">
        <span className="text-text-muted">La ve Mateo al abrir la cita.</span>
        <span className={cn("tabular-nums", left < 20 ? "font-semibold text-warning-text" : "text-text-muted")}>{left}</span>
      </div>
    </div>
  );
}

export const textareaVisual: DocVisual = {
  ...textareaMolde,
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Field label="Notas"><Textarea placeholder="Alergias, preferencias, lo que el barbero debe saber" /></Field> },
      { id: "filled", label: "Con texto", render: () => <Field label="Notas"><Textarea defaultValue="Piel sensible: nada de alcohol en el after shave." /></Field> },
      { id: "error", label: "Error", render: () => <Field label="Motivo de la cancelación" error="Cuéntale al cliente por qué, en una frase."><Textarea aria-invalid /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Notas" hint="Solo el dueño las edita."><Textarea defaultValue="Cliente frecuente desde 2023." disabled /></Field> },
    ],
  },
  inAction: { lead: "Dejarle una nota al barbero en la cita; el contador avisa al acercarse al límite.", hint: "Escribe en la nota", render: () => <AppointmentNote /> },
  rules: [
    {
      title: "Textarea para varias líneas; Input para una",
      bad: { note: "Una caja alta para el nombre hace dudar de cuánto escribir.", render: () => <Field label="Nombre"><Textarea defaultValue="Andrés Gómez" /></Field> },
      good: { note: "El tamaño del campo dice cuánto se espera.", render: () => <div className="flex w-full max-w-[260px] flex-col gap-3"><Field label="Nombre"><Input defaultValue="Andrés Gómez" /></Field><Field label="Notas"><Textarea defaultValue="Prefiere la máquina en 2." /></Field></div> },
    },
  ],
};

/* ── Select ────────────────────────────────────────────────────────────────────────────── */

const BARBERS = ["Mateo Ruiz", "Daniela Osorio", "Santiago Pérez"] as const;

function BarberSelect({ size, defaultValue, disabled, invalid }: { size?: "sm" | "default"; defaultValue?: string; disabled?: boolean; invalid?: boolean }) {
  return (
    <Select defaultValue={defaultValue} disabled={disabled}>
      <SelectTrigger size={size} className="w-[200px]" aria-invalid={invalid || undefined} aria-label="Barbero">
        <SelectValue placeholder="Elige un barbero" />
      </SelectTrigger>
      <SelectContent>
        {BARBERS.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ReassignScene() {
  const [barber, setBarber] = React.useState<string>("Mateo Ruiz");
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Reasignar la cita</p>
      <p className="text-xs text-text-muted">Andrés Gómez · Corte + barba · 10:30</p>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label>Barbero</Label>
        <Select value={barber} onValueChange={setBarber}>
          <SelectTrigger className="w-full" aria-label="Barbero">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BARBERS.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p key={barber} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="calendar" className="size-4 text-text-muted" />
        {barber === "Mateo Ruiz" ? "Sigue con su barbero de siempre." : `${barber} tiene libre a las 10:30.`}
      </p>
    </div>
  );
}

export const selectVisual: DocVisual = {
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "22 dic 2026", title: "En el teléfono sube desde abajo", body: "Por debajo de 1024 px la lista es una hoja a lo ancho, con filas de 48. No cambia nada en el código que ya la usa." }],
  ...selectMolde,
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Filtros y tablas", render: () => <BarberSelect size="sm" defaultValue="Mateo Ruiz" /> },
      { id: "default", label: "default", note: "Formularios", render: () => <BarberSelect defaultValue="Mateo Ruiz" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", note: "El placeholder invita a elegir.", render: () => <BarberSelect /> },
      { id: "picked", label: "Elegido", render: () => <BarberSelect defaultValue="Daniela Osorio" /> },
      { id: "error", label: "Error", render: () => <div className="flex flex-col gap-1.5"><BarberSelect invalid /><p className="text-xs font-medium text-destructive-text">Elige quién atiende la cita.</p></div> },
      { id: "disabled", label: "Deshabilitado", render: () => <BarberSelect defaultValue="Mateo Ruiz" disabled /> },
    ],
  },
  inAction: { lead: "Pasar una cita a otro barbero: abre la lista y elige.", hint: "Abre la lista", render: () => <ReassignScene /> },
  rules: [
    {
      title: "Con pocas opciones, mejor a la vista",
      bad: { note: "Dos opciones escondidas tras un clic.", render: () => <Field label="Duración"><Select defaultValue="45"><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="30">30 min</SelectItem><SelectItem value="45">45 min</SelectItem></SelectContent></Select></Field> },
      good: { note: "Hasta 3 o 4 opciones, un control segmentado o radios: se ven sin abrir nada.", render: () => <div className="w-full max-w-[260px]"><SegmentedControl label="Duración" fullWidth value="45" options={[{ value: "30", label: "30 min" }, { value: "45", label: "45 min" }]} /></div> },
    },
  ],
};

/* ── Checkbox ──────────────────────────────────────────────────────────────────────────── */

function CheckRow({ id, label, checked, disabled, hint }: { id: string; label: string; checked?: boolean | "indeterminate"; disabled?: boolean; hint?: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox id={id} defaultChecked={checked} disabled={disabled} className="mt-0.5" />
      <div className="flex flex-col">
        <Label htmlFor={id} className={cn("leading-5", disabled && "opacity-50")}>{label}</Label>
        {hint && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    </div>
  );
}

const SERVICES = [
  { id: "cut", name: "Corte clásico", price: 30000 },
  { id: "beard", name: "Arreglo de barba", price: 15000 },
  { id: "wash", name: "Lavado", price: 8000 },
] as const;

function ServicesPicker() {
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set(["cut"]));
  const total = SERVICES.filter((service) => picked.has(service.id)).reduce((sum, service) => sum + service.price, 0);
  const all = picked.size === SERVICES.length;
  const toggle = (id: string) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center gap-2.5 border-b border-border/60 pb-3">
        <Checkbox id="svc-all" checked={all ? true : picked.size ? "indeterminate" : false} onCheckedChange={() => setPicked(all ? new Set() : new Set(SERVICES.map((service) => service.id)))} />
        <Label htmlFor="svc-all">Servicios de la cita</Label>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {SERVICES.map((service) => (
          <li key={service.id} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5">
              <Checkbox id={`svc-${service.id}`} checked={picked.has(service.id)} onCheckedChange={() => toggle(service.id)} />
              <Label htmlFor={`svc-${service.id}`}>{service.name}</Label>
            </span>
            <span className="text-sm tabular-nums text-text-secondary">${service.price.toLocaleString("es-CO")}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-border/60 pt-3 font-heading text-lg font-bold text-text-primary">
        <span>Total</span>
        <span className="tabular-nums">${total.toLocaleString("es-CO")}</span>
      </div>
    </div>
  );
}

export const checkboxVisual: DocVisual = {
  ...checkboxMolde,
  states: {
    items: [
      { id: "off", label: "Sin marcar", render: () => <CheckRow id="st-off" label="Enviar recordatorio por SMS" /> },
      { id: "on", label: "Marcado", render: () => <CheckRow id="st-on" label="Enviar recordatorio por SMS" checked /> },
      { id: "mixed", label: "Parcial", note: "Algunos de un grupo marcados.", render: () => <CheckRow id="st-mixed" label="Todos los servicios" checked="indeterminate" hint="2 de 3" /> },
      { id: "disabled", label: "Deshabilitado", render: () => <CheckRow id="st-dis" label="Enviar por WhatsApp" disabled hint="Conecta WhatsApp en Configuración." /> },
    ],
  },
  inAction: { lead: "Armar una cita con varios servicios: el total y la casilla de todos siguen a lo que marcas.", hint: "Marca y desmarca", render: () => <ServicesPicker /> },
  rules: [
    {
      title: "La etiqueta también se toca",
      bad: { note: "Solo el cuadrito responde: 16 px son un blanco diminuto.", render: () => <div className="flex items-center gap-2.5"><Checkbox defaultChecked aria-label="Recordatorio" /><span className="text-sm text-text-primary">Enviar recordatorio</span></div> },
      good: { note: "Label con htmlFor: toda la frase marca la casilla.", render: () => <CheckRow id="rule-good" label="Enviar recordatorio" checked /> },
    },
    {
      title: "Checkbox se guarda después; Switch actúa ya",
      bad: { note: "Un checkbox que enciende algo al instante sorprende.", render: () => <CheckRow id="rule-now" label="Abrir la agenda online ahora" checked /> },
      good: { note: "Para encender o apagar en el acto, un Switch.", render: () => <div className="flex items-center gap-3"><Switch defaultChecked id="rule-sw" /><Label htmlFor="rule-sw">Agenda online abierta</Label></div> },
    },
  ],
};

/* ── Switch ────────────────────────────────────────────────────────────────────────────── */

function SwitchRow({ id, label, size, checked, disabled }: { id: string; label: string; size?: "sm" | "default"; checked?: boolean; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} size={size} defaultChecked={checked} disabled={disabled} />
      <Label htmlFor={id} className={cn(disabled && "opacity-50")}>{label}</Label>
    </div>
  );
}

const NOTICES = [
  { id: "booked", label: "Cita reservada", hint: "Al cliente, por SMS" },
  { id: "reminder", label: "Recordatorio 24 h antes", hint: "Baja las ausencias" },
  { id: "review", label: "Pedir reseña al terminar", hint: "Una vez por visita" },
] as const;

function NoticesScene() {
  const [on, setOn] = React.useState<ReadonlySet<string>>(new Set(["booked", "reminder"]));
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface shadow-premium">
      <p className="border-b border-border/60 px-5 py-4 text-sm font-semibold text-text-primary">Avisos automáticos</p>
      <ul className="divide-y divide-border/60">
        {NOTICES.map((notice) => {
          const active = on.has(notice.id);
          return (
            <li key={notice.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <span className="flex flex-col">
                <Label htmlFor={`notice-${notice.id}`}>{notice.label}</Label>
                <span className="text-xs text-text-muted">{active ? notice.hint : "Apagado"}</span>
              </span>
              <Switch
                id={`notice-${notice.id}`}
                checked={active}
                onCheckedChange={(value) => setOn((prev) => {
                  const next = new Set(prev);
                  if (value) next.add(notice.id);
                  else next.delete(notice.id);
                  return next;
                })}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const switchVisual: DocVisual = {
  ...switchMolde,
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Filas densas y tablas", render: () => <Switch size="sm" defaultChecked aria-label="Activo" /> },
      { id: "default", label: "default", note: "Ajustes y formularios", render: () => <Switch defaultChecked aria-label="Activo" /> },
    ],
  },
  states: {
    items: [
      { id: "off", label: "Apagado", render: () => <SwitchRow id="sw-off" label="Agenda online" /> },
      { id: "on", label: "Encendido", note: "Verde: está funcionando.", render: () => <SwitchRow id="sw-on" label="Agenda online" checked /> },
      { id: "disabled", label: "Deshabilitado", render: () => <SwitchRow id="sw-dis" label="Agenda online" checked disabled /> },
    ],
  },
  inAction: { lead: "Encender y apagar los avisos de la barbería: cada cambio vale en el acto.", hint: "Enciende o apaga un aviso", render: () => <NoticesScene /> },
  rules: [
    {
      title: "La etiqueta dice qué se enciende, no «Sí/No»",
      bad: { note: "«Activado» junto al interruptor repite lo que ya se ve y no dice qué es.", render: () => <div className="flex items-center gap-3"><Switch defaultChecked aria-label="Activado" /><span className="text-sm text-text-primary">Activado</span></div> },
      good: { note: "Nombra la cosa; el interruptor dice si está encendida.", render: () => <SwitchRow id="rule-name" label="Recordatorio 24 h antes" checked /> },
    },
  ],
};
