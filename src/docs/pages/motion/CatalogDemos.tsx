import { motion, type Transition } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Las muestras del catálogo: cada animación del sistema, en miniatura y en bucle. No son las
 * clases reales (esas necesitan su contexto: un drawer, una tabla): imitan su gesto para que se
 * reconozca de un vistazo.
 */

export type DemoKind =
  | "fade" | "slide" | "pop" | "reveal" | "accordion" | "highlight" | "beam" | "pan"
  | "cascade" | "rows" | "menu" | "lift" | "shimmer" | "rise" | "foil" | "pole" | "cut" | "marquee" | "tilt" | "glow";

const LOOP = { repeat: Infinity, repeatDelay: 0.8 } as const;
const loop = (duration: number, extra: Transition = {}): Transition => ({ duration, ease: [0.16, 1, 0.3, 1], ...LOOP, ...extra });

/** Una tarjeta de muestra. */
function Card({ className = "" }: { className?: string }) {
  return (
    <span className={`flex h-12 w-20 flex-col justify-center gap-1.5 rounded-lg border border-border/60 bg-surface-muted px-2.5 ${className}`}>
      <span className="h-1.5 w-3/4 rounded-full bg-primary/60" />
      <span className="h-1.5 w-1/2 rounded-full bg-text-muted/40" />
    </span>
  );
}

