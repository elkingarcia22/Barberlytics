import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Más piezas del oficio, dibujadas para la página de marca: tijeras, brocha, silla, atomizador,
 * secador, espejo, toalla caliente y loción. Línea en `currentColor`, cuerpo en el gradiente de
 * marca y un solo gesto cada una.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SOFT = "hsl(var(--foreground) / 0.12)";
const forever = (duration: number, extra: object = {}) => ({ duration, repeat: Infinity, ease: "easeInOut" as const, ...extra });

function useBrandFill() {
  const id = React.useId().replace(/:/g, "");
  const defs = (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" style={{ stopColor: FROM }} />
        <stop offset="55%" style={{ stopColor: VIA }} />
        <stop offset="100%" style={{ stopColor: TO }} />
      </linearGradient>
    </defs>
  );
  return { fill: `url(#${id})`, defs };
}

const useStill = () => useReducedMotion() ?? false;

/* ── Tijeras ───────────────────────────────────────────────────────────────────────────── */

function ScissorArm({ flip, still }: { flip: boolean; still: boolean }) {
  const turn = flip ? -22 : 22;
  return (
    <motion.div className="absolute inset-0" animate={still ? undefined : { rotate: [0, turn, 0, turn, 0, 0] }} transition={forever(2.2, { times: [0, 0.12, 0.28, 0.4, 0.56, 1] })}>
      <svg viewBox="0 0 120 120" className="size-full">
        <g transform={flip ? "translate(0 120) scale(1 -1)" : undefined}>
          <path d="M57 63 L112 37 Q84 60 61 57 Z" fill={VIA} />
          <path d="M58 62 L37 76" {...LINE} strokeWidth={4} />
          <circle cx="27" cy="84" r="12" {...LINE} strokeWidth={4} />
        </g>
      </svg>
    </motion.div>
  );
}

/** Las tijeras dan dos cortes y descansan. */
export function BrandScissors() {
  const still = useStill();
  return (
    <div aria-hidden className="relative size-32 text-text-primary">
      <ScissorArm flip={false} still={still} />
      <ScissorArm flip still={still} />
      <span className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background ring-2 ring-foreground" />
    </div>
  );
}

/* ── Brocha ────────────────────────────────────────────────────────────────────────────── */

const BUBBLES = [
  { x: 48, r: 4, delay: 0 },
  { x: 62, r: 5.5, delay: 0.5 },
  { x: 72, r: 3.5, delay: 0.9 },
  { x: 55, r: 3, delay: 1.3 },
  { x: 66, r: 4.5, delay: 1.7 },
];

/** La brocha bate la espuma: se mece y suelta burbujas. */
export function BrandBrush() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <motion.div aria-hidden className="text-text-primary" style={{ transformOrigin: "50% 85%" }} animate={still ? undefined : { rotate: [-9, 9, -9] }} transition={forever(1.8)}>
      <svg viewBox="0 0 120 140" className="h-36 w-auto overflow-visible">
        {defs}
        {BUBBLES.map((bubble) => (
          <motion.circle key={bubble.x} cx={bubble.x} cy={22} r={bubble.r} fill="hsl(var(--foreground))" initial={{ opacity: 0 }} animate={still ? undefined : { y: [0, -24], opacity: [0, 0.9, 0], scale: [0.6, 1.2] }} transition={{ duration: 2, repeat: Infinity, delay: bubble.delay, ease: "easeOut" }} />
        ))}
        <path d="M42 70 Q34 38 48 22 Q60 12 72 22 Q86 38 78 70 Z" fill={SOFT} {...{ stroke: "currentColor", strokeWidth: 2.5, strokeLinejoin: "round" }} />
        <path d="M52 66 Q50 44 56 28 M60 66 V24 M68 66 Q70 44 64 28" {...LINE} strokeWidth={1.5} opacity={0.6} />
        <rect x="40" y="70" width="40" height="11" rx="3" fill="hsl(var(--foreground) / 0.6)" />
        <path d="M45 81 Q38 104 50 120 Q60 128 70 120 Q82 104 75 81 Z" fill={fill} />
      </svg>
    </motion.div>
  );
}

/* ── Silla ─────────────────────────────────────────────────────────────────────────────── */

