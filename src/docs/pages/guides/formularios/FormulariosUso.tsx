import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/forms/Field";
import { FormSection } from "@/components/forms/FormSection";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";
import "./anatomy.css";

/* ── Anatomía de un campo ──────────────────────────────────────────────────────────────── */

const TOGGLES = [
  { id: "required", label: "Obligatorio" },
  { id: "help", label: "Con ayuda" },
  { id: "error", label: "Con error" },
  { id: "disabled", label: "Deshabilitado" },
] as const;

type ToggleId = (typeof TOGGLES)[number]["id"];

const HELP =
  "Diez dígitos, sin espacios. Ahí le llega el recordatorio por SMS.";
const ERROR = "El celular lleva 10 dígitos; a este le faltan 3.";

export function FieldAnatomy() {
  const [on, setOn] = React.useState<Record<ToggleId, boolean>>({
    required: true,
    help: true,
    error: false,
    disabled: false,
  });
  const toggle = (id: ToggleId) =>
    setOn((prev) => ({ ...prev, [id]: !prev[id] }));
  const below = on.error ? "error" : on.help ? "ayuda" : null;

  const spoken = [
    "Celular del cliente",
    on.required && "obligatorio",
    on.disabled && "atenuado",
    on.error && "dato no válido",
    "campo de texto",
    on.error ? ERROR : on.help ? HELP : null,
  ].filter(Boolean);

  const marks = [
    { n: 1, text: "Etiqueta, arriba. Con asterisco si es obligatoria." },
    { n: 2, text: "El campo, enlazado a su etiqueta." },
    {
      n: 3,
      text:
        below === "error"
          ? "El error reemplaza a la ayuda y dice cómo arreglarlo."
          : "La ayuda explica qué esperamos.",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
        <VisualStage className="min-h-[260px]">
          <div className="relative w-full max-w-sm field-anatomy rounded-2xl border border-border/60 bg-surface p-5 pl-12 shadow-premium">
            <Field
              label="Celular del cliente"
              required={on.required}
              description={on.help ? HELP : undefined}
              error={on.error ? ERROR : undefined}
              disabled={on.disabled}
            >
              <Input defaultValue="300 123 4" inputMode="tel" />
            </Field>
          </div>
        </VisualStage>
        <ol className="space-y-3">
          {marks.map((mark) => (
            <li key={mark.n} className="flex items-start gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/50 font-mono text-xs font-bold text-primary">
                {mark.n}
              </span>
              <span className="pt-1 text-[15px] text-text-secondary">
                {mark.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Partes del campo"
      >
        {TOGGLES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={on[item.id]}
            onClick={() => toggle(item.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-all",
              on[item.id]
                ? "border-primary/60 bg-primary/10 font-medium text-text-primary"
                : "border-border/60 text-text-secondary hover:bg-muted",
            )}
          >
            {on[item.id] && (
              <ThemaIcon name="check" className="size-3.5 text-primary" />
            )}
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5">
        <ThemaIcon
          name="volume"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">
            Lo que oye un lector de pantalla:{" "}
          </span>
          <span key={spoken.join()} className="dos-rise inline-block">
            «{spoken.join(", ")}»
          </span>
          <span className="mt-1 block text-xs text-text-muted">
            Field lo arma solo: enlaza la etiqueta, pone aria-describedby a la
            ayuda o al error y aria-invalid cuando hay error.
          </span>
        </p>
      </div>
    </div>
  );
}

/* ── Orientación y estados ─────────────────────────────────────────────────────────────── */

const SWITCHES = [
  {
    id: "sms",
    label: "Recordatorio por SMS",
    hint: "Un día antes, al celular del cliente.",
    on: true,
  },
  {
    id: "mail",
    label: "Recordatorio por correo",
    hint: "Con el resumen del servicio y el precio.",
    on: false,
  },
  {
    id: "online",
    label: "Reserva en línea",
    hint: "Los clientes pueden agendar con este barbero.",
    on: true,
  },
] as const;

export function OrientationDemo() {
  const [barber, setBarber] = React.useState(false);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <VisualStage className="min-h-[280px] flex-col items-stretch gap-3">
        <p className="text-xs font-medium text-text-muted">
          Horizontal: solo interruptores y casillas
        </p>
        <div className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-surface px-4 shadow-premium">
          {SWITCHES.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <Label htmlFor={`sw-${item.id}`}>{item.label}</Label>
                <p className="text-[12px] text-text-secondary">{item.hint}</p>
              </div>
              <Switch id={`sw-${item.id}`} defaultChecked={item.on} />
            </div>
          ))}
        </div>
      </VisualStage>
      <VisualStage className="min-h-[280px] flex-col items-stretch gap-3">
        <p className="text-xs font-medium text-text-muted">
          Vertical: todo lo demás, también deshabilitado y solo lectura
        </p>
        <div className="space-y-4 rounded-2xl border border-border/60 bg-surface p-4 shadow-premium">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="pick-barber">Ya elegí barbero (Mateo Ruiz)</Label>
            <Switch
              id="pick-barber"
              checked={barber}
              onCheckedChange={setBarber}
            />
          </div>
          <Field
            label="Silla"
            description={
              barber
                ? "Mateo Ruiz atiende en las sillas 1 y 2."
                : "Se habilita al elegir un barbero."
            }
            disabled={!barber}
          >
            <Input placeholder={barber ? "Silla 1" : ""} />
          </Field>
          <Field
            label="Código de la cita"
            description="Lo genera el sistema, no se edita."
          >
            <Input readOnly defaultValue="CITA-2026-0418" />
          </Field>
        </div>
      </VisualStage>
    </div>
  );
}

/* ── Agrupar campos ────────────────────────────────────────────────────────────────────── */

const CHANNELS = [
  {
    value: "sms",
    title: "Por SMS",
    hint: "Un mensaje al celular un día antes.",
    icon: "phone",
  },
  {
    value: "mail",
    title: "Por correo",
    hint: "Con el resumen del servicio y el precio.",
    icon: "mail",
  },
  {
    value: "none",
    title: "No recordar",
    hint: "El cliente prefiere no recibir avisos.",
    icon: "notification",
  },
] as const;

export function GroupDemo() {
  const [value, setValue] = React.useState<string>("sms");
  return (
    <VisualStage className="min-h-[300px]">
      <FormSection
        className="w-full max-w-md shadow-premium"
        title="Cómo recordarle la cita a Andrés Gómez"
        description="Puedes cambiarlo después desde su ficha."
      >
        <RadioGroup value={value} onValueChange={setValue}>
          {CHANNELS.map((item) => (
            <label
              key={item.value}
              htmlFor={`rx-${item.value}`}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 transition-colors has-[[data-state=checked]]:border-primary/50 has-[[data-state=checked]]:bg-primary/5"
            >
              <RadioGroupItem
                id={`rx-${item.value}`}
                value={item.value}
                className="mt-0.5"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-text-primary">
                  {item.title}
                </span>
                <span className="block text-[12px] text-text-secondary">
                  {item.hint}
                </span>
              </span>
              <ThemaIcon
                name={item.icon}
                className={cn(
                  "mt-0.5 size-4 transition-colors",
                  value === item.value ? "text-primary" : "text-text-muted",
                )}
              />
            </label>
          ))}
        </RadioGroup>
      </FormSection>
    </VisualStage>
  );
}
