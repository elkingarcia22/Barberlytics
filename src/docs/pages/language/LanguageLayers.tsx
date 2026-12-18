import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { LOCAL, LOCALE_OPTIONS, type DemoLocale } from "./languageDemo";

/**
 * Las dos capas del idioma, separadas de verdad: una pantalla de cobro se abre en la lámina del
 * sistema (sus cadenas de fábrica) y la de la app (su contenido). Cambia el idioma y mira cuál
 * cambia sola y cuál solo si la app traduce lo suyo.
 */

type Layer = "app" | "system";

const LAYERS: { id: Layer; name: string; who: string }[] = [
  { id: "app", name: "El contenido de la app", who: "Lo traduce cada app" },
  { id: "system", name: "Las cadenas del sistema", who: "Las trae Vaho: t()" },
];

const APP_COPY = {
  title: { es: "Cobrar a Andrés Gómez", en: "Charge Andrés Gómez" },
  service: { es: "Corte clásico", en: "Classic cut" },
  extra: { es: "Barba", en: "Beard" },
  method: { es: "Método de pago", en: "Payment method" },
  cash: { es: "Efectivo", en: "Cash" },
} as const;

const LAYER_GAP = 90;
const APART = "translateY(70px) scale(0.82) rotateX(52deg) rotateZ(-14deg)";
const ASSEMBLE_MS = 1100;

interface SheetProps {
  owner: Layer;
  locale: DemoLocale;
  appTranslates: boolean;
  apart: boolean;
}

/** La pantalla entera en cada lámina; lo que no es de esa capa queda invisible pero ocupa su sitio. */
function Sheet({ owner, locale, appTranslates, apart }: SheetProps) {
  const { t, formatNumber } = LOCAL[locale];
  const app = (key: keyof typeof APP_COPY) => (appTranslates ? APP_COPY[key][locale] : APP_COPY[key].es);
  const mine = (layer: Layer) => (layer === owner ? "" : "invisible");
  const lifted = owner === "system";
  return (
    <div
      className={cn(
        "relative w-full max-w-sm space-y-4 rounded-3xl border p-card",
        owner === "app" ? "border-border/60 bg-card shadow-drawer" : apart ? "border-dashed border-primary/40 bg-primary/[0.04]" : "border-transparent"
      )}
    >
      <span
        className={cn(
          "absolute -top-3 left-5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-opacity duration-500",
          owner === "system" ? "bg-primary text-primary-foreground" : "bg-info text-info-foreground",
          apart ? "opacity-100" : "opacity-0"
        )}
      >
        {owner === "system" ? "Sistema · t()" : "App"}
      </span>
      <div className="flex items-center justify-between gap-3">
        <span key={`t-${locale}-${appTranslates}`} className={cn("dos-rise font-heading text-lg font-bold text-text-primary", mine("app"))}>
          {app("title")}
        </span>
        <span key={`s-${locale}`} className={cn("dos-rise", mine("system"))}>
          <Badge variant="neutral">{t("table.selected", { count: 2 })}</Badge>
        </span>
      </div>
      <ul className="space-y-1.5 text-sm">
        {[
          { key: "service" as const, price: 30000 },
          { key: "extra" as const, price: 15000 },
        ].map((line) => (
          <li key={line.key} className={cn("flex items-center justify-between rounded-xl px-3 py-2", !lifted && "bg-surface-muted")}>
            <span className={cn("text-text-primary", mine("app"))}>{app(line.key)}</span>
            <span className={cn("font-mono tabular-nums text-text-secondary", mine("system"))}>${formatNumber(line.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between text-sm">
        <span className={cn("text-text-secondary", mine("app"))}>{app("method")}</span>
        <span className={cn("font-medium text-text-primary", mine("app"))}>{app("cash")}</span>
      </div>
      <div className={cn("flex items-center justify-end gap-2", mine("system"))}>
        <Button size="sm" variant="outline" tabIndex={-1}>
          {t("common.cancel")}
        </Button>
        <Button size="sm" tabIndex={-1}>
          {t("common.confirm")}
        </Button>
      </div>
    </div>
  );
}

export function LanguageLayers() {
  const reduced = useReducedMotion();
  const [locale, setLocale] = React.useState<DemoLocale>("en");
  const [appTranslates, setAppTranslates] = React.useState(false);
  const [apart, setApart] = React.useState(!reduced);
  const [lifted, setLifted] = React.useState<Layer | null>(null);
  const half = locale !== "es" && !appTranslates;

  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setApart(false), ASSEMBLE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <div inert className="relative h-[420px] overflow-hidden rounded-3xl border border-border/60 bg-background [perspective:2000px]">
        <div className="absolute inset-0 transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: apart ? APART : "none" }}>
          {LAYERS.map((layer, index) => {
            const z = apart ? index * LAYER_GAP + (lifted === layer.id ? 36 : 0) : 0;
            return (
              <div
                key={layer.id}
                className={cn("absolute inset-0 flex items-center justify-center p-5 transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none", lifted && lifted !== layer.id && "opacity-30")}
                style={{ transform: `translateZ(${z}px)`, transitionDelay: apart ? `${index * 90}ms` : `${(LAYERS.length - index) * 70}ms` }}
              >
                <Sheet owner={layer.id} locale={locale} appTranslates={appTranslates} apart={apart} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <SegmentedControl ariaLabel="Idioma de la muestra" options={LOCALE_OPTIONS} value={locale} onChange={(value) => setLocale(value as DemoLocale)} />
        <ol className="flex flex-col gap-1.5" onPointerLeave={() => setLifted(null)}>
          {[...LAYERS].reverse().map((layer, index) => (
            <li key={layer.id}>
              <button
                type="button"
                onPointerEnter={() => setLifted(layer.id)}
                onFocus={() => setLifted(layer.id)}
                onBlur={() => setLifted(null)}
                onClick={() => setApart(true)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  lifted === layer.id ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text-primary">{layer.name}</span>
                  <span className="block text-xs text-text-muted">{layer.who}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <label className="flex items-center gap-2.5 px-1">
          <Switch checked={appTranslates} onCheckedChange={setAppTranslates} />
          <span className="text-sm font-medium text-text-primary">La app traduce lo suyo</span>
        </label>
        <p key={`${locale}-${appTranslates}`} className={cn("dos-rise flex items-start gap-2 px-1 text-sm", half ? "text-warning" : "text-text-secondary")}>
          <ThemaIcon name={half ? "warning" : "check"} size="sm" tone={half ? "warning" : "positive"} className="mt-0.5 shrink-0" />
          {half ? "A medio traducir: el sistema habla inglés y la app sigue en español." : locale === "es" ? "Todo en español, la lengua fuente." : "Entera: un interruptor y no dos."}
        </p>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setApart((value) => !value)}>
          <ThemaIcon name="layers" size="sm" />
          {apart ? "Armar la pantalla" : "Ver las capas"}
        </Button>
      </div>
    </div>
  );
}
