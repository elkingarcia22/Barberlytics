import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { LOCAL } from "./languageDemo";

const KEYS = ["common.cancel", "common.confirm", "common.save", "common.delete", "common.search", "common.retry", "common.seeAll", "common.loading", "common.required"] as const;

/** Algunas claves del catálogo del sistema con su texto en cada idioma; la columna activa resalta. */
export function MessageTable() {
  const { locale } = useLocale();
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface">
      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-4 border-b border-border/60 px-5 py-2.5 text-[11px] font-medium text-text-muted">
        <span>Clave</span>
        <span className={cn(locale === "es" && "text-primary")}>Español</span>
        <span className={cn(locale === "en" && "text-primary")}>English</span>
      </div>
      <ul className="divide-y divide-border/50">
        {KEYS.map((key) => (
          <li key={key} className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4 px-5 py-2.5">
            <code className="truncate font-mono text-xs font-semibold text-text-primary">{key}</code>
            <span className={cn("truncate text-sm", locale === "es" ? "text-text-primary" : "text-text-muted")}>{LOCAL.es.t(key)}</span>
            <span className={cn("truncate text-sm", locale === "en" ? "text-text-primary" : "text-text-muted")}>{LOCAL.en.t(key)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
