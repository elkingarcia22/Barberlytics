import * as React from "react";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { LOCAL, type DemoLocale } from "./languageDemo";

const SAMPLE_DATE = new Date(2026, 8, 22, 9, 30);

const FORMATS: { fn: string; what: string; render: (locale: DemoLocale) => string }[] = [
  { fn: "formatNumber", what: "Cierre de caja", render: (l) => LOCAL[l].formatNumber(1284.5) },
  { fn: "formatNumber · moneda", what: "Corte clásico", render: (l) => LOCAL[l].formatNumber(30000, { style: "currency", currency: "COP", maximumFractionDigits: 0 }) },
  { fn: "formatDate", what: "Fecha de la cita", render: (l) => LOCAL[l].formatDate(SAMPLE_DATE, { dateStyle: "long" }) },
  { fn: "formatDate · hora", what: "Hora de la cita", render: (l) => LOCAL[l].formatDate(SAMPLE_DATE, { timeStyle: "short" }) },
  { fn: "formatRelativeTime", what: "Última visita", render: (l) => LOCAL[l].formatRelativeTime(-3, "day") },
];

const LOCALES: DemoLocale[] = ["es", "en"];

/**
 * Los formatos en franjas: cada una dice qué formatea; la abierta muestra el mismo valor en los
 * dos idiomas, con el activo marcado. Intl pone la convención; el sistema solo le pasa el idioma.
 */
export function FormatStrips() {
  const { locale } = useLocale();
  const [open, setOpen] = React.useState(1);

  return (
    <div role="radiogroup" aria-label="Formatos" className="flex h-[560px] flex-col gap-2 lg:h-[300px] lg:flex-row">
      {FORMATS.map((item, index) => {
        const selected = index === open;
        return (
          <button
            key={item.fn}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${item.fn}: ${item.what}`}
            onClick={() => setOpen(index)}
            className={cn(
              "dos-spill relative flex min-h-0 min-w-0 basis-0 overflow-hidden rounded-3xl border p-5 text-left transition-[flex-grow,border-color,background-color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
              selected ? "grow-[4] border-primary/60 bg-primary/10" : "grow border-border/60 bg-surface hover:grow-[1.2] hover:border-border-strong"
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            {selected ? (
              <span className="dos-rise flex size-full flex-col justify-between gap-3">
                <span>
                  <code className="block font-mono text-xs font-semibold text-primary">{item.fn}</code>
                  <span className="block text-sm text-text-secondary">{item.what}</span>
                </span>
                <span className="grid gap-3">
                  {LOCALES.map((l) => (
                    <span key={l} className="min-w-0">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                        {LOCAL[l].current.nativeName} · {LOCAL[l].current.intl}
                        {l === locale && <span className="rounded-full bg-primary px-1.5 py-px text-[10px] font-semibold text-primary-foreground">activo</span>}
                      </span>
                      <span className={cn("mt-0.5 block break-words font-heading text-2xl font-bold leading-tight tabular-nums", l === locale ? "text-text-primary" : "text-text-secondary")}>{item.render(l)}</span>
                    </span>
                  ))}
                </span>
              </span>
            ) : (
              <span className="flex size-full items-center justify-between gap-3 lg:flex-col lg:items-start">
                <span className="text-sm font-semibold text-text-primary lg:[writing-mode:vertical-rl] lg:rotate-180">{item.what}</span>
                <span className="truncate font-mono text-xs tabular-nums text-text-muted lg:hidden">{item.render(locale === "en" ? "en" : "es")}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
