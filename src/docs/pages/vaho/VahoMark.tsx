import * as React from "react";
import { cn } from "@/lib/utils";
import type { VahoMarkId } from "./vahoMarks";
import { VahoGridMark, type VahoGridId } from "./VahoGridMarks";
import { VahoLayerMark, type VahoLayerId } from "./VahoLayerMarks";
import { VahoNodeMark, type VahoNodeId } from "./VahoNodeMarks";

const NODE_IDS: ReadonlySet<VahoMarkId> = new Set<VahoMarkId>(["nodo-arbol", "nodo-niveles", "nodo-uve", "nodo-rombo", "nodo-anillos", "uve-desvanece", "uve-puntos", "uve-capas", "uve-voluta", "uve-sello"]);

const LAYER_IDS: ReadonlySet<VahoMarkId> = new Set<VahoMarkId>(["tres", "tres-plana", "tres-linea", "pila", "capas-cristal", "suben", "particulas", "ondas"]);

const GRID_IDS: ReadonlySet<VahoMarkId> = new Set<VahoMarkId>(["cristal", "pixeles", "bloques", "trazo", "empanada"]);

/**
 * Las propuestas de icono para Vaho, la marca del sistema de diseño. Todas salen del vaho de la
 * barbería: el espejo que se empaña con la toalla caliente. El color es el del tema (primario y su
 * versión clara), así que la marca se repinta al cambiar de tema como el resto.
 */

interface VahoMarkProps {
  variant: VahoMarkId;
  size?: number;
  /** El vapor respira en bucle. Se apaga con reducir movimiento. */
  animated?: boolean;
  /** Para fondos de color: todo en el blanco del texto inverso. */
  inverse?: boolean;
  className?: string;
  label?: string;
}

function a11yFor(label?: string) {
  return label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
}

/** Un trazo de vapor que sube: una S suave desde `bottom` hasta `top`. */
function curl(x: number, bottom: number, top: number, sway: number): string {
  const third = (bottom - top) / 3;
  return `M${x} ${bottom} C${x - sway} ${bottom - third}, ${x + sway} ${bottom - third * 1.4}, ${x} ${bottom - third * 2} S${x - sway * 0.6} ${top + third * 0.4}, ${x} ${top}`;
}

function Steam({ paths, stroke, width, animated }: { paths: string[]; stroke: string; width: number; animated: boolean }) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round">
      {paths.map((d, index) => (
        <path key={d} d={d} className={cn(animated && "vaho-steam")} style={{ "--i": index } as React.CSSProperties} />
      ))}
    </g>
  );
}

