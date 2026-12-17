import * as React from "react";
import { ThemaIcon } from "@/icons";
import { MetricCard, MetricDial, MetricRing, useChartPalette } from "@/components/charts";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";

/**
 * Visión del color: un lente que pasa sobre tres métricas del día y deja ver, dentro del círculo,
 * cómo las ve quien no distingue el rojo del verde. Se mueve solo; con el ratón (o el dedo) lo
 * llevas tú. Lo que se lee igual dentro y fuera es lo que no depende del color: la flecha y el signo.
 */

/* Matrices de simulación (Machado, Oliveira y Fernandes, 2009, severidad total), con un filtro SVG. */
const VISIONS = [
  { id: "deutan", name: "Deuteranopia", matrix: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0" },
  { id: "protan", name: "Protanopia", matrix: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0" },
  { id: "tritan", name: "Tritanopia", matrix: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0" },
  { id: "gray", name: "Sin color", matrix: "0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" },
] as const;
type VisionId = (typeof VISIONS)[number]["id"];

const LENS = 230;

/** Tres métricas del día con las piezas del sistema: el tono decide el acento, el chip, la píldora y el gráfico. */
function MetricCards() {
  const palette = useChartPalette();
  return (
    <div className="mx-auto grid max-w-md grid-cols-1 gap-3 xl:max-w-none xl:grid-cols-3">
      <MetricCard
        label="Ingresos"
        value="$1,2 M"
        delta={12}
        deltaLabel="+12 %"
        caption="72 % de la meta del mes"
        tone="positive"
        icon="wallet"
        chart={<MetricRing value={72} color={palette.positive} ariaLabel="72 % de la meta" label="72 %" />}
      />
      <MetricCard
        label="Cancelaciones"
        value="7"
        delta={3}
        deltaLabel="+3"
        deltaTone="negative"
        caption="18 % de las citas de hoy"
        tone="negative"
        icon="close"
        chart={<MetricRing value={18} color={palette.negative} ariaLabel="18 % de las citas" label="18 %" />}
      />
      <MetricCard
        label="Ocupación"
        value="82 %"
        delta={-4}
        deltaLabel="−4 pp"
        caption="De las sillas, esta semana"
        tone="warning"
        icon="calendar"
        chart={<MetricDial value={82} ariaLabel="82 % de ocupación" />}
      />
    </div>
  );
}

/** Mueve el lente: solo, en una curva suave, hasta que el puntero lo toma. */
function useLens(stage: React.RefObject<HTMLDivElement | null>) {
  const held = React.useRef(false);
  React.useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const place = (x: number, y: number) => {
      node.style.setProperty("--lx", `${x}px`);
      node.style.setProperty("--ly", `${y}px`);
    };
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!held.current) {
        const { width, height } = node.getBoundingClientRect();
        const t = reduce ? 0 : (now - start) / 1000;
        place(width * (0.5 + 0.36 * Math.sin(t * 0.55)), height * (0.5 + 0.28 * Math.sin(t * 1.1 + 0.6)));
      }
      if (!reduce) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    held.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--lx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--ly", `${event.clientY - rect.top}px`);
  };
  const onPointerLeave = () => {
    held.current = false;
  };
  return { onPointerMove, onPointerLeave };
}

interface VisionLensProps {
  /** Lo que se mira con el lente. Sin esto, las tres métricas del día. */
  render?: () => React.ReactNode;
  /** La frase de abajo: qué se lee igual dentro y fuera del lente. */
  note?: string;
  /** El diámetro del lente, en píxeles. */
  size?: number;
}

export function VisionLens({ render = () => <MetricCards />, note = "La flecha y el signo dicen lo mismo dentro y fuera del lente.", size = LENS }: VisionLensProps = {}) {
  const filterBase = React.useId().replace(/:/g, "");
  const stage = React.useRef<HTMLDivElement>(null);
  const [vision, setVision] = React.useState<VisionId>("deutan");
  const handlers = useLens(stage);
  const current = VISIONS.find((item) => item.id === vision) ?? VISIONS[0];

  return (
    <GlowCard className="flex flex-col gap-6 p-5 sm:p-8">
      <svg aria-hidden className="absolute size-0">
        {VISIONS.map((item) => (
          <filter key={item.id} id={`${filterBase}-${item.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={item.matrix} />
          </filter>
        ))}
      </svg>

      <div role="radiogroup" aria-label="Visión del color" className="flex flex-wrap justify-center gap-1.5">
        {VISIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === vision}
            onClick={() => setVision(item.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === vision ? "border-primary bg-primary text-primary-foreground" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div ref={stage} className="relative cursor-none touch-none select-none py-6" style={{ "--lx": "50%", "--ly": "50%" } as React.CSSProperties} {...handlers}>
        {render()}
        {/* Lo mismo, visto por el lente. */}
        <div
          aria-hidden
          inert
          className="pointer-events-none absolute inset-0 py-6"
          style={{ filter: `url(#${filterBase}-${vision})`, clipPath: `circle(${size / 2}px at var(--lx) var(--ly))` }}
        >
          {render()}
        </div>
        <div aria-hidden className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(calc(var(--lx) - ${size / 2}px), calc(var(--ly) - ${size / 2}px))` }}>
          <span className="block rounded-full shadow-[0_0_0_3px_hsl(var(--primary)),0_0_0_9px_hsl(var(--primary)/0.15),0_18px_40px_-12px_rgba(0,0,0,0.5)]" style={{ width: size, height: size }} />
          <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-card">
            {current.name}
          </span>
        </div>
      </div>

      <p className="flex items-center justify-center gap-2 text-center text-sm text-text-secondary">
        <ThemaIcon name="trendUp" className="size-4 text-text-primary" />
        {note}
      </p>
    </GlowCard>
  );
}
