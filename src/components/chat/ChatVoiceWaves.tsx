import * as React from "react";
import { cn } from "@/lib/utils";
import { WAVE_BODY_ALPHA, WAVE_EASE, WAVE_LAYERS, WAVE_MOTION, WAVE_PHASE_RATE, WAVE_PULSE, waveY, type VoiceWavesState } from "./waveMath";

export type ChatVoiceWavesState = VoiceWavesState;

export interface ChatVoiceWavesProps {
  state: ChatVoiceWavesState;
  /**
   * Cambia cada vez que llega voz (un trozo nuevo de transcripción): las
   * ondas se levantan y vuelven a bajar solas, así se ve que está oyendo.
   */
  pulse?: unknown;
  className?: string;
}

const POINTS = 120;

/** Las paradas del gradiente de IA del tema; si alguna falta, se usa la del centro (o el color del texto). */
function readStops(element: HTMLElement): Record<number, string> {
  const style = getComputedStyle(element);
  const read = (index: number) => style.getPropertyValue(`--color-ai-stop-${index}`).trim();
  const fallback = read(2) || style.color;
  return { 1: read(1) || fallback, 2: fallback, 3: read(3) || fallback, 5: read(5) || fallback };
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/**
 * Las ondas del modo voz: varias curvas con el gradiente de IA del tema,
 * superpuestas como en un visualizador de audio. Escuchando se mueven con
 * vida y se levantan cuando llega voz; pensando van rápidas y bajas; en
 * pausa se quedan casi planas. Se dibujan en un canvas para que el
 * movimiento vaya a 60 fps sin tocar el DOM; con `prefers-reduced-motion`
 * se dibujan una sola vez, quietas.
 */
export function ChatVoiceWaves({ state, pulse, className }: ChatVoiceWavesProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const target = React.useRef(WAVE_MOTION[state]);
  const boost = React.useRef(0);

  React.useEffect(() => {
    target.current = WAVE_MOTION[state];
  }, [state]);

  // Cada trozo nuevo de voz levanta las ondas un momento.
  React.useEffect(() => {
    if (pulse === undefined) return;
    boost.current = Math.min(1, boost.current + WAVE_PULSE.boost);
  }, [pulse]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const stops = readStops(canvas);
    const reduced = prefersReducedMotion();
    // En oscuro las capas suman luz; en claro se superponen sin más (sumadas sobre blanco se quemarían).
    const blend: GlobalCompositeOperation = canvas.closest(".dark") ? "lighter" : "source-over";
    let amplitude = target.current.amplitude;
    let speed = target.current.speed;
    let phase = 0;
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(canvas);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      amplitude += (target.current.amplitude + boost.current * WAVE_PULSE.weight - amplitude) * WAVE_EASE;
      speed += (target.current.speed - speed) * WAVE_EASE;
      boost.current *= WAVE_PULSE.decay;
      phase += dt * speed * WAVE_PHASE_RATE;

      const { width, height } = canvas.getBoundingClientRect();
      const middle = height / 2;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = blend;

      for (const [index, layer] of WAVE_LAYERS.entries()) {
        const gradient = context.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, stops[layer.stops[0]]);
        gradient.addColorStop(0.5, stops[layer.stops[1]]);
        gradient.addColorStop(1, stops[layer.stops[2]]);

        const curve = new Path2D();
        for (let point = 0; point <= POINTS; point += 1) {
          const t = point / POINTS;
          const y = waveY(layer, index, t, phase, amplitude, height);
          if (point === 0) curve.moveTo(t * width, y);
          else curve.lineTo(t * width, y);
        }
        // El relleno hasta la línea media da cuerpo; el trazo va solo por la curva,
        // no por la línea media, que sumada en las cuatro capas se volvía una raya blanca.
        const body = new Path2D(curve);
        body.lineTo(width, middle);
        body.lineTo(0, middle);
        body.closePath();
        context.globalAlpha = layer.alpha * WAVE_BODY_ALPHA;
        context.fillStyle = gradient;
        context.fill(body);
        context.globalAlpha = layer.alpha;
        context.lineWidth = layer.width;
        context.strokeStyle = gradient;
        context.stroke(curve);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";

      if (!reduced) frame = requestAnimationFrame(draw);
    };
    // El primer cuadro se pinta ya: nunca se ve un lienzo vacío, y con movimiento reducido es el único.
    draw(last);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className={cn("relative", className)} aria-hidden="true">
      {/* Un resplandor del gradiente detrás, para que las ondas floten en luz. */}
      <div className="chat-waves-glow pointer-events-none absolute inset-x-[15%] inset-y-[20%] rounded-full" />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  );
}
