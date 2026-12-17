import * as React from "react";
import { cn } from "@/lib/utils";
import type { VahoMarkId } from "./vahoMarks";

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
