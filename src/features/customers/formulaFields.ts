import type * as React from "react";
import { Brush } from "@/icons/glyphs/Brush";
import { Ellipsis } from "@/icons/glyphs/Ellipsis";
import { Eye } from "@/icons/glyphs/Eye";
import { Palette } from "@/icons/glyphs/Palette";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import type { AppMessageKey } from "@/app/i18n/types";

/**
 * Las fórmulas del cliente: cómo se le hace cada servicio para repetirlo igual, sea corte, barba, color, cejas o un
 * tratamiento. Cada servicio trae sus campos, y cada campo sus opciones para elegir con un toque; si ninguna sirve, se
 * escribe otra. Lo que se guarda es el texto elegido (así una fórmula vieja, de texto libre, se sigue leyendo igual).
 */

export const FORMULA_SERVICES = ["haircut", "beard", "color", "eyebrows", "treatment", "other"] as const;
export type FormulaService = (typeof FORMULA_SERVICES)[number];

/**
 * Cómo se elige cada campo, para que el panel no sea una sola sopa de chips:
 * - `segmented`: pocas opciones cortas y excluyentes (números, volúmenes, minutos): un control de segmentos.
 * - `select`: una opción de una lista más larga (técnica, degradado, estilo): un desplegable.
 * - `multi`: varias a la vez (productos, cuidados): selección múltiple que deja crear la que falte.
 * - `text`: solo se escribe (el tono de un color, la marca).
 * En `segmented` y `select` siempre hay «Otra…» para escribir lo que no esté.
 */
export type FormulaFieldKind = "segmented" | "select" | "multi" | "text";

export interface FormulaField {
  key: string;
  kind: FormulaFieldKind;
  /** Opciones: una clave de texto, o el valor tal cual cuando no se traduce (números, volúmenes, minutos). */
  options?: readonly string[];
}

/** Las opciones que no se traducen empiezan con un dígito: «1.5», «20 vol», «30 min». */
export const isLiteralOption = (option: string): boolean => /^\d/.test(option);

export const FORMULA_FIELDS: Readonly<Record<FormulaService, readonly FormulaField[]>> = {
  haircut: [
    { key: "tool", kind: "select", options: ["machine", "scissors", "razor", "machineScissors"] },
    { key: "fade", kind: "select", options: ["noFade", "low", "mid", "high", "skin", "taper"] },
    { key: "sides", kind: "segmented", options: ["0", "0.5", "1", "1.5", "2", "3", "4"] },
    { key: "top", kind: "segmented", options: ["2", "3", "4", "6", "8", "scissors"] },
    { key: "finish", kind: "select", options: ["textured", "classic", "slickBack", "sidePart", "messy"] },
    { key: "products", kind: "multi", options: ["matteWax", "pomade", "gel", "texturePowder", "spray"] },
  ],
  beard: [
    { key: "beardStyle", kind: "select", options: ["full", "goatee", "circle", "short", "mustache", "shaved"] },
    { key: "beardLength", kind: "segmented", options: ["0.5", "1", "2", "3", "4", "scissors"] },
    { key: "lines", kind: "segmented", options: ["razorLine", "machineLine", "natural"] },
    { key: "beardCare", kind: "multi", options: ["hotTowel", "oil", "balm", "beardDye"] },
  ],
  color: [
    { key: "colorService", kind: "select", options: ["fullColor", "highlights", "bleach", "toner", "grayCover"] },
    { key: "shade", kind: "text" },
    { key: "developer", kind: "segmented", options: ["10 vol", "20 vol", "30 vol", "40 vol"] },
    { key: "processing", kind: "segmented", options: ["15 min", "20 min", "30 min", "45 min"] },
    { key: "brand", kind: "text" },
  ],
  eyebrows: [
    { key: "browTechnique", kind: "segmented", options: ["razor", "tweezers", "thread", "wax"] },
    { key: "browShape", kind: "segmented", options: ["natural", "defined", "slit"] },
  ],
  treatment: [
    { key: "treatmentType", kind: "multi", options: ["facial", "mask", "scrub", "hairHydration", "keratin", "scalpMassage"] },
    { key: "treatmentProduct", kind: "text" },
  ],
  other: [],
};

/** El icono de cada servicio: el de las tarjetas para elegirlo y el de sus campos en la ficha. */
export const SERVICE_ICONS: Readonly<Record<FormulaService, React.ComponentType<{ className?: string }>>> = { haircut: Scissors, beard: Brush, color: Palette, eyebrows: Eye, treatment: Sparkles, other: Ellipsis };

export const SERVICE_KEYS: Readonly<Record<FormulaService, AppMessageKey>> = {
  haircut: "customers.formula.service.haircut",
  beard: "customers.formula.service.beard",
  color: "customers.formula.service.color",
  eyebrows: "customers.formula.service.eyebrows",
  treatment: "customers.formula.service.treatment",
  other: "customers.formula.service.other",
};

/** La etiqueta de un campo; incluye los de las fórmulas viejas de texto libre (números, barba). */
export const fieldLabelKey = (key: string): AppMessageKey => `customers.formula.field.${key}` as AppMessageKey;
export const optionLabelKey = (option: string): AppMessageKey => `customers.formula.option.${option}` as AppMessageKey;

/** Los valores de un campo de varias opciones, separados como se guardan. */
export const MULTI_SEPARATOR = ", ";
export const splitMulti = (value: string): string[] => value.split(MULTI_SEPARATOR).map((part) => part.trim()).filter(Boolean);
