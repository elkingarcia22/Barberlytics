import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { rgba, useThemePalette } from "../useThemePalette";

/**
 * Propuesta A · «La pasada». El buscador llega cubierto de pelo; una máquina de cortar entra
 * por la izquierda, zumbando, y lo rapa de un pase: detrás de la cuchilla aparece la entrada
 * principal y el pelo cortado salta y cae. Al terminar la máquina sigue de largo y se va.
 *
 * El avance de la pasada se publica en la variable `--cut` del hero (0–1), que el buscador usa
 * para recortarse: el corte y lo que se ve van al mismo compás.
 */
interface MatStrand {
  x: number;
  y: number;
  length: number;
  angle: number;
  tone: number;
  cut: boolean;
}

interface Clipping {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  length: number;
  tone: number;
  life: number;
}

const DURATION_MS = 1900;
const DELAY_MS = 450;
const GRAVITY = 0.32;
const MAT_SPACING = 4.2;

export interface ClipperIntroProps {
  /** El hero entero: recibe `--cut`. */
  heroRef: React.RefObject<HTMLElement | null>;
  /** El buscador: la zona que se rapa. */
  partRef: React.RefObject<HTMLElement | null>;
  /** Cambia para repetir la pasada. */
  replay: number;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function ClipperIntro({ heroRef, partRef, replay }: ClipperIntroProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const clipper = React.useRef<HTMLDivElement>(null);
  const palette = useThemePalette();
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const hero = heroRef.current;
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    const machine = clipper.current;
    if (!hero || !node || !ctx || !machine) return;

    if (reduced) {
      hero.style.setProperty("--cut", "1");
      machine.style.opacity = "0";
      return;
    }

    const tones = [rgba(palette.text, 0.75), rgba(palette.brandFrom, 0.9), rgba(palette.brandTo, 0.85), rgba(palette.muted, 0.7)];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const heroRect = hero.getBoundingClientRect();
    node.width = Math.round(heroRect.width * dpr);
    node.height = Math.round(heroRect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const part = partRef.current?.getBoundingClientRect();
    if (!part) return;
    const left = part.left - heroRect.left;
    const top = part.top - heroRect.top;
    const right = left + part.width;
    const mid = top + part.height / 2;

    // El pelo que cubre el buscador: denso, de pie, un poco más largo en el centro.
    const mat: MatStrand[] = [];
    for (let y = top - 6; y < top + part.height + 6; y += MAT_SPACING) {
      for (let x = left - 4; x < right + 4; x += MAT_SPACING) {
        const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const center = 1 - Math.abs(y - mid) / (part.height / 2 + 6);
        mat.push({
          x: x + n * 3,
          y: y + (1 - n) * 3,
          length: 8 + center * 10 + n * 6,
          angle: -Math.PI / 2 + (n - 0.5) * 0.9,
          tone: n > 0.94 ? 1 : n > 0.9 ? 2 : n > 0.6 ? 3 : 0,
          cut: false,
        });
      }
    }
    const clippings: Clipping[] = [];

    hero.style.setProperty("--cut", "0");
    const start = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const elapsed = now - start - DELAY_MS;
      const raw = Math.max(0, Math.min(1, elapsed / DURATION_MS));
      const p = ease(raw);
      // La cuchilla empieza antes del borde y termina después, para que el corte sea completo.
      const bladeX = left - 60 + (part.width + 120) * p;
      const cut = Math.max(0, Math.min(1, (bladeX - left) / part.width));
      hero.style.setProperty("--cut", cut.toFixed(4));

      machine.style.transform = `translate(${bladeX - 166}px, ${mid - 46}px)`;
      machine.style.opacity = raw >= 1 ? "0" : elapsed < 0 ? String(Math.max(0, 1 + elapsed / 300)) : "1";

      ctx.clearRect(0, 0, heroRect.width, heroRect.height);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.2;

      // El pelo aún sin cortar.
      for (const s of mat) {
        if (s.cut) continue;
        if (s.x < bladeX) {
          s.cut = true;
          if (clippings.length < 900 && Math.random() < 0.55) {
            clippings.push({
              x: s.x,
              y: s.y,
              vx: 1.5 + Math.random() * 4.5,
              vy: -2.5 - Math.random() * 4,
              angle: s.angle,
              spin: (Math.random() - 0.5) * 0.5,
              length: s.length * (0.4 + Math.random() * 0.5),
              tone: s.tone,
              life: 1,
            });
          }
          continue;
        }
        ctx.strokeStyle = tones[s.tone];
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + Math.cos(s.angle) * s.length * 0.5, s.y + Math.sin(s.angle) * s.length * 0.5);
        ctx.stroke();
      }

      // Lo cortado: salta, gira y cae.
      for (let i = clippings.length - 1; i >= 0; i -= 1) {
        const c = clippings[i];
        c.vy += GRAVITY;
        c.vx *= 0.985;
        c.x += c.vx;
        c.y += c.vy;
        c.angle += c.spin;
        c.life -= 0.012;
        if (c.life <= 0 || c.y > heroRect.height + 20) {
          clippings.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.strokeStyle = tones[c.tone];
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(c.angle) * c.length, c.y + Math.sin(c.angle) * c.length);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (raw < 1 || clippings.length > 0) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [heroRef, partRef, palette, reduced, replay]);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full" />
      <div ref={clipper} aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 opacity-0 will-change-transform">
        <ClipperMachine />
      </div>
    </>
  );
}