/** La silla sube y baja con su pistón. */
export function BrandChair() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <svg aria-hidden viewBox="0 0 140 140" className="size-36 text-text-primary">
      {defs}
      <rect x="62" y="72" width="14" height="54" rx="3" fill="hsl(var(--foreground) / 0.5)" />
      <rect x="38" y="122" width="62" height="9" rx="4.5" fill={fill} />
      <motion.g animate={still ? undefined : { y: [6, -8, 6] }} transition={forever(3)}>
        <rect x="86" y="30" width="15" height="54" rx="7.5" fill={fill} />
        <rect x="82" y="12" width="23" height="14" rx="7" fill={SOFT} {...{ stroke: "currentColor", strokeWidth: 2.5 }} />
        <rect x="32" y="78" width="70" height="15" rx="7.5" fill={fill} />
        <path d="M40 64 H80 M48 64 V78" {...LINE} strokeWidth={5} />
        <path d="M36 92 L22 110 H10" {...LINE} strokeWidth={4} />
      </motion.g>
    </svg>
  );
}

/* ── Atomizador ────────────────────────────────────────────────────────────────────────── */

const MIST = Array.from({ length: 9 }, (_, index) => ({ dy: (index - 4) * 6, reach: 30 + (index % 3) * 9, r: 2 + (index % 3), delay: (index % 3) * 0.08 }));

/** El atomizador suelta una nube de agua cada poco. */
export function BrandSpray() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <svg aria-hidden viewBox="0 0 150 130" className="h-32 w-auto overflow-visible text-text-primary">
      {defs}
      <rect x="28" y="56" width="42" height="64" rx="11" fill={fill} />
      <rect x="34" y="78" width="30" height="3" rx="1.5" fill="hsl(var(--background) / 0.5)" />
      <rect x="41" y="44" width="16" height="12" fill="hsl(var(--foreground) / 0.5)" />
      <path d="M36 44 H76 L82 32 H44 Q36 32 36 44 Z" fill={SOFT} {...{ stroke: "currentColor", strokeWidth: 2.5, strokeLinejoin: "round" }} />
      <motion.path d="M64 46 Q72 58 64 68" {...LINE} animate={still ? undefined : { rotate: [0, -14, 0, 0] }} transition={forever(1.8, { times: [0, 0.12, 0.3, 1] })} />
      <rect x="82" y="33" width="8" height="7" rx="1.5" fill="currentColor" />
      {MIST.map((drop, index) => (
        <motion.circle key={index} cx={94} cy={36.5} r={drop.r} fill={VIA} initial={{ opacity: 0 }} animate={still ? undefined : { x: [0, drop.reach], y: [0, drop.dy], opacity: [0, 0.85, 0], scale: [0.5, 1.5] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.8, delay: 0.1 + drop.delay, ease: "easeOut" }} />
      ))}
    </svg>
  );
}

/* ── Secador ───────────────────────────────────────────────────────────────────────────── */

const AIR = [34, 46, 58];

/** El secador sopla: tres ráfagas salen de la boquilla. */
export function BrandDryer() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <svg aria-hidden viewBox="0 0 160 124" className="h-32 w-auto overflow-visible text-text-primary">
      {defs}
      <motion.g animate={still ? undefined : { y: [0, -3, 0] }} transition={forever(0.5)}>
        <path d="M50 60 L44 108 Q44 116 52 116 H62 Q69 116 69 108 L74 62 Z" fill="hsl(var(--foreground) / 0.5)" />
        <rect x="26" y="28" width="76" height="38" rx="19" fill={fill} />
        <rect x="98" y="32" width="16" height="30" rx="4" fill="hsl(var(--foreground) / 0.6)" />
        <circle cx="42" cy="47" r="9" fill="none" stroke="hsl(var(--background) / 0.6)" strokeWidth="2.5" />
      </motion.g>
      {AIR.map((y, index) => (
        <motion.rect key={y} x={120} y={y - 1.5} width={16} height={3} rx={1.5} fill={VIA} initial={{ opacity: 0 }} animate={still ? undefined : { x: [0, 26], opacity: [0, 1, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.18, ease: "easeOut" }} />
      ))}
    </svg>
  );
}

/* ── Espejo ────────────────────────────────────────────────────────────────────────────── */

