import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { createLocaleValue, LanguageSelector, useLocale } from "@/i18n";
import { cn } from "@/lib/utils";

/** Un valor de idioma propio de la demo: traduce con los catálogos reales sin tocar el idioma de quien mira. */
/** Los dos idiomas que hoy trae el sistema. */
type DemoLocale = "es" | "en";
const noop = () => undefined;
const LOCAL = { es: createLocaleValue("es", noop), en: createLocaleValue("en", noop) } as const;

const LOCALE_OPTIONS = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];

/* ── Dos capas ─────────────────────────────────────────────────────────────────────────── */

type Layer = "system" | "app";

/** El contenido de la app: lo traduce cada aplicación, no el sistema. */
const APP_COPY = {
  title: { es: "Cobrar a Andrés Gómez", en: "Charge Andrés Gómez" },
  service: { es: "Corte clásico", en: "Classic cut" },
  extra: { es: "Barba", en: "Beard" },
  method: { es: "Método de pago", en: "Payment method" },
  cash: { es: "Efectivo", en: "Cash" },
} as const;

function Tag({ layer, highlight, children, className }: { layer: Layer; highlight: Layer | null; children: React.ReactNode; className?: string }) {
  const on = highlight === layer;
  const off = highlight !== null && !on;
  return (
    <span
      data-layer={layer}
      className={cn(
        "rounded-md transition-opacity duration-200",
        on && (layer === "system" ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : "ring-2 ring-info ring-offset-2 ring-offset-card"),
        off && "opacity-35",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Una pantalla de cobro con sus dos capas marcadas. Cambia el idioma: las cadenas del sistema se
 * traducen solas; el contenido de la app solo si la app lo traduce.
 */
export function LayersLab() {
  const [locale, setLocale] = React.useState<DemoLocale>("en");
  const [appTranslates, setAppTranslates] = React.useState(false);
  const [highlight, setHighlight] = React.useState<Layer | null>(null);
  const { t, formatNumber } = LOCAL[locale];
  const app = (key: keyof typeof APP_COPY) => (appTranslates ? APP_COPY[key][locale] : APP_COPY[key].es);
  const half = locale !== "es" && !appTranslates;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:items-center">
      <div className="space-y-5">
        <SegmentedControl
          ariaLabel="Idioma de la demo"
          size="sm"
          options={LOCALE_OPTIONS}
          value={locale}
          onChange={(value) => setLocale(value as DemoLocale)}
        />
        <label className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card p-4">
          <span>
            <span className="block text-sm font-semibold text-text-primary">La app traduce lo suyo</span>
            <span className="block text-xs text-text-secondary">Con react-i18next, FormatJS… y el idioma de useLocale().</span>
          </span>
          <Switch checked={appTranslates} onCheckedChange={setAppTranslates} />
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              {
                layer: "system",
                title: "1. Las cadenas del sistema",
                body: "Las de fábrica: «Cancelar», la paginación, el marco. Viven en src/i18n/messages, sin librería externa.",
              },
              { layer: "app", title: "2. El contenido de la app", body: "Tus pantallas, tus datos, tus textos. Los traduces tú; del sistema tomas el idioma." },
            ] as const
          ).map((item) => (
            <button
              key={item.layer}
              type="button"
              onPointerEnter={() => setHighlight(item.layer)}
              onPointerLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(item.layer)}
              onBlur={() => setHighlight(null)}
              className={cn(
                "rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                highlight === item.layer ? "border-primary/60 bg-surface" : "border-border/60",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <span className={cn("size-2.5 rounded-full", item.layer === "system" ? "bg-primary" : "bg-info")} />
                {item.title}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-text-secondary">{item.body}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div inert className="space-y-4 rounded-3xl border border-border/60 bg-card p-card shadow-card">
          <div className="flex items-center justify-between gap-3">
            <Tag layer="app" highlight={highlight} className="font-heading text-lg font-bold text-text-primary">
              {app("title")}
            </Tag>
            <Tag layer="system" highlight={highlight}>
              <Badge variant="neutral">{t("table.selected", { count: 2 })}</Badge>
            </Tag>
          </div>
          <ul className="space-y-1.5 text-sm">
            {[
              { name: app("service"), price: 30000 },
              { name: app("extra"), price: 15000 },
            ].map((line) => (
              <li key={line.price} className="flex items-center justify-between rounded-xl bg-surface-muted px-3 py-2">
                <Tag layer="app" highlight={highlight} className="text-text-primary">
                  {line.name}
                </Tag>
                <span className="font-mono tabular-nums text-text-secondary">${formatNumber(line.price)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between text-sm">
            <Tag layer="app" highlight={highlight} className="text-text-secondary">
              {app("method")}
            </Tag>
            <Tag layer="app" highlight={highlight} className="font-medium text-text-primary">
              {app("cash")}
            </Tag>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Tag layer="system" highlight={highlight}>
              <Button size="sm" variant="outline" tabIndex={-1}>
                {t("common.cancel")}
              </Button>
            </Tag>
            <Tag layer="system" highlight={highlight}>
              <Button size="sm" tabIndex={-1}>
                {t("common.confirm")}
              </Button>
            </Tag>
          </div>
        </div>
        <p className={cn("flex items-center gap-2 text-sm transition-opacity", half ? "text-warning" : "text-success")}>
          <ThemaIcon name={half ? "warning" : "check"} className="size-4" />
          {half
            ? "A medio traducir: el sistema habla inglés y la app sigue en español."
            : locale === "es"
              ? "Todo en español, la lengua fuente."
              : "Entera: un interruptor y no dos."}
        </p>
      </div>
    </div>
  );
}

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

/* ── Formatos ──────────────────────────────────────────────────────────────────────────── */

const SAMPLE_DATE = new Date(2026, 8, 22, 9, 30);

/** `Intl` formatea con la convención de cada idioma; el sistema solo le pasa el idioma activo. */
export function FormatsLab() {
  const { locale } = useLocale();
  const rows = [
    { label: "formatNumber", hint: "Cierre de caja", render: (l: DemoLocale) => LOCAL[l].formatNumber(1284.5) },
    {
      label: "formatNumber · moneda",
      hint: "Corte clásico",
      render: (l: DemoLocale) => LOCAL[l].formatNumber(30000, { style: "currency", currency: "COP", maximumFractionDigits: 0 }),
    },
    { label: "formatDate", hint: "Fecha de la cita", render: (l: DemoLocale) => LOCAL[l].formatDate(SAMPLE_DATE, { dateStyle: "long" }) },
    { label: "formatDate · hora", hint: "Hora de la cita", render: (l: DemoLocale) => LOCAL[l].formatDate(SAMPLE_DATE, { timeStyle: "short" }) },
    { label: "formatRelativeTime", hint: "Última visita", render: (l: DemoLocale) => LOCAL[l].formatRelativeTime(-3, "day") },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-separate border-spacing-y-1.5 text-left">
        <thead>
          <tr className="text-xs text-text-muted">
            <th className="px-3 font-medium">Función</th>
            {(["es", "en"] as const).map((l) => (
              <th key={l} className="px-3 font-medium">
                {LOCAL[l].current.nativeName} · {LOCAL[l].current.intl}
                {l === locale && (
                  <Badge variant="outline" className="ml-2">
                    activo
                  </Badge>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="bg-card">
              <td className="rounded-l-xl border-y border-l border-border/60 px-3 py-2.5">
                <span className="block font-mono text-xs text-text-primary">{row.label}</span>
                <span className="block text-[11px] text-text-muted">{row.hint}</span>
              </td>
              {(["es", "en"] as const).map((l, i) => (
                <td
                  key={l}
                  className={cn(
                    "border-y border-border/60 px-3 py-2.5 font-mono text-sm tabular-nums",
                    l === locale ? "text-text-primary" : "text-text-secondary",
                    i === 1 && "rounded-r-xl border-r",
                  )}
                >
                  {row.render(l)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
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