/**
 * La máquina, de perfil y acostada: la cuchilla mira a la derecha, que es hacia donde corta.
 * Cuerpo con el gradiente de marca, peine metálico con los colores del tema.
 */
export function ClipperMachine({ className }: { className?: string }) {
  const id = React.useId().replace(/:/g, "");
  return (
    // El dibujo va de pie (cuchilla arriba) y se gira un cuarto: queda acostado con la cuchilla a la derecha.
    <div className={cn("dos-buzz relative h-[92px] w-[170px]", className)}>
      <svg width="92" height="170" viewBox="0 0 92 170" className="absolute left-[39px] top-[-39px] rotate-90">
        <defs>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--color-brand-gradient-from)" }} />
            <stop offset="55%" style={{ stopColor: "var(--color-brand-gradient-via)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-brand-gradient-to)" }} />
          </linearGradient>
          <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "hsl(var(--muted-foreground))" }} />
            <stop offset="50%" style={{ stopColor: "hsl(var(--background))" }} />
            <stop offset="100%" style={{ stopColor: "hsl(var(--muted-foreground))" }} />
          </linearGradient>
        </defs>
        {/* El cable. */}
        <path d="M46 168 C 46 150, 40 146, 46 132" fill="none" stroke="hsl(var(--foreground) / 0.5)" strokeWidth="3" strokeLinecap="round" />
        {/* El cuerpo. */}
        <path d="M18 40 Q 16 24 30 22 L 62 22 Q 76 24 74 40 L 70 120 Q 68 134 46 134 Q 24 134 22 120 Z" fill={`url(#${id}-body)`} />
        <path d="M30 34 L 34 112" stroke="hsl(var(--background) / 0.35)" strokeWidth="4" strokeLinecap="round" />
        {/* El interruptor. */}
        <rect x="38" y="62" width="16" height="28" rx="8" fill="hsl(var(--background) / 0.85)" />
        <rect x="42" y="66" width="8" height="10" rx="4" fill="hsl(var(--primary))" />
        {/* La cuchilla y su peine. */}
        <rect x="14" y="8" width="64" height="16" rx="3" fill={`url(#${id}-steel)`} />
        {Array.from({ length: 15 }, (_, i) => (
          <rect key={i} x={16 + i * 4} y="0" width="2" height="10" rx="1" fill="hsl(var(--muted-foreground))" />
        ))}
      </svg>
    </div>
  );
}