/** El espejo: un reflejo cruza el cristal. */
export function BrandMirror() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  const clip = React.useId().replace(/:/g, "");
  return (
    <svg aria-hidden viewBox="0 0 120 140" className="h-36 w-auto text-text-primary">
      {defs}
      <clipPath id={clip}>
        <circle cx="60" cy="54" r="38" />
      </clipPath>
      <path d="M60 96 V122" {...LINE} strokeWidth={5} />
      <rect x="36" y="120" width="48" height="9" rx="4.5" fill={fill} />
      <circle cx="60" cy="54" r="38" fill={SOFT} />
      <g clipPath={`url(#${clip})`}>
        <motion.g initial={{ x: -90 }} animate={still ? undefined : { x: [-90, 90] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}>
          <path d="M52 0 L70 0 L50 110 L32 110 Z" fill="hsl(var(--foreground) / 0.45)" />
          <path d="M78 0 L84 0 L64 110 L58 110 Z" fill="hsl(var(--foreground) / 0.3)" />
        </motion.g>
      </g>
      <circle cx="60" cy="54" r="41" fill="none" stroke={fill} strokeWidth="6" />
    </svg>
  );
}

/* ── Toalla caliente ───────────────────────────────────────────────────────────────────── */

const STEAM = [44, 65, 86];

/** La toalla caliente suelta vaho. */
export function BrandTowel() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <svg aria-hidden viewBox="0 0 130 136" className="h-36 w-auto overflow-visible text-text-primary">
      {defs}
      {STEAM.map((x, index) => (
        <motion.path key={x} d={`M${x} 64 q-8 -9 0 -18 q8 -9 0 -18`} fill="none" stroke={VIA} strokeWidth={3} strokeLinecap="round" initial={{ opacity: 0 }} animate={still ? undefined : { y: [8, -12], opacity: [0, 0.9, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.6, ease: "easeOut" }} />
      ))}
      <rect x="34" y="72" width="62" height="24" rx="12" fill={SOFT} {...{ stroke: "currentColor", strokeWidth: 2.5 }} />
      <circle cx="46" cy="84" r="5" {...LINE} strokeWidth={2} />
      <rect x="22" y="96" width="86" height="24" rx="12" fill={fill} />
      <circle cx="34" cy="108" r="5" fill="none" stroke="hsl(var(--background) / 0.6)" strokeWidth="2" />
      <path d="M12 124 H118" {...LINE} strokeWidth={4} />
    </svg>
  );
}

/* ── Loción ────────────────────────────────────────────────────────────────────────────── */

const STAR = "M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z";
const TWINKLES = [
  { x: 92, y: 30, size: 1, delay: 0 },
  { x: 22, y: 52, size: 0.7, delay: 0.7 },
  { x: 98, y: 76, size: 0.6, delay: 1.3 },
];

/** La loción: el frasco quieto y tres destellos alrededor. */
export function BrandLotion() {
  const still = useStill();
  const { fill, defs } = useBrandFill();
  return (
    <svg aria-hidden viewBox="0 0 120 140" className="h-36 w-auto overflow-visible text-text-primary">
      {defs}
      <rect x="46" y="16" width="28" height="18" rx="4" fill={SOFT} {...{ stroke: "currentColor", strokeWidth: 2.5 }} />
      <rect x="51" y="34" width="18" height="14" fill="hsl(var(--foreground) / 0.5)" />
      <rect x="34" y="48" width="52" height="80" rx="11" fill={fill} />
      <rect x="42" y="74" width="36" height="28" rx="4" fill="hsl(var(--background) / 0.75)" />
      <path d="M50 84 H70 M50 92 H64" stroke="hsl(var(--foreground) / 0.6)" strokeWidth="2.5" strokeLinecap="round" />
      {TWINKLES.map((twinkle) => (
        <g key={twinkle.x} transform={`translate(${twinkle.x} ${twinkle.y}) scale(${twinkle.size})`}>
          <motion.path d={STAR} fill={FROM} initial={{ scale: still ? 1 : 0 }} animate={still ? undefined : { scale: [0, 1, 0], rotate: [0, 45, 90] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6, delay: twinkle.delay, ease: "easeInOut" }} />
        </g>
      ))}
    </svg>
  );
}
