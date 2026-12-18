import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { BarberGlyph } from "@/components/atmosphere";

/**
 * Las piezas del oficio redibujadas para la página de marca: el poste en vidrio con los colores del
 * tema, el sello con la flecha en el centro y los dos glifos, cada uno con su gesto.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const LOOP = { repeat: Infinity, ease: "linear" } as const;

/* ── Poste ─────────────────────────────────────────────────────────────────────────────── */

const STRIPE_PERIOD = 40;
const STRIPES = Array.from({ length: 7 }, (_, index) => 30 + index * STRIPE_PERIOD);
const stripe = (y: number) => `20,${y + 16} 44,${y} 44,${y + 10} 20,${y + 26}`;

/** El poste: un tubo de vidrio con las franjas subiendo, entre dos remates con el gradiente de marca. */
export function BrandPole() {
  const id = React.useId().replace(/:/g, "");
  const still = useReducedMotion() ?? false;
  return (
    <svg aria-hidden viewBox="0 0 64 200" className="h-44 w-auto overflow-visible">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: TO }} />
          <stop offset="45%" style={{ stopColor: FROM }} />
          <stop offset="100%" style={{ stopColor: TO }} />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: "hsl(var(--background))", stopOpacity: 0.55 }} />
          <stop offset="30%" style={{ stopColor: "hsl(var(--background))", stopOpacity: 0 }} />
          <stop offset="70%" style={{ stopColor: "hsl(var(--background))", stopOpacity: 0 }} />
          <stop offset="100%" style={{ stopColor: "hsl(var(--background))", stopOpacity: 0.65 }} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect x="20" y="42" width="24" height="116" rx="5" />
        </clipPath>
        <filter id={`${id}b`} x="-100%" y="-300%" width="300%" height="700%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <ellipse cx="32" cy="190" rx="22" ry="5" fill={VIA} opacity="0.45" filter={`url(#${id}b)`} />
      {/* Remate de arriba. */}
      <circle cx="32" cy="14" r="9" fill={`url(#${id}m)`} />
      <rect x="27" y="22" width="10" height="8" fill={`url(#${id}m)`} />
      <rect x="14" y="29" width="36" height="12" rx="6" fill={`url(#${id}m)`} />
      {/* El tubo. */}
      <rect x="20" y="42" width="24" height="116" rx="5" fill="hsl(var(--foreground))" />
      <g clipPath={`url(#${id}c)`}>
        <motion.g animate={still ? undefined : { y: [0, -STRIPE_PERIOD] }} transition={{ ...LOOP, duration: 1.6 }}>
          {STRIPES.map((y) => (
            <React.Fragment key={y}>
              <polygon points={stripe(y)} fill={VIA} />
              <polygon points={stripe(y + STRIPE_PERIOD / 2)} fill="hsl(var(--background))" />
            </React.Fragment>
          ))}
        </motion.g>
        <rect x="20" y="42" width="24" height="116" fill={`url(#${id}g)`} />
        <rect x="24.5" y="48" width="2" height="104" rx="1" fill="hsl(var(--foreground))" opacity="0.55" />
      </g>
      {/* Remate de abajo y pie. */}
      <rect x="14" y="159" width="36" height="12" rx="6" fill={`url(#${id}m)`} />
      <rect x="25" y="171" width="14" height="7" fill={`url(#${id}m)`} />
      <rect x="10" y="178" width="44" height="9" rx="4.5" fill={`url(#${id}m)`} />
    </svg>
  );
}

/* ── Sello ─────────────────────────────────────────────────────────────────────────────── */

const SEAL_TEXT = "BARBERLYTICS · BARBERÍA · BARBERLYTICS · BARBERÍA · ";
const SEAL_TRACK = 2 * Math.PI * 62;

/** El sello: el nombre gira por fuera, una corona de marcas gira al revés y la flecha late en el centro. */
export function BrandSeal({ size = 168 }: { size?: number }) {
  const id = React.useId().replace(/:/g, "");
  const still = useReducedMotion() ?? false;
  return (
    <div aria-hidden className="relative" style={{ width: size, height: size }}>
      <motion.svg viewBox="0 0 160 160" className="absolute inset-0 size-full" animate={still ? undefined : { rotate: 360 }} transition={{ ...LOOP, duration: 28 }}>
        <defs>
          <path id={`${id}t`} d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
        </defs>
        <circle cx="80" cy="80" r="78" fill="none" stroke={VIA} strokeOpacity="0.35" strokeWidth="1" />
        <text fill={VIA} className="font-body text-[10px] font-semibold" textLength={SEAL_TRACK} lengthAdjust="spacing">
          <textPath href={`#${id}t`}>{SEAL_TEXT}</textPath>
        </text>
      </motion.svg>
      <motion.svg viewBox="0 0 160 160" className="absolute inset-0 size-full" animate={still ? undefined : { rotate: -360 }} transition={{ ...LOOP, duration: 44 }}>
        <circle cx="80" cy="80" r="50" fill="none" stroke={FROM} strokeOpacity="0.7" strokeWidth="5" strokeDasharray="1 5.54" />
        <circle cx="80" cy="80" r="44" fill="none" stroke={VIA} strokeOpacity="0.4" strokeWidth="1" />
      </motion.svg>
      <span className="absolute inset-[27%] flex items-center justify-center rounded-full border border-primary/40 bg-background text-text-primary">
        <motion.span className="flex" animate={still ? undefined : { scale: [1, 1.14, 0.98, 1.07, 1] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 1.1, ease: "easeInOut" }}>
          <BarberlyticsLogo variant="mark" height={Math.round(size * 0.2)} title="" />
        </motion.span>
      </span>
    </div>
  );
}

/* ── Glifos ────────────────────────────────────────────────────────────────────────────── */

const STRANDS = [0, 1, 2, 3, 4];

/** El peine peina: va y viene sobre unos mechones que se ordenan a su paso. */
export function BrandComb() {
  const still = useReducedMotion() ?? false;
  return (
    <div aria-hidden className="relative flex h-28 w-44 items-start justify-center text-text-primary">
      <motion.div animate={still ? undefined : { x: [-22, 22, -22], rotate: [-7, 3, -7] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}>
        <BarberGlyph kind="comb" className="w-32" />
      </motion.div>
      <div className="absolute inset-x-4 bottom-0 flex justify-between">
        {STRANDS.map((index) => (
          <motion.span
            key={index}
            className="h-10 w-0.5 origin-top rounded-full bg-primary/60"
            animate={still ? undefined : { rotate: [14, -10, 14] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: index * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

/** La navaja hace la pasada: baja en arco y vuelve, con un destello en la hoja. */
export function BrandRazor() {
  const still = useReducedMotion() ?? false;
  return (
    <div aria-hidden className="relative flex h-28 w-44 items-center justify-center text-text-primary">
      <motion.div className="relative" animate={still ? undefined : { rotate: [-12, 8, -12], y: [-6, 8, -6] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
        <BarberGlyph kind="razor" className="w-40" />
        <motion.span
          className="absolute left-[30%] top-[38%] size-2 rounded-full bg-primary shadow-glow-brand"
          animate={still ? undefined : { x: [0, 60, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}
