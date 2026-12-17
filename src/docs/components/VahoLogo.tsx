import * as React from "react";
import { cn } from "@/lib/utils";
import { VAHO_PATH, VAHO_STOPS, VAHO_STROKE, VAHO_VIEWBOX } from "./vahoLogoSvg";

export interface VahoLogoProps {
  /** `mark`: solo la V (isotipo). `wordmark`: la V y «vaho» al lado (logotipo). */
  variant?: "mark" | "wordmark";
  /**
   * `brand`: el degradado de marca del tema. `mono`: la tinta del texto (`currentColor`), para un
   * solo color. `inverse`: en el color de texto del primario, para ir sobre él.
   */
  tone?: "brand" | "mono" | "inverse";
  /** Alto del isotipo en px; la palabra se ajusta a él. */
  height?: number;
  /** Entra una vez al aparecer: la V se descubre del vértice a las volutas. */
  animated?: boolean;
  /** La línea bajo la palabra (p. ej. «Sistema de diseño · v0.1»). Solo en `wordmark`. */
  tagline?: string;
  /** Nombre accesible. Sin él, decorativo. */
  title?: string;
  className?: string;
}

/**
 * Vaho, la marca del sistema de diseño (la de la empresa es Barberlytics). Una V monolínea cuyos
 * brazos acaban en voluta y que se apaga hacia arriba, como el vaho del espejo de la barbería.
 * El color sale del degradado de marca del tema, así que cambia con él.
 */
export function VahoLogo({ variant = "mark", tone = "brand", height = 32, animated = false, tagline, title, className }: VahoLogoProps) {
  const id = `vaho${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ink = tone === "mono" ? "currentColor" : tone === "inverse" ? "hsl(var(--primary-foreground))" : null;
  const a11y = title && variant === "mark" ? { role: "img", "aria-label": title } : { "aria-hidden": true };

  const mark = (
    <svg viewBox={VAHO_VIEWBOX} width={height} height={height} className={cn("shrink-0 overflow-visible", variant === "mark" && className)} {...a11y}>
      <defs>
        <linearGradient id={id} x1="0" y1="54" x2="0" y2="4" gradientUnits="userSpaceOnUse">
          {VAHO_STOPS.map((stop) => (
            <stop key={stop.offset} offset={stop.offset} stopColor={ink ?? stop.color} stopOpacity={ink ? (stop.offset === 1 ? 0.15 : 1) : stop.opacity} />
          ))}
        </linearGradient>
      </defs>
      <path
        d={VAHO_PATH}
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth={VAHO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(animated && "vaho-in-rise")}
      />
    </svg>
  );

  if (variant === "mark") return mark;

  return (
    <span className={cn("inline-flex min-w-0 items-center", className)} style={{ gap: height * 0.22 }} {...(title ? { role: "img", "aria-label": title } : {})}>
      {mark}
      <span className="flex min-w-0 flex-col">
        <span className={cn("font-heading font-semibold lowercase leading-none tracking-tight", tone === "inverse" ? "text-primary-foreground" : "text-text-primary")} style={{ fontSize: height * 0.78 }}>
          vaho
        </span>
        {tagline && <span className="mt-1 truncate text-[11px] leading-tight text-text-muted">{tagline}</span>}
      </span>
    </span>
  );
}
