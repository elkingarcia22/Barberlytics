import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Switch } from "@/components/ui/switch";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Un mensaje se escribe en tres partes: qué pasó, con qué, y qué hacer ahora. Cada clase de
 * mensaje se ve antes (como lo diría la máquina) y después (como lo dice Vaho); pasar por una
 * parte la marca en el mensaje.
 */

type Part = "what" | "which" | "next";

const PARTS: { id: Part; name: string; hint: string }[] = [
  { id: "what", name: "Qué pasó", hint: "En palabras de quien atiende, no del servidor." },
  { id: "which", name: "Con qué", hint: "La cita, el cliente o el cobro con su nombre." },
  { id: "next", name: "Qué hacer", hint: "Una salida: intentar de nuevo, revisar, esperar." },
];

type Kind = "error" | "empty" | "done";

const KINDS: Record<Kind, { label: string; icon: IconName; tone: string; before: string; after: Record<Part, string> }> = {
  error: {
    label: "Error",
    icon: "error",
    tone: "border-destructive/40 bg-destructive/5 text-destructive",
    before: "Error 500: request failed (POST /appointments)",
    after: { what: "No pudimos guardar", which: "la cita de Carlos Rojas.", next: "Inténtalo de nuevo en un momento." },
  },
  empty: {
    label: "Vacío",
    icon: "calendar",
    tone: "border-border/60 bg-surface text-text-secondary",
    before: "No data found",
    after: { what: "Aún no hay citas", which: "para Mateo Ruiz este martes.", next: "Crea la primera desde «Nueva cita»." },
  },
  done: {
    label: "Hecho",
    icon: "check",
    tone: "border-success/40 bg-success/5 text-success",
    before: "Operation completed successfully",
    after: { what: "Listo, cobrado", which: "el corte de Andrés Gómez por $ 30.000.", next: "El recibo salió por SMS." },
  },
};

const KIND_OPTIONS = (Object.keys(KINDS) as Kind[]).map((id) => ({ value: id, label: KINDS[id].label }));

export function MessageAnatomy() {
  const [kind, setKind] = React.useState<Kind>("error");
  const [after, setAfter] = React.useState(true);
  const [focus, setFocus] = React.useState<Part | null>(null);
  const item = KINDS[kind];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
      <div className="flex min-h-[260px] items-center justify-center rounded-3xl border border-border/60 bg-background p-5 sm:p-8">
        <div key={`${kind}-${after}`} className={cn("dos-rise flex w-full max-w-md items-start gap-3 rounded-2xl border p-5 shadow-card", item.tone)}>
          <ThemaIcon name={item.icon} className="mt-0.5 size-5 shrink-0" />
          {after ? (
            <p className="text-base leading-relaxed text-text-primary">
              {PARTS.map((part) => (
                <React.Fragment key={part.id}>
                  <span
                    className={cn(
                      "rounded-md px-0.5 transition-[background-color,opacity] duration-200",
                      part.id === "what" && "font-semibold",
                      focus === part.id && "bg-primary/25",
                      focus && focus !== part.id && "opacity-40"
                    )}
                  >
                    {item.after[part.id]}
                  </span>{" "}
                </React.Fragment>
              ))}
            </p>
          ) : (
            <p className="font-mono text-sm leading-relaxed">{item.before}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl ariaLabel="Clase de mensaje" options={KIND_OPTIONS} value={kind} onChange={(value) => setKind(value as Kind)} />
          <label className="flex items-center gap-2.5">
            <Switch checked={after} onCheckedChange={setAfter} />
            <span className="text-sm font-medium text-text-primary">Como lo dice Vaho</span>
          </label>
        </div>
        <ol className="flex flex-col gap-1.5" onPointerLeave={() => setFocus(null)}>
          {PARTS.map((part, index) => (
            <li key={part.id}>
              <button
                type="button"
                disabled={!after}
                onPointerEnter={() => setFocus(part.id)}
                onFocus={() => setFocus(part.id)}
                onBlur={() => setFocus(null)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
                  focus === part.id ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text-primary">{part.name}</span>
                  <span className="block text-xs text-text-muted">{part.hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {!after && (
          <p className="flex items-start gap-2 px-1 text-sm text-warning">
            <ThemaIcon name="warning" size="sm" tone="warning" className="mt-0.5 shrink-0" />
            Habla la máquina: no dice qué pasó, con qué, ni qué hacer.
          </p>
        )}
      </div>
    </div>
  );
}