function Bars({ count, stagger, width = "w-20" }: { count: number; stagger: number; width?: string }) {
  return (
    <span className="flex flex-col gap-1">
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          className={`block h-2 rounded-full bg-primary/60 ${width}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, 0] }}
          transition={{ duration: 2.4, times: [0, 0.25, 0.85, 1], delay: i * stagger, ...LOOP }}
        />
      ))}
    </span>
  );
}

export function CatalogDemo({ kind }: { kind: DemoKind }) {
  const reduced = useReducedMotion();
  if (reduced) return <Card />;
  switch (kind) {
    case "fade":
      return (
        <>
          <Card />
          <motion.span className="absolute inset-0 bg-foreground/20" animate={{ opacity: [0, 1, 1, 0] }} transition={loop(2.4, { times: [0, 0.3, 0.8, 1] })} />
        </>
      );
    case "slide":
      return (
        <motion.span className="absolute inset-y-2 right-2 w-16 rounded-lg border border-border/60 bg-surface-muted shadow-drawer" animate={{ x: ["120%", "0%", "0%", "120%"] }} transition={loop(2.6, { times: [0, 0.3, 0.8, 1] })} />
      );
    case "pop":
      return (
        <motion.span animate={{ opacity: [0, 1, 1, 0], scale: [0.96, 1, 1, 0.96] }} transition={loop(2.4, { times: [0, 0.25, 0.8, 1] })}>
          <Card />
        </motion.span>
      );
    case "reveal":
      return (
        <motion.span animate={{ clipPath: ["circle(0% at 85% 15%)", "circle(150% at 85% 15%)", "circle(150% at 85% 15%)", "circle(0% at 85% 15%)"] }} transition={loop(2.6, { times: [0, 0.35, 0.8, 1] })}>
          <Card className="w-28" />
        </motion.span>
      );
    case "accordion":
      return (
        <span className="flex w-24 flex-col gap-1">
          <span className="h-3 rounded-md bg-primary/50" />
          <motion.span className="block origin-top rounded-md bg-surface-muted ring-1 ring-border/60" style={{ height: 28 }} animate={{ scaleY: [0, 1, 1, 0] }} transition={loop(2.2, { times: [0, 0.3, 0.8, 1] })} />
        </span>
      );
    case "highlight":
      return (
        <span className="flex w-28 flex-col gap-1">
          <motion.span className="h-3 rounded-md" animate={{ backgroundColor: ["hsl(var(--info) / 0.6)", "hsl(var(--info) / 0)"] }} transition={{ duration: 3, ...LOOP }} />
          <span className="h-3 rounded-md bg-surface-muted" />
          <span className="h-3 rounded-md bg-surface-muted" />
        </span>
      );
    case "beam":
      return (
        <span className="relative h-12 w-24 overflow-hidden rounded-lg border border-border/60">
          <motion.span className="absolute -inset-8 bg-[conic-gradient(from_0deg,transparent_0_80%,hsl(var(--primary))_95%,transparent)]" animate={{ rotate: 360 }} transition={{ duration: 3, ease: "linear", repeat: Infinity }} />
          <span className="absolute inset-[2px] rounded-md bg-surface" />
        </span>
      );
    case "pan":
      return (
        <motion.span
          className="h-12 w-28 rounded-lg bg-[linear-gradient(90deg,hsl(var(--primary)/0.15),hsl(var(--primary)/0.6),hsl(var(--primary)/0.15))] bg-[length:200%_100%]"
          animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
          transition={{ duration: 3, ease: "linear", repeat: Infinity }}
        />
      );
    case "cascade":
      return <Bars count={3} stagger={0.09} width="w-24" />;
    case "rows":
      return <Bars count={4} stagger={0.055} width="w-28" />;
    case "menu":
      return <Bars count={5} stagger={0.026} width="w-16" />;
    case "lift":
      return (
        <motion.span animate={{ y: [0, -2, -2, 0] }} transition={loop(2, { times: [0, 0.2, 0.8, 1] })} className="relative overflow-hidden rounded-lg">
          <Card className="w-24" />
          <motion.span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,hsl(var(--primary)/0.35),transparent_60%)]" animate={{ opacity: [0, 1, 1, 0] }} transition={loop(2, { times: [0, 0.2, 0.8, 1] })} />
        </motion.span>
      );
    case "shimmer":
    case "foil":
      return (
        <span className="relative overflow-hidden rounded-lg">
          {kind === "foil" ? <span className="font-heading text-2xl font-bold text-primary">Vaho</span> : <Card className="w-24" />}
          <motion.span className="absolute inset-y-0 w-8 -skew-x-12 bg-gradient-to-r from-transparent via-foreground/40 to-transparent" animate={{ x: ["-120%", "400%"] }} transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 }} />
        </span>
      );
    case "rise":
      return (
        <motion.span animate={{ opacity: [0, 1, 1, 0], y: [14, 0, 0, 0] }} transition={loop(2.4, { times: [0, 0.3, 0.8, 1] })}>
          <Card />
        </motion.span>
      );
    case "pole":
      return (
        <span className="relative h-14 w-5 overflow-hidden rounded-full border border-border/60 bg-surface">
          <motion.span className="absolute inset-x-0 -top-6 h-20 bg-[repeating-linear-gradient(45deg,hsl(var(--primary))_0_5px,transparent_5px_10px)]" animate={{ y: [0, 14] }} transition={{ duration: 0.8, ease: "linear", repeat: Infinity }} />
        </span>
      );
    case "cut":
      return (
        <span className="relative h-0.5 w-28 bg-border/60">
          <motion.span className="absolute inset-y-0 left-0 bg-primary" animate={{ width: ["0%", "100%", "100%"] }} transition={{ duration: 2, times: [0, 0.6, 1], ...LOOP }} />
        </span>
      );
    case "marquee":
      return (
        <span className="w-32 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)]">
          <motion.span className="flex w-max gap-2" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 4, ease: "linear", repeat: Infinity }}>
            {[...Array(6)].map((_, i) => (
              <span key={i} className="h-3 w-8 shrink-0 rounded-full bg-primary/50" />
            ))}
          </motion.span>
        </span>
      );
    case "tilt":
      return (
        <span className="[perspective:400px]">
          <motion.span className="block" animate={{ rotateY: [-14, 14, -14], rotateX: [6, -6, 6] }} transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}>
            <Card className="w-24" />
          </motion.span>
        </span>
      );
    case "glow":
      return <motion.span className="size-14 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.7),transparent_70%)]" animate={{ scale: [0.85, 1.1, 0.85], opacity: [0.6, 1, 0.6] }} transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }} />;
  }
}
