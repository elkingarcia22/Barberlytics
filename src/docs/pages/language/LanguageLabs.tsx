import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { LanguageSelector, useLocale } from "@/i18n";
import { cn } from "@/lib/utils";

/* ── Pruébalo ──────────────────────────────────────────────────────────────────────────── */

/** El selector real de la cabecera: cambia el idioma de toda la doc. */
export function TryLanguage() {
  const { current, locales, t } = useLocale();
  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-border/60 bg-card p-card sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span
          key={current.id}
          className="dos-pop flex size-14 items-center justify-center rounded-2xl bg-primary font-heading text-xl font-bold uppercase text-primary-foreground"
        >
          {current.id}
        </span>
        <div>
          <p className="text-xs font-medium text-text-muted">Idioma activo</p>
          <p className="text-lg font-semibold text-text-primary">
            {current.nativeName} <span className="font-mono text-sm text-text-muted">· {current.intl}</span>
          </p>
          <p className="text-xs text-text-secondary">
            {locales.map((item) => item.nativeName).join(" · ")} · «{t("common.cancel")}», «{t("common.save")}»
          </p>
        </div>
      </div>
      <LanguageSelector />
    </div>
  );
}

/* ── Si falta una traducción ───────────────────────────────────────────────────────────── */

const CHAIN = [
  { id: "fr", name: "Francés (pedido)", text: "Annuler", note: "Ejemplo: aún no está activo" },
  { id: "en", name: "Inglés", text: "Cancel", note: "El respaldo" },
  { id: "es", name: "Español", text: "Cancelar", note: "La lengua fuente: siempre está" },
] as const;

/** El idioma pedido cae al inglés y el inglés al español. Quita traducciones y mira qué se ve. */
export function FallbackLab() {
  const [has, setHas] = React.useState<Record<string, boolean>>({ fr: false, en: true, es: true });
  const winner = CHAIN.find((step) => has[step.id]) ?? CHAIN[2];

  return (
    <div className="space-y-6">
      <ol className="flex flex-col items-stretch gap-3 xl:flex-row xl:items-center">
        {CHAIN.map((step, i) => {
          const isWinner = step.id === winner.id;
          const locked = step.id === "es";
          return (
            <React.Fragment key={step.id}>
              <li
                className={cn(
                  "flex flex-1 items-center justify-between gap-3 rounded-2xl border p-4 transition-all duration-300",
                  isWinner ? "border-primary/60 bg-surface shadow-card" : "border-border/60",
                  !has[step.id] && "opacity-60",
                )}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-text-primary">{step.name}</span>
                  <span className="block font-mono text-xs text-text-secondary">{has[step.id] ? `"common.cancel": "${step.text}"` : "sin la clave"}</span>
                  <span className="block text-[11px] text-text-muted">{step.note}</span>
                </span>
                <Switch
                  checked={has[step.id]}
                  disabled={locked}
                  aria-label={`${step.name} tiene la traducción`}
                  onCheckedChange={(checked) => setHas((prev) => ({ ...prev, [step.id]: checked }))}
                />
              </li>
              {i < CHAIN.length - 1 && <ThemaIcon name="arrowRight" className="mx-auto size-4 shrink-0 rotate-90 text-text-muted xl:rotate-0" />}
            </React.Fragment>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-border/60 bg-card p-card">
        <span className="text-xs font-medium text-text-muted">Se ve</span>
        <Button key={winner.id} variant="outline" tabIndex={-1} className="dos-pop">
          {winner.text}
        </Button>
        <span className="text-sm text-text-secondary">
          Nunca la clave cruda ni un hueco: por eso un idioma nuevo puede abrir con veinte cadenas y crecer desde ahí.
        </span>
      </div>
    </div>
  );
}

/* ── Etiquetas cortas ──────────────────────────────────────────────────────────────────── */

const LABEL_LIMIT = 24;
const LABEL_SAMPLES = ["Enviar recordatorio", "Enviar recordatorio por SMS al cliente", "Fecha de contacto", "Contactados: cualquier fecha"];

/** Un botón (o el disparador de un filtro) dice su acción en 24 caracteres como máximo. */
export function LabelMeter() {
  const [label, setLabel] = React.useState(LABEL_SAMPLES[1]);
  const length = label.length;
  const over = length > LABEL_LIMIT;
  return (
    <div className="grid gap-6 xl:grid-cols-2 xl:items-center">
      <div className="space-y-3">
        <Input value={label} onChange={(event) => setLabel(event.target.value)} aria-label="Texto del botón" />
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <span
            className={cn("block h-full w-full origin-left rounded-full transition-transform duration-300", over ? "bg-destructive" : "bg-success")}
            style={{ transform: `scaleX(${Math.min(length / LABEL_LIMIT, 1)})` }}
          />
        </div>
        <p className={cn("font-mono text-xs tabular-nums", over ? "text-destructive" : "text-text-muted")}>
          {length} / {LABEL_LIMIT} {over ? "· demasiado largo (boton-largo)" : "· cabe"}
        </p>
        <div className="flex flex-wrap gap-2">
          {LABEL_SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setLabel(sample)}
              className="rounded-full border border-border/60 px-3 py-1 text-xs text-text-secondary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-40 items-center justify-center rounded-3xl border border-border/60 bg-muted/60 p-6">
        <div className="flex max-w-full items-center gap-2">
          <Button variant="outline" tabIndex={-1}>
            Cancelar
          </Button>
          <Button tabIndex={-1} className="min-w-0">
            <span className="truncate">{label || "…"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
