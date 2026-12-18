import * as React from "react";

import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { cn } from "@/lib/utils";

/** Longitud del texto en unidades del viewBox: la circunferencia del carril (2π · 62). */
const TRACK_LENGTH = 2 * Math.PI * 62;
const DEFAULT_TEXT = "Barberlytics · Barbería · Barberlytics · Barbería ·";
const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";

export interface RotatingSealProps {
  /** El texto del anillo. Termina en «·» para que la vuelta no tenga costura. */
  text?: string;
  /** Lo que va en el centro; por defecto, la flecha del logo. */
  children?: React.ReactNode;
  /** Lado del sello en px. */
  size?: number;
  className?: string;
}

/**
 * El sello: el texto gira despacio por fuera (28 s por vuelta), una corona de marcas gira al revés
 * (44 s) y la pieza del centro late. Es el detalle que abre una portada o marca una invitación.
 * Decorativo: el texto tiene que estar también como contenido real.
 */
export function RotatingSeal({ text = DEFAULT_TEXT, children, size = 128, className }: RotatingSealProps) {
  const trackId = `seal-track-${React.useId().replace(/:/g, "")}`;
  return (
    <div aria-hidden data-slot="rotating-seal" className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" className="seal-spin absolute inset-0 size-full">
        <defs>
          <path id={trackId} d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
        </defs>
        <circle cx="80" cy="80" r="78" fill="none" stroke={VIA} strokeOpacity="0.35" strokeWidth="1" />
        <text fill={VIA} className="font-body text-[10px] font-semibold uppercase" textLength={TRACK_LENGTH} lengthAdjust="spacing">
          <textPath href={`#${trackId}`}>{text}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 160 160" className="seal-crown absolute inset-0 size-full">
        <circle cx="80" cy="80" r="50" fill="none" stroke={FROM} strokeOpacity="0.7" strokeWidth="5" strokeDasharray="1 5.54" />
        <circle cx="80" cy="80" r="44" fill="none" stroke={VIA} strokeOpacity="0.4" strokeWidth="1" />
      </svg>
      <span className="absolute inset-[27%] flex items-center justify-center rounded-full border border-primary/40 bg-background text-text-primary">
        <span className="seal-beat flex">{children ?? <BarberlyticsLogo variant="mark" height={Math.round(size * 0.2)} title="" />}</span>
      </span>
    </div>
  );
}
