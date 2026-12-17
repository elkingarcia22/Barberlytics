import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "@/components/forms/Field";
import { Stepper } from "@/components/navigation/Stepper";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";
import { DecisionPicker, type DecisionItem } from "../DecisionPicker";

/* ── Qué estructura elegir: miniaturas del molde ───────────────────────────────────────── */

function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-2 rounded-full bg-surface-muted", className)} />;
}

function MiniField() {
  return (
    <span className="block space-y-1.5">
      <Bar className="w-16" />
      <span className="block h-6 rounded-md border border-border/60 bg-surface" />
    </span>
  );
}

function MiniFrame({ title, children, width = "max-w-[240px]" }: { title: string; children: React.ReactNode; width?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border/60 bg-surface p-4 shadow-premium", width)}>
      <p className="mb-3 text-xs font-semibold text-text-primary">{title}</p>
      {children}
    </div>
  );
}

const DECISION: readonly DecisionItem[] = [
  {
    id: "short",
    when: "el formulario tiene hasta 6 u 8 campos",
    use: "Una sola columna, en un drawer o en la página (ancho narrow, 720 px)",
    preview: (
      <MiniFrame title="Nuevo servicio">
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <MiniField key={i} />
          ))}
          <div className="flex justify-end gap-1.5 pt-1">
            <span className="h-6 w-14 rounded-md border border-border/60" />
            <span className="h-6 w-14 rounded-md bg-primary" />
          </div>
        </div>
      </MiniFrame>
    ),
  },
  {
    id: "sections",
    when: "tiene más de 8 campos con temas distintos",
    use: "FormSection por tema, en la misma página",
    href: "#/components/form-section",
    preview: (
      <div className="w-full max-w-[280px] space-y-2">
        {["Datos del barbero", "Horario", "Comisiones"].map((title) => (
          <MiniFrame key={title} title={title} width="max-w-none">
            <div className="grid grid-cols-2 gap-2">
              <MiniField />
              <MiniField />
            </div>
          </MiniFrame>
        ))}
      </div>
    ),
  },
  {
    id: "steps",
    when: "los pasos dependen entre sí o hay que revisar antes de enviar",
    use: "Stepper, un paso por pantalla y un resumen al final",
    href: "#/components/stepper",
    preview: (
      <MiniFrame title="Agendar cita" width="max-w-[280px]">
        <div className="mb-3 flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <span className={cn("flex size-5 items-center justify-center rounded-full text-[9px] font-bold", i < 2 ? "bg-primary text-primary-foreground" : "border border-border/60 text-text-muted")}>{i + 1}</span>
              {i < 3 && <span className={cn("h-px flex-1", i < 1 ? "bg-primary" : "bg-border")} />}
            </React.Fragment>
          ))}
        </div>
        <div className="space-y-3">
          <MiniField />
          <MiniField />
        </div>
      </MiniFrame>
    ),
  },
  {
    id: "conditional",
    when: "un campo solo aplica si se eligió algo",
    use: "Muéstralo debajo del que lo activa; no lo deshabilites",
    preview: (
      <MiniFrame title="Cita recurrente">
        <div className="space-y-3">
          <span className="flex items-center justify-between">
            <Bar className="w-24" />
            <span className="h-4 w-7 rounded-full bg-primary" />
          </span>
          <span className="block border-l-2 border-primary/50 pl-3">
            <MiniField />
          </span>
        </div>
      </MiniFrame>
    ),
  },
  {
    id: "few",
    when: "elegir entre menos de 8 opciones",
    use: "Select o RadioGroup",
    href: "#/components/select",
    preview: (
      <MiniFrame title="Barbero">
        <div className="space-y-1.5">
          {["Mateo Ruiz", "Daniela Osorio", "Santiago Pérez"].map((name, i) => (
            <span key={name} className={cn("flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs", i === 0 ? "border-primary/50 bg-primary/5 text-text-primary" : "border-border/60 text-text-secondary")}>
              <span className={cn("size-3 rounded-full border", i === 0 ? "border-[4px] border-primary" : "border-border")} />
              {name}
            </span>
          ))}
        </div>
      </MiniFrame>
    ),
  },
  {
    id: "many",
    when: "elegir entre muchas opciones",
    use: "SearchableSelect o MultiSelect",
    href: "#/components/searchable-select",
    preview: (
      <MiniFrame title="Cliente">
        <span className="flex items-center gap-2 rounded-md border border-border/60 px-2.5 py-1.5 text-xs text-text-muted">
          <ThemaIcon name="search" className="size-3.5" />
          Carl…
        </span>
        <div className="mt-1.5 space-y-0.5 rounded-lg border border-border/60 p-1">
          {["Carlos Rojas", "Carlos Andrés Mora"].map((name, i) => (
            <span key={name} className={cn("block rounded-md px-2 py-1 text-xs", i === 0 ? "bg-muted text-text-primary" : "text-text-secondary")}>
              {name}
            </span>
          ))}
        </div>
      </MiniFrame>
    ),
  },
];

