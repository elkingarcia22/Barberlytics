import type * as React from "react";

/**
 * The app's accent palette, as five named tones.
 *
 * The home already speaks this language: a template tile, a pulse card and a
 * status pill all take one accent and wash it down to a tint for the surface,
 * a stronger tint for the icon chip and the full color for the mark itself.
 * This module is that recipe in one place, so any screen can pick a tone and
 * get the same three weights out of it.
 *
 * Every tone resolves to a real CSS color, so `color-mix()` can produce the
 * whole ramp — including for the two tones (`neutral`, `ai`) whose accent is
 * not a token with an alpha-ready hsl triple behind it.
 */
export type Tone = "brand" | "positive" | "warning" | "negative" | "neutral" | "ai";

/**
 * The "official / other" indigo. A flat gray (tried first, on the template
 * tiles) read as "no tint at all" next to the saturated tones, so this family
 * gets a hue of its own — distinct from brand blue, positive green and the
 * warning orange.
 */
export const NEUTRAL_ACCENT = "var(--color-indigo)";

interface ToneDefinition {
  /** Accent color — text, borders and solid fills come from this. */
  accent: string;
  /** Second stop, for the one tone drawn as a gradient rather than a flat
   *  color. `ai` is a gradient everywhere else in the app, so it is here too —
   *  which also keeps it from reading as a third shade of blue next to
   *  `brand` and `neutral`. */
  accentEnd?: string;
  /** El acento como texto: los estados tienen un tono propio que pasa AA. Sin él, el acento. */
  ink?: string;
}

const TONES: Readonly<Record<Tone, ToneDefinition>> = {
  brand: { accent: "var(--color-brand)" },
  positive: { accent: "var(--color-positive)", ink: "var(--success-text)" },
  warning: { accent: "var(--color-warning)", ink: "var(--warning-text)" },
  /* El rojo de los estados, con las mismas tres intensidades que el resto de
     los tonos. Sin él, cualquier superficie que necesite decir "esto Thema lo
     rechaza" tenía que salirse del sistema y escribir sus propias clases. */
  negative: { accent: "var(--color-negative)", ink: "var(--destructive-text)" },
  neutral: { accent: NEUTRAL_ACCENT },
  ai: { accent: "var(--color-ai-gradient-start)", accentEnd: "var(--color-ai-gradient-end)" },
};

/** @param alpha 0–100. `100` returns the accent itself. */
const mix = (color: string, alpha: number) =>
  alpha >= 100 ? color : `color-mix(in srgb, ${color} ${alpha}%, transparent)`;

/**
 * A fill at `alpha`: a flat wash for a one-stop tone, the gradient for `ai`.
 * Returns `backgroundImage` in the gradient case, so a caller can still set
 * its own `backgroundColor` underneath without the two fighting.
 */
function fill(tone: Tone, alpha: number): React.CSSProperties {
  const { accent, accentEnd } = TONES[tone];
  if (!accentEnd) return { backgroundColor: mix(accent, alpha) };
  return {
    backgroundImage: `linear-gradient(135deg, ${mix(accent, alpha)}, ${mix(accentEnd, alpha)})`,
  };
}

const ink = (tone: Tone): string => TONES[tone].ink ?? TONES[tone].accent;

/** The tone's accent as a plain color — for borders and fills; text goes through `toneText`. */
export const toneAccent = (tone: Tone): string => TONES[tone].accent;

/** `color: <ink>` — the mark itself: a label, an icon, a caption. */
export const toneText = (tone: Tone): React.CSSProperties => ({ color: ink(tone) });

/**
 * The soft square behind an icon: accent-colored glyph on a light tint of the
 * same hue. The home's badges and shelf icons are this shape.
 */
export const toneChip = (tone: Tone): React.CSSProperties => ({
  ...fill(tone, 12),
  color: ink(tone),
});

/** The full-strength badge — a numbering pill, a selected marker. */
export const toneSolid = (tone: Tone): React.CSSProperties => ({
  ...fill(tone, 100),
  color: "var(--color-text-inverse)",
});

/**
 * The faint wash a card or a header sits on. Kept low on purpose: a tint is
 * there to group and to give the surface a hue, never to become a block of
 * color. Pair it with a light overlay when it has to stretch across something
 * wide.
 */
