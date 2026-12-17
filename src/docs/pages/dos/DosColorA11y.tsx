import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { A11yChecklist, ContrastScale, LevelChip, MeasuredPair, RatioNumber, type A11yCheck } from "./contrastKit";
import { measure, type Measure, useRemeasure } from "./contrastMeasure";
import { SURFACES, TEXTS } from "./colorTokens";

/**
 * La accesibilidad de la ficha Color: la matriz de cada tinta sobre cada fondo, medida en vivo y
 * con su detalle al elegir una celda; cómo se ve la agenda con otra visión del color; y la lista de
 * antes de entregar.
 */

/* ── Matriz de contraste ──────────────────────────────────────────────────────────────── */

const cellKey = (text: number, bg: number) => `${text}-${bg}`;

export function ContrastMatrix() {
  const cells = React.useRef<Record<string, HTMLElement | null>>({});
  const [measures, setMeasures] = React.useState<Record<string, Measure>>({});
  const [selected, setSelected] = React.useState({ text: 2, bg: 0 });
  const [hover, setHover] = React.useState<{ text: number; bg: number } | null>(null);

  useRemeasure(() => {
    const next: Record<string, Measure> = {};
    for (const [key, node] of Object.entries(cells.current)) if (node) next[key] = measure(node);
    setMeasures(next);
  });

  const total = TEXTS.length * SURFACES.length;
  const passing = Object.values(measures).filter((item) => item.ratio >= 4.5).length;
  const result = measures[cellKey(selected.text, selected.bg)];
  const text = TEXTS[selected.text];
  const bg = SURFACES[selected.bg];
  const lit = (t: number, b: number) => !hover || hover.text === t || hover.bg === b;

  return (
    <GlowCard className="grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3 border-b border-border/60 p-4 xl:border-b-0 xl:border-r">
        <p className="px-1 text-xs font-medium text-text-muted">
          {passing} de {total} combinaciones pasan AA · toca una celda
        </p>
        <div className="-m-1.5 overflow-x-auto overflow-y-hidden p-1.5" onPointerLeave={() => setHover(null)}>
          <div role="grid" aria-label="Contraste de cada texto sobre cada fondo" className="grid min-w-[520px] grid-cols-[7rem_repeat(4,minmax(0,1fr))] gap-1.5">
            <span />
            {SURFACES.map((item, b) => (
              <span key={item.cls} className={cn("px-2 pb-1 text-[11px] font-semibold transition-colors", hover?.bg === b ? "text-text-primary" : "text-text-muted")}>
                {item.name}
              </span>
            ))}
            {TEXTS.map((ink, t) => (
              <React.Fragment key={ink.cls}>
                <span className={cn("flex items-center px-1 text-xs font-semibold transition-colors", hover?.text === t ? "text-text-primary" : "text-text-secondary")}>{ink.name}</span>
                {SURFACES.map((surface, b) => {
                  const key = cellKey(t, b);
                  const ratio = measures[key]?.ratio ?? 0;
                  const active = selected.text === t && selected.bg === b;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="gridcell"
                      aria-selected={active}
                      aria-label={`${ink.name} sobre ${surface.name}: ${ratio.toFixed(1)} a 1`}
                      onClick={() => setSelected({ text: t, bg: b })}
                      onPointerEnter={() => setHover({ text: t, bg: b })}
                      onFocus={() => setHover({ text: t, bg: b })}
                      className={cn(
                        "flex flex-col gap-1.5 rounded-xl border border-border/60 p-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        surface.cls,
                        active ? "scale-[1.04] ring-2 ring-primary" : "hover:-translate-y-0.5",
                        !lit(t, b) && "opacity-35"
                      )}
                    >
                      <span
                        ref={(node) => {
                          cells.current[key] = node;
                        }}
                        className={cn("font-heading text-xl font-bold tabular-nums leading-none", ink.cls)}
                      >
                        {ratio ? ratio.toFixed(1) : "…"}
                      </span>
                      <LevelChip ratio={ratio} className="self-start" />
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6">
        <div className={cn("rounded-2xl border border-border/60 p-5 transition-colors duration-500", bg.cls)}>
          <p key={`${selected.text}-${selected.bg}`} className={cn("dos-rise font-heading text-2xl font-bold leading-tight tracking-tight", text.cls)}>
            {text.sample}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-primary">
            {text.name} <span className="font-normal text-text-muted">sobre {bg.name.toLowerCase()}</span>
          </p>
          <LevelChip ratio={result?.ratio ?? 0} />
        </div>
        <RatioNumber ratio={result?.ratio ?? 0} />
        <ContrastScale ratio={result?.ratio ?? 0} />
        <MeasuredPair measure={result} />
      </div>
    </GlowCard>
  );
}

/* ── No solo color ─────────────────────────────────────────────────────────────────────── */

/*
 * Matrices de simulación de visión del color (Machado, Oliveira y Fernandes, 2009, severidad
 * total), aplicadas con un filtro SVG. Son una aproximación: sirven para ver si algo se distingue.
 */
const VISIONS = [
  { id: "normal", name: "Normal", matrix: null },
  { id: "protan", name: "Protanopia", matrix: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0" },
  { id: "deutan", name: "Deuteranopia", matrix: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0" },
  { id: "tritan", name: "Tritanopia", matrix: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0" },
  { id: "gray", name: "Escala de grises", matrix: "0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" },
] as const;

type VisionId = (typeof VISIONS)[number]["id"];

const AGENDA: readonly { time: string; who: string; label: string; icon: IconName; tint: string; fg: string; dot: string }[] = [
  { time: "10:00", who: "Santiago Pérez", label: "Confirmada", icon: "success", tint: "bg-success/10", fg: "text-success", dot: "bg-success" },
  { time: "10:30", who: "Juan Pablo Ríos", label: "No asistió", icon: "error", tint: "bg-destructive/10", fg: "text-destructive-text", dot: "bg-destructive" },
  { time: "11:15", who: "Andrés Molina", label: "Llega tarde", icon: "warning", tint: "bg-warning/10", fg: "text-warning", dot: "bg-warning" },
  { time: "12:00", who: "Felipe Rojas", label: "Primera visita", icon: "info", tint: "bg-info/10", fg: "text-info", dot: "bg-info" },
];

export function ColorVision() {
  const filterBase = React.useId().replace(/:/g, "");
  const [vision, setVision] = React.useState<VisionId>("deutan");
  const [onlyColor, setOnlyColor] = React.useState(true);
  const filter = vision === "normal" ? undefined : `url(#${filterBase}-${vision})`;

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <svg aria-hidden className="absolute size-0">
        {VISIONS.filter((item) => item.matrix).map((item) => (
          <filter key={item.id} id={`${filterBase}-${item.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={item.matrix ?? ""} />
          </filter>
        ))}
      </svg>
      <div className="flex flex-col gap-5 border-b border-border/60 p-6 lg:border-b-0 lg:border-r">
        <div>
          <p className="text-sm font-semibold text-text-primary">¿Se entiende sin el color?</p>
          <p className="mt-1 text-sm text-text-secondary">Una de cada doce personas no distingue bien el rojo del verde. Mira la agenda como la ven ellas.</p>
        </div>
        <div role="radiogroup" aria-label="Visión del color" className="flex flex-wrap gap-1.5">
          {VISIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={item.id === vision}
              onClick={() => setVision(item.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                item.id === vision ? "border-primary/60 bg-primary/10 text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Cómo se marca el estado" className="relative grid grid-cols-2 rounded-xl border border-border/60 p-1">
          <span
            aria-hidden
            className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-card shadow-card transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
            style={{ transform: onlyColor ? "none" : "translateX(100%)" }}
          />
          {[
            { value: true, label: "Solo color" },
            { value: false, label: "Color + icono + texto" },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              role="radio"
              aria-checked={onlyColor === item.value}
              onClick={() => setOnlyColor(item.value)}
              className={cn("relative rounded-lg px-3 py-2 text-xs font-semibold transition-colors", onlyColor === item.value ? "text-text-primary" : "text-text-muted")}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p key={`${onlyColor}`} className={cn("dos-rise mt-auto flex items-start gap-2 rounded-2xl p-3 text-sm", onlyColor ? "bg-warning/10 text-warning" : "bg-success/10 text-success")}>
          <ThemaIcon name={onlyColor ? "warning" : "success"} className="mt-0.5 size-4 shrink-0" />
          {onlyColor ? "Con solo un punto de color, «Confirmada» y «No asistió» se vuelven el mismo punto." : "El icono y la palabra cargan el significado: el color solo lo refuerza."}
        </p>
      </div>

      <div className="flex flex-col justify-center gap-2.5 bg-muted/40 p-6 transition-[filter] duration-500" style={{ filter }}>
        {AGENDA.map((item, index) => (
          <div key={item.time} className="dos-rise flex items-center gap-3 rounded-2xl border border-border/60 bg-surface p-3.5 shadow-card" style={{ "--i": index } as React.CSSProperties}>
            <span className={cn("h-10 w-1 rounded-full", item.dot)} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">
                {item.time} · {item.who}
              </p>
              <p className="text-xs text-text-muted">Corte + barba · con Mateo</p>
            </div>
            {onlyColor ? (
              <span aria-label={item.label} className={cn("size-3 shrink-0 rounded-full", item.dot)} />
            ) : (
              <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", item.tint, item.fg)}>
                <ThemaIcon name={item.icon} className="size-3.5" />
                {item.label}
              </span>
            )}
          </div>
        ))}
      </div>
    </GlowCard>
  );
}

/* ── Antes de entregar ─────────────────────────────────────────────────────────────────── */

const CHECKS: readonly A11yCheck[] = [
  { id: "tokens", title: "Solo tokens del tema", detail: "Nada de hex ni de la paleta cruda de Tailwind.", code: "bg-primary · text-text-secondary" },
  { id: "meaning", title: "El color no va solo", detail: "Todo estado lleva icono o palabra además del color.", code: "<ThemaIcon name=…> + texto" },
  { id: "text", title: "Texto a 4,5:1 o más", detail: "Mídelo arriba sobre el fondo donde va.", code: "AA · texto normal" },
  { id: "ui", title: "Bordes e iconos a 3:1", detail: "Lo que hay que ver para usarlo, también.", code: "AA · componentes" },
  { id: "modes", title: "Probado en claro y oscuro", detail: "El oscuro no es el claro al revés.", code: "<html class=\"dark\">" },
  { id: "themes", title: "Probado con otro tema", detail: "Cambia el preset y revisa que siga leyéndose.", code: "setPreset(…)" },
];

export function ColorChecklist() {
  return <A11yChecklist checks={CHECKS} readyNote="Los colores se leen, avisan con algo más que color y aguantan cualquier tema." />;
}
