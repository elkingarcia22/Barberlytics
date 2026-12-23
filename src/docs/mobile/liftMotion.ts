import { EXIT_MS } from "./nativePreview";

/** Lo que se abre: un globo suelto, una hoja sobre la pieza o una pantalla que la tapa. */
export type LiftKind = "float" | "layer" | "screen";

const ENTER: KeyframeAnimationOptions = { duration: 360, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
const LEAVE: KeyframeAnimationOptions = { duration: EXIT_MS, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" };
const BACK: KeyframeAnimationOptions = { duration: 220, easing: "ease-out" };

const isReduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function play(node: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): Animation | undefined {
  return node.animate?.(frames, isReduced() ? { ...options, duration: 1 } : options);
}

/** El marco ya puesto, recortado a la pieza y en su sitio: de ahí crece hasta ser un teléfono. */
function overPiece(node: HTMLElement, holder: HTMLElement): Keyframe {
  const from = holder.getBoundingClientRect();
  const to = node.getBoundingClientRect();
  const right = Math.max(0, to.width - from.width);
  const bottom = Math.max(0, to.height - from.height);
  return { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, clipPath: `inset(0 ${right}px ${bottom}px 0 round 16px)`, backgroundColor: "transparent" };
}

const PHONE: Keyframe = { transform: "none", clipPath: "inset(0 0 0 0 round 16px)" };
const BELOW: Keyframe = { opacity: 0, transform: "translateY(40px) scale(0.97)" };
const PLACED: Keyframe = { opacity: 1, transform: "none" };

/** La pantalla sube; la hoja hace crecer la pieza hasta el teléfono, y dentro sube ella; el globo se anima solo. */
export function enter(node: HTMLElement, holder: HTMLElement, kind: LiftKind) {
  if (kind === "screen") return play(node, [BELOW, PLACED], ENTER);
  if (kind === "layer") return play(node, [overPiece(node, holder), PHONE], ENTER);
  return undefined;
}

/** La salida. Una pantalla se va antes de que la app la quite; una hoja, cuando ya bajó. */
export function leave(node: HTMLElement, holder: HTMLElement, kind: LiftKind) {
  if (kind === "screen") return play(node, [PLACED, BELOW], LEAVE);
  if (kind === "layer") return play(node, [PHONE, overPiece(node, holder)], LEAVE);
  return undefined;
}

/** La pieza vuelve a su sitio. */
export const comeBack = (node: HTMLElement) => play(node, [{ opacity: 0 }, { opacity: 1 }], BACK);