export const toneWash = (tone: Tone, alpha = 6): React.CSSProperties => fill(tone, alpha);

/** El fondo de la app bajo un tinte: lo que la luz del degradado empuja. */
const SURFACE = "var(--color-surface)";

/**
 * La luz que mantiene un tinte como un baño y no como un bloque de color.
 *
 * Son dos porque el alcance manda: una luz de esquina llega a todos los bordes
 * de una pieza pequeña o cuadrada (una ficha, una portada), pero estirada a lo
 * ancho de una fila se apaga al tercio del camino y deja el resto plano. Para
 * eso está `sweep`, que sigue empujando de izquierda a derecha.
 */
const TONE_LIGHT: Readonly<Record<"corner" | "sweep", string>> = {
  corner: `radial-gradient(120% 100% at 8% 0%, ${mix(SURFACE, 58)}, transparent 62%)`,
  sweep: `linear-gradient(to right, ${mix(SURFACE, 14)} 0%, ${mix(SURFACE, 92)} 46%)`,
};

export interface ToneGradientOptions {
  /** Intensidad del acento donde el degradado arranca. 0–100. */
  alpha?: number;
  /** Por dónde entra la luz; `none` deja el degradado del tono a solas. */
  light?: "corner" | "sweep" | "none";
}

/**
 * El fondo **degradado** de una superficie por tono: el acento cayendo en
 * diagonal de fuerte a casi nada, con una luz encima que lo deja en baño.
 *
 * Es el escalón que faltaba entre `toneWash` —un tinte plano, para agrupar— y
 * `toneSolid` —el color entero—: una portada o una ficha de plantilla necesita
 * que el color tenga dirección y profundidad, no que sea un rectángulo de un
 * solo valor. Se apoya siempre sobre `--color-surface`, así que el mismo
 * degradado vale en claro y en oscuro sin tocar nada: el tinte se mezcla con
 * transparente y la luz empuja hacia el fondo que tenga el tema.
 *
 * `ai` sale con sus dos paradas, como en el resto del módulo; los demás tonos
 * degradan su propio matiz contra sí mismo.
 */
export function toneGradient(tone: Tone, options: ToneGradientOptions = {}): React.CSSProperties {
  const { alpha = 14, light = "corner" } = options;
  const { accent, accentEnd } = TONES[tone];
  const tail = Math.max(Math.round(alpha / 5), 2);
  const tint = `linear-gradient(135deg, ${mix(accent, alpha)}, ${mix(accentEnd ?? accent, tail)})`;
  const layers = light === "none" ? [tint] : [TONE_LIGHT[light], tint];
  return { backgroundColor: SURFACE, backgroundImage: layers.join(", ") };
}

/** A hairline rule or a 3px side accent. */
export const toneBar = (tone: Tone, alpha = 100): React.CSSProperties => fill(tone, alpha);

/** `border-color` at `alpha`, for a card outlined in its own tone. */
export const toneBorder = (tone: Tone, alpha = 55): React.CSSProperties => ({
  borderColor: mix(TONES[tone].accent, alpha),
});

/**
 * A selected card: outlined and washed in its tone, with its label in the
 * accent. One call so every "this one is picked" card across the builder
 * lands on the same three weights.
 */
export const toneSelected = (tone: Tone): React.CSSProperties => ({
  ...toneBorder(tone),
  ...fill(tone, 7),
  color: ink(tone),
});

/**
 * Tones handed out by position — for lists whose items carry no meaning of
 * their own, like the survey's root sections. The cycle starts on brand so a
 * one-section survey still looks like the rest of the app.
 *
 * `ai` is deliberately excluded: its gradient is reserved for the product's
 * one AI surface (the AI badge, the AI trigger button, the AI composer) — a
 * theme or a period landing on it by pure position would borrow that
 * gradient for something that has nothing to do with AI.
 */
export const TONE_CYCLE: readonly Tone[] = ["brand", "positive", "warning", "neutral"];

export const toneForIndex = (index: number): Tone =>
  TONE_CYCLE[((index % TONE_CYCLE.length) + TONE_CYCLE.length) % TONE_CYCLE.length];
