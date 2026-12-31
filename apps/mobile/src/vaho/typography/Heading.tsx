import { MAX_SCALE } from "./scale";
import { Text, type TextProps, type TextTone, type TextWeight } from "./Text";
import { cn } from "~/vaho/utils";

/**
 * Heading: el título de una sección. En el teléfono casi todo es nivel 2–4: el 1 lo pone la
 * cabecera grande del sistema. `role="heading"` lo deja en el rotor de VoiceOver y en los saltos de
 * TalkBack; el nivel no se anuncia (React Native no lo documenta).
 */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const LEVEL: Record<HeadingLevel, { className: string; maxScale: number }> = {
  1: { className: "text-[34px] leading-[41px]", maxScale: MAX_SCALE.h1 },
  2: { className: "text-[28px] leading-[34px]", maxScale: MAX_SCALE.h2 },
  3: { className: "text-[22px] leading-[28px]", maxScale: MAX_SCALE.h3 },
  4: { className: "text-[20px] leading-[25px]", maxScale: MAX_SCALE.h4 },
  5: { className: "text-[18px] leading-[23px]", maxScale: MAX_SCALE.h5 },
  6: { className: "text-[17px] leading-[22px]", maxScale: MAX_SCALE.h5 },
};

export interface HeadingProps extends Omit<TextProps, "size" | "variant" | "weight" | "tone"> {
  level: HeadingLevel;
  weight?: TextWeight;
  tone?: TextTone;
}

export function Heading({ level, weight, className, ...props }: HeadingProps) {
  return <Text role="heading" weight={weight ?? (level <= 2 ? "bold" : "semibold")} maxScale={LEVEL[level].maxScale} className={cn(LEVEL[level].className, className)} {...props} />;
}
