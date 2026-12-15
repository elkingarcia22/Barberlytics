import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { rgba, useInView, useThemePalette } from "../useThemePalette";

/**
 * Propuesta C · «Peinado». Un campo de miles de cabellos que crecen al entrar, se mecen con una
 * corriente lenta y se apartan del cursor como si pasara un peine. Alrededor del buscador se abre
 * una raya: el pelo se peina hacia afuera y deja libre la entrada principal.
 * Canvas 2D, tres tintas del tema (texto, primario y el otro extremo de la marca).
 */
interface Strand {
  x: number;
  y: number;
  length: number;
  phase: number;
  tone: 0 | 1 | 2;
}

const SPACING = 13;
const COMB_RADIUS = 150;
const GROW_MS = 1400;

export interface HairIntroProps {
  /** El rectángulo del buscador, relativo al hero: ahí se abre la raya. */
  partRef: React.RefObject<HTMLElement | null>;
}

export function HairIntro({ partRef }: HairIntroProps) {
  const wrapper = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const palette = useThemePalette();
  const reduced = useReducedMotion();
  const inView = useInView(wrapper);
  const pointer = React.useRef({ x: -9999, y: -9999, vx: 0, vy: 0 });

  React.useEffect(() => {
    const node = canvas.current;
    const box = wrapper.current;
    const ctx = node?.getContext("2d");
    if (!node || !box || !ctx) return;

    let strands: Strand[] = [];
    let width = 0;
    let height = 0;
    const tones = [
      rgba(palette.text, palette.isDark ? 0.22 : 0.16),
      rgba(palette.brandFrom, palette.isDark ? 0.7 : 0.55),
      rgba(palette.brandTo, palette.isDark ? 0.6 : 0.45),
    ];

    const seed = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = box.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      node.width = Math.round(width * dpr);
      node.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      strands = [];
      for (let y = 6; y < height; y += SPACING) {
        for (let x = 6; x < width; x += SPACING) {
          const jitterX = (Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
          const jitterY = (Math.sin(x * 39.3 + y * 11.1) * 24634.6) % 1;
          const roll = Math.abs((Math.sin(x * 3.7 + y * 5.1) * 9871.3) % 1);
          strands.push({
            x: x + jitterX * 6,
            y: y + jitterY * 6,
            length: 9 + Math.abs(jitterY) * 9,
            phase: roll * Math.PI * 2,
            tone: roll > 0.93 ? 1 : roll > 0.88 ? 2 : 0,
          });
        }
      }
    };
    seed();
    const observer = new ResizeObserver(seed);
    observer.observe(box);

    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = now - start;
      const grow = reduced ? 1 : Math.min(1, elapsed / GROW_MS);
      const growEase = 1 - Math.pow(1 - grow, 3);
      const t = elapsed / 1000;
      const ptr = pointer.current;
      ptr.vx *= 0.9;
      ptr.vy *= 0.9;

      const boxRect = box.getBoundingClientRect();
      const part = partRef.current?.getBoundingClientRect();
      const px = part ? part.left - boxRect.left + part.width / 2 : -9999;
      const py = part ? part.top - boxRect.top + part.height / 2 : -9999;
      const halfW = part ? part.width / 2 + 40 : 0;
      const halfH = part ? part.height / 2 + 34 : 0;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.15;
      for (let tone = 0; tone < 3; tone += 1) {
        ctx.strokeStyle = tones[tone];
        ctx.beginPath();
        for (const s of strands) {
          if (s.tone !== tone) continue;
          // La corriente: el pelo cae hacia abajo y se mece.
          let angle = Math.PI / 2 + 0.55 + Math.sin(t * 0.8 + s.phase + s.x * 0.006) * 0.25;
          let length = s.length * growEase;

          // La raya del buscador: dentro del óvalo no hay pelo; en el borde se peina hacia fuera.
          if (part) {
            const nx = (s.x - px) / halfW;
            const ny = (s.y - py) / halfH;
            const d = Math.hypot(nx, ny);
            if (d < 1) continue;
            if (d < 1.6) {
              const away = Math.atan2(ny * halfH, nx * halfW);
              const k = 1 - (d - 1) / 0.6;
              angle = angle + (away - angle) * k * 0.85;
              length *= 0.6 + 0.4 * (1 - k);
            }
          }

          // El peine: el cursor empuja el pelo en la dirección en que se mueve.
          const dx = s.x - ptr.x;
          const dy = s.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist < COMB_RADIUS) {
            const k = Math.pow(1 - dist / COMB_RADIUS, 2);
            const push = Math.atan2(dy + ptr.vy * 4, dx + ptr.vx * 4);
            angle += (push - angle) * k;
            length *= 1 + k * 0.5;
          }

          ctx.moveTo(s.x, s.y);
          ctx.quadraticCurveTo(
            s.x + Math.cos(angle - 0.4) * length * 0.5,
            s.y + Math.sin(angle - 0.4) * length * 0.5,
            s.x + Math.cos(angle) * length,
            s.y + Math.sin(angle) * length
          );
        }
        ctx.stroke();
      }
      if (!reduced && inView) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [palette, reduced, inView, partRef]);

  // El peine se escucha en el hero entero: el contenido va encima del campo y taparía el evento.
  React.useEffect(() => {
    const host = wrapper.current?.closest("section");
    if (!host) return;
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const ptr = pointer.current;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      ptr.vx = ptr.x < -1000 ? 0 : x - ptr.x;
      ptr.vy = ptr.y < -1000 ? 0 : y - ptr.y;
      ptr.x = x;
      ptr.y = y;
    };
    const onLeave = () => {
      pointer.current.x = -9999;
      pointer.current.y = -9999;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapper} aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]">
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}
