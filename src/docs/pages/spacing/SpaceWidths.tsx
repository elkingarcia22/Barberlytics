import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { useCssVars } from "../../hooks/useCssVar";
import { GlowCard } from "../dos/DosBits";
import { WIDTHS } from "./spaceData";

/** El monitor de referencia: 1920 px de ventana. Los anchos se pintan a escala sobre él. */
const SCREEN = 1920;
/** La barra lateral ocupa el 9 % de la ventana dibujada; la página se mide en lo que queda. */
const SIDEBAR_SHARE = 0.09;
const CONTENT = SCREEN * (1 - SIDEBAR_SHARE);
const TOKENS = WIDTHS.map((item) => item.token).filter(Boolean);

/* ── Anchos de contenido ───────────────────────────────────────────────────────────────── */

/** Un monitor a escala con la página dentro: elige un ancho y mira cuánto ocupa. */
export function WidthStage() {
  const [id, setId] = React.useState<(typeof WIDTHS)[number]["id"]>("normal");
  const values = useCssVars(TOKENS);
  const reduced = useReducedMotion();
  const item = WIDTHS.find((entry) => entry.id === id) ?? WIDTHS[1];
  const px = item.token ? parseFloat(values[item.token]) || item.px : SCREEN;
  const ratio = Math.min(1, px / CONTENT);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {WIDTHS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setId(entry.id)}
            aria-pressed={entry.id === id}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              entry.id === id ? "border-primary/60 bg-primary/10 text-primary" : "border-border/70 text-text-secondary hover:bg-muted"
            )}
          >
            {entry.name}
            <span className="ml-1.5 font-mono text-[11px] text-text-muted">{entry.token ? values[entry.token] || `${entry.px}px` : "100%"}</span>
          </button>
        ))}
      </div>

      <GlowCard className="p-4 sm:p-6">
        {/* La ventana de 1920 px a escala; la página es una franja centrada que crece con transform. */}
        <div className="relative aspect-[16/7] overflow-hidden rounded-2xl bg-background">
          <div className="absolute inset-y-0 left-0 w-[9%] border-r border-border/60 bg-surface-muted" aria-hidden />
          <div className="absolute inset-y-0 left-[9%] right-0 flex justify-center">
            <div
              className={cn("h-full w-full origin-center bg-primary/10", !reduced && "transition-transform duration-500 ease-out-expo")}
              style={{ transform: `scaleX(${ratio})` }}
              aria-hidden
            />
          </div>
          <div className="absolute inset-y-0 left-[9%] right-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
            <span className="font-heading text-2xl font-bold tabular-nums text-text-primary">{item.token ? `${px} px` : "Toda la ventana"}</span>
            <span className="text-sm text-text-secondary">{item.use}</span>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-text-muted">
          <ThemaIcon name="info" className="size-3.5" />
          Ventana de {SCREEN} px con la barra lateral a la izquierda. La franja es la página.
        </p>
      </GlowCard>

      <p className="text-sm text-text-secondary">
        El ancho lo pone el marco (<code className="font-mono text-xs text-primary">AdminShell contentWidth</code>), no cada pantalla: <code className="font-mono text-xs">npm run check</code> marca cualquier{" "}
        <code className="font-mono text-xs">max-w-</code> de página en src/features y src/app.
      </p>
    </div>
  );
}

/* ── Ritmo dentro de un bloque ─────────────────────────────────────────────────────────── */

/** Una cota horizontal o vertical pintada entre dos piezas. */
function Gap({ px, vertical }: { px: number; vertical?: boolean }) {
  return (
    <span aria-hidden className={cn("relative shrink-0 bg-primary/20", vertical ? "w-full" : "self-stretch")} style={vertical ? { height: px } : { width: px }}>
      <span className={cn("absolute whitespace-nowrap font-mono text-[9px] font-semibold text-primary", vertical ? "-right-1 top-1/2 translate-x-full -translate-y-1/2 pl-1" : "-top-4 left-1/2 -translate-x-1/2")}>{px}</span>
    </span>
  );
}

const RHYTHM = [
  {
    px: 4,
    cls: "gap-1",
    what: "Un título y su bajada",
    where: "Cabecera de página, tarjetas, filas de lista, menús y campos.",
    demo: (
      <div className="flex flex-col pr-6">
        <span className="text-sm font-semibold text-text-primary">Corte clásico</span>
        <Gap px={4} vertical />
        <span className="text-xs text-text-muted">45 min · $30.000</span>
      </div>
    ),
  },
  {
    px: 8,
    cls: "gap-2 · gap-inline",
    what: "Un icono (hasta 20 px) y su texto",
    where: "Filas de menú, casillas y dos acciones vecinas.",
    demo: (
      <div className="flex items-center pt-4">
        <ThemaIcon name="check" className="size-5 text-success" />
        <Gap px={8} />
        <span className="text-sm text-text-primary">Recordatorio enviado</span>
      </div>
    ),
  },
  {
    px: 12,
    cls: "gap-3 · space-y-stack",
    what: "Un avatar o una baldosa (24 px o más) y su texto",
    where: "Barra lateral, tarjeta de barbería, menú de perfil, filas con foto.",
    demo: (
      <div className="flex items-center pt-4">
        <Avatar className="size-9">
          <AvatarFallback>DO</AvatarFallback>
        </Avatar>
        <Gap px={12} />
        <span>
          <span className="block text-sm font-medium text-text-primary">Daniela Osorio</span>
          <span className="block text-xs text-text-muted">Barbera · 6 citas</span>
        </span>
      </div>
    ),
  },
];

/** Las tres separaciones que más se repiten, con la cota pintada. */
export function RhythmBoard() {
  return (
    <ul className="grid gap-x-8 gap-y-10 md:grid-cols-3">
      {RHYTHM.map((item) => (
        <li key={item.cls} className="min-w-0">
          <div className="flex min-h-[96px] items-center">{item.demo}</div>
          <p className="mt-4 text-sm font-semibold text-text-primary">
            {item.px} px · {item.what}
          </p>
          <code className="mt-0.5 block font-mono text-[11px] text-primary">{item.cls}</code>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">{item.where}</p>
        </li>
      ))}
    </ul>
  );
}