export function VahoMark({ variant, size = 64, animated = false, inverse = false, className, label }: VahoMarkProps) {
  const id = React.useId().replace(/:/g, "");
  if (NODE_IDS.has(variant)) {
    return (
      <span {...a11yFor(label)} className="inline-flex">
        <VahoNodeMark variant={variant as VahoNodeId} size={size} animated={animated} inverse={inverse} className={className} />
      </span>
    );
  }
  if (LAYER_IDS.has(variant)) {
    return (
      <span {...a11yFor(label)} className="inline-flex">
        <VahoLayerMark variant={variant as VahoLayerId} size={size} animated={animated} inverse={inverse} className={className} />
      </span>
    );
  }
  if (GRID_IDS.has(variant)) {
    return (
      <span {...a11yFor(label)} className="inline-flex">
        <VahoGridMark variant={variant as VahoGridId} size={size} animated={animated} className={className} />
      </span>
    );
  }
  const ink = inverse ? "hsl(var(--primary-foreground))" : `url(#${id}-g)`;
  const solid = inverse ? "hsl(var(--primary-foreground))" : "hsl(var(--primary))";
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0 overflow-visible", className)} {...a11y}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="0.4" y2="0">
          <stop offset="0" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="hsl(var(--primary) / 0.45)" />
        </linearGradient>
      </defs>

      {variant === "reticula" && (
        <>
          <rect x="8" y="8" width="22" height="22" rx="6.5" fill={solid} opacity={0.55} />
          <rect x="8" y="34" width="22" height="22" rx="6.5" fill={solid} />
          <rect x="34" y="34" width="22" height="22" rx="6.5" fill={solid} opacity={0.8} />
          <Steam paths={[curl(39.5, 29, 8, 3.2), curl(50, 29, 11, 3.2)]} stroke={ink} width={4} animated={animated} />
        </>
      )}

      {variant === "capas" && (
        <>
          <rect x="8" y="45" width="48" height="11" rx="5.5" fill={solid} />
          <rect x="8" y="30" width="48" height="11" rx="5.5" fill={solid} opacity={0.7} />
          <Steam paths={["M10 20 C17 12, 24 27, 32 19 S47 11, 54 19", "M20 8 C25 4, 29 12, 34 8 S42 4, 45 8"]} stroke={ink} width={5} animated={animated} />
        </>
      )}

      {variant === "puntos" && (
        <g fill={solid}>
          {[
            { y: 53, r: 4.4, o: 1, dx: [0, 0, 0, 0] },
            { y: 41, r: 3.6, o: 0.85, dx: [0.8, -0.6, 0.6, -0.8] },
            { y: 29, r: 2.8, o: 0.65, dx: [-1.6, 1.4, -1.2, 1.6] },
            { y: 17, r: 2, o: 0.45, dx: [2.4, -2, 2.2, -2.4] },
            { y: 7, r: 1.3, o: 0.3, dx: [-1.4, 2.6, -2.4, 1.6] },
          ].map((row, rowIndex) =>
            [12, 25, 38, 51].map((x, col) => (
              <circle
                key={`${rowIndex}-${col}`}
                cx={x + row.dx[col]}
                cy={row.y}
                r={row.r}
                opacity={row.o}
                className={cn(animated && rowIndex > 1 && "vaho-steam")}
                style={{ "--i": col + rowIndex } as React.CSSProperties}
              />
            ))
          )}
        </g>
      )}

      {variant === "llaves" && (
        <>
          <g fill="none" stroke={solid} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 9 C15 9, 15 13, 15 19 L15 25 C15 29, 12 32, 8 32 C12 32, 15 35, 15 39 L15 45 C15 51, 15 55, 21 55" />
            <path d="M43 9 C49 9, 49 13, 49 19 L49 25 C49 29, 52 32, 56 32 C52 32, 49 35, 49 39 L49 45 C49 51, 49 55, 43 55" />
          </g>
          <Steam paths={[curl(27, 46, 20, 3.5), curl(37, 48, 14, 3.5)]} stroke={ink} width={4} animated={animated} />
        </>
      )}

      {variant === "nodos" && (
        <>
          <g fill="none" stroke={solid} strokeWidth="3.5" strokeLinecap="round" opacity={0.7}>
            <path d="M32 50 L17 34 M32 50 L47 34" />
          </g>
          <circle cx="32" cy="52" r="6.5" fill={solid} />
          <circle cx="16" cy="32" r="5" fill={solid} opacity={0.85} />
          <circle cx="48" cy="32" r="5" fill={solid} opacity={0.85} />
          <Steam paths={[curl(16, 24, 5, 3.2), curl(48, 24, 7, 3.2), curl(32, 42, 18, 3)]} stroke={ink} width={3.6} animated={animated} />
        </>
      )}

      {variant === "espejo" && (
        <>
          <rect x="7" y="7" width="50" height="50" rx="17" fill="none" stroke={solid} strokeWidth="4.5" />
          <Steam paths={[curl(23, 46, 22, 4), curl(32, 48, 17, 4.5), curl(41, 46, 24, 4)]} stroke={ink} width={4} animated={animated} />
        </>
      )}

      {variant === "volutas" && <Steam paths={[curl(17, 56, 20, 6), curl(32, 58, 6, 7), curl(47, 56, 16, 6)]} stroke={ink} width={6.5} animated={animated} />}

      {variant === "uve" && (
        <>
          <path d="M15 28 L32 55 L49 28" fill="none" stroke={solid} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <Steam
            paths={["M15 28 C10 22, 19 18, 14 12 C11 8, 15 5, 18 4", "M49 28 C54 22, 45 18, 50 12 C53 8, 49 5, 46 4"]}
            stroke={ink}
            width={5}
            animated={animated}
          />
        </>
      )}

      {variant === "aliento" && (
        <>
          <circle cx="32" cy="32" r="26" fill={ink} opacity={inverse ? 0.9 : 1} />
          <path d="M15 40 C24 29, 39 30, 50 20" fill="none" stroke={inverse ? "hsl(var(--primary))" : "hsl(var(--card))"} strokeWidth="7" strokeLinecap="round" />
          <circle cx="23" cy="49" r="2.4" fill={inverse ? "hsl(var(--primary))" : "hsl(var(--card))"} />
          <circle cx="41" cy="47" r="1.8" fill={inverse ? "hsl(var(--primary))" : "hsl(var(--card))"} />
        </>
      )}
    </svg>
  );
}

/** El logotipo: icono + «vaho» en minúsculas, con la línea del sistema debajo si se pide. */
export function VahoLockup({ variant, size = 40, tagline, animated, className }: { variant: VahoMarkId; size?: number; tagline?: string; animated?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.35em]", className)} style={{ fontSize: size }}>
      <VahoMark variant={variant} size={size * 1.15} animated={animated} />
      <span className="flex flex-col leading-none">
        <span className="font-heading font-semibold lowercase tracking-tight text-text-primary" style={{ fontSize: size }}>
          vaho
        </span>
        {tagline && <span className="mt-[0.3em] text-text-muted" style={{ fontSize: Math.max(11, size * 0.28) }}>{tagline}</span>}
      </span>
    </span>
  );
}