export function LongFormsDecision() {
  return <DecisionPicker items={DECISION} label="Tamaños de formulario" />;
}

/* ── Por pasos ─────────────────────────────────────────────────────────────────────────── */

const STEPS = [
  { id: "service", label: "Servicio" },
  { id: "barber", label: "Barbero" },
  { id: "time", label: "Hora" },
  { id: "review", label: "Revisar" },
] as const;

const OPTIONS = {
  service: [
    { value: "Corte clásico", hint: "45 min · $30.000" },
    { value: "Arreglo de barba", hint: "30 min · $15.000" },
    { value: "Corte + barba", hint: "75 min · $45.000" },
  ],
  barber: [
    { value: "Mateo Ruiz", hint: "Libre desde las 9:00" },
    { value: "Daniela Osorio", hint: "Libre desde las 10:30" },
    { value: "Santiago Pérez", hint: "Libre desde las 11:15" },
  ],
  time: [
    { value: "Mañana 9:00", hint: "Primera hora" },
    { value: "Mañana 11:15", hint: "Media mañana" },
    { value: "Mañana 16:30", hint: "Tarde" },
  ],
} as const;

type Choice = keyof typeof OPTIONS;

export function StepperDemo() {
  const [current, setCurrent] = React.useState(0);
  const [picks, setPicks] = React.useState<Record<Choice, string>>({ service: "Corte clásico", barber: "Mateo Ruiz", time: "Mañana 9:00" });
  const step = STEPS[current];
  const isReview = step.id === "review";

  const finish = () => {
    toast.success("Cita agendada", { description: `Carlos Rojas · ${picks.service} con ${picks.barber} · ${picks.time}. Le avisamos por SMS.` });
    setCurrent(0);
  };

  return (
    <VisualStage className="min-h-[420px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium">
        <div className="border-b border-border/60 p-4">
          <p className="mb-3 text-sm font-semibold text-text-primary">Agendar cita a Carlos Rojas</p>
          <Stepper steps={STEPS} current={current} size="sm" onStepClick={(index) => index < current && setCurrent(index)} />
        </div>
        <div key={step.id} className="dos-rise min-h-[200px] p-4">
          {isReview ? (
            <dl className="space-y-2.5">
              {(Object.keys(OPTIONS) as Choice[]).map((key, i) => (
                <div key={key} className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-text-muted">{STEPS[i].label}</dt>
                  <dd className="flex items-center gap-2 font-medium text-text-primary">
                    {picks[key]}
                    <Button type="button" size="xs" variant="ghost" onClick={() => setCurrent(i)}>
                      Cambiar
                    </Button>
                  </dd>
                </div>
              ))}
              <p className="border-t border-border/60 pt-3 text-xs text-text-muted">Revisa antes de enviar: al agendar le llega un SMS al cliente.</p>
            </dl>
          ) : (
            <RadioGroup value={picks[step.id as Choice]} onValueChange={(value) => setPicks((prev) => ({ ...prev, [step.id]: value }))} className="gap-2">
              {OPTIONS[step.id as Choice].map((option) => (
                <label
                  key={option.value}
                  htmlFor={`st-${option.value}`}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border/60 px-4 py-2.5 transition-colors has-[[data-state=checked]]:border-primary/50 has-[[data-state=checked]]:bg-primary/5"
                >
                  <RadioGroupItem id={`st-${option.value}`} value={option.value} />
                  <span className="flex-1 text-sm font-medium text-text-primary">{option.value}</span>
                  <span className="text-xs text-text-muted">{option.hint}</span>
                </label>
              ))}
            </RadioGroup>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border/60 bg-muted/60 p-3">
          <Button variant="outline" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>
            Atrás
          </Button>
          {isReview ? <Button onClick={finish}>Agendar cita</Button> : <Button onClick={() => setCurrent((value) => value + 1)}>Siguiente</Button>}
        </div>
      </div>
    </VisualStage>
  );
}

/* ── Campos que aparecen ───────────────────────────────────────────────────────────────── */

export function ConditionalDemo() {
  const [recurring, setRecurring] = React.useState(false);
  return (
    <VisualStage className="min-h-[280px]">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
        <p className="text-sm font-semibold text-text-primary">Corte clásico · Andrés Gómez</p>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="recurring">Repetir la cita</Label>
            <p className="text-[12px] text-text-secondary">Viene siempre con Mateo Ruiz.</p>
          </div>
          <Switch id="recurring" checked={recurring} onCheckedChange={setRecurring} />
        </div>
        {recurring && (
          <div className="dos-rise space-y-4 border-l-2 border-primary/50 pl-4">
            <Field label="Cada cuánto" required>
              <Select defaultValue="3">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">Cada 2 semanas</SelectItem>
                  <SelectItem value="3">Cada 3 semanas</SelectItem>
                  <SelectItem value="4">Cada mes</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        )}
        <span className="block font-mono text-[11px] text-text-muted">{recurring ? "Apareció debajo del interruptor que lo activa" : "Activa «Repetir la cita»"}</span>
      </div>
    </VisualStage>
  );
}
