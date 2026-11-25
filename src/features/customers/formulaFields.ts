import type { AppMessageKey } from "@/app/i18n/types";

/**
 * Las fórmulas del cliente: cómo se le hace cada servicio para repetirlo igual, sea corte, barba, color, cejas o un
 * tratamiento. Cada servicio trae sus campos, y cada campo sus opciones para elegir con un toque; si ninguna sirve, se
 * escribe otra. Lo que se guarda es el texto elegido (así una fórmula vieja, de texto libre, se sigue leyendo igual).
 */

export const FORMULA_SERVICES = ["haircut", "beard", "color", "eyebrows", "treatment", "other"] as const;
export type FormulaService = (typeof FORMULA_SERVICES)[number];

/** `single`: una opción (o una escrita); `multi`: varias; `text`: solo se escribe. */
export type FormulaFieldKind = "single" | "multi" | "text";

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
    { key: "tool", kind: "single", options: ["machine", "scissors", "razor", "machineScissors"] },
    { key: "sides", kind: "single", options: ["0", "0.5", "1", "1.5", "2", "3", "4"] },
    { key: "top", kind: "single", options: ["2", "3", "4", "6", "8", "scissors"] },
    { key: "fade", kind: "single", options: ["noFade", "low", "mid", "high", "skin", "taper"] },
    { key: "finish", kind: "single", options: ["textured", "classic", "slickBack", "sidePart", "messy"] },
    { key: "products", kind: "multi", options: ["matteWax", "pomade", "gel", "texturePowder", "spray"] },
  ],
  beard: [
    { key: "beardStyle", kind: "single", options: ["full", "goatee", "circle", "short", "mustache", "shaved"] },
    { key: "beardLength", kind: "single", options: ["0.5", "1", "2", "3", "4", "scissors"] },
    { key: "lines", kind: "single", options: ["razorLine", "machineLine", "natural"] },
    { key: "beardCare", kind: "multi", options: ["hotTowel", "oil", "balm", "beardDye"] },
  ],
  color: [
    { key: "colorService", kind: "single", options: ["fullColor", "highlights", "bleach", "toner", "grayCover"] },
    { key: "shade", kind: "text" },
    { key: "developer", kind: "single", options: ["10 vol", "20 vol", "30 vol", "40 vol"] },
    { key: "processing", kind: "single", options: ["15 min", "20 min", "30 min", "45 min"] },
    { key: "brand", kind: "text" },
  ],
  eyebrows: [
    { key: "browTechnique", kind: "single", options: ["razor", "tweezers", "thread", "wax"] },
    { key: "browShape", kind: "single", options: ["natural", "defined", "slit"] },
  ],
  treatment: [
    { key: "treatmentType", kind: "multi", options: ["facial", "mask", "scrub", "hairHydration", "keratin", "scalpMassage"] },
    { key: "treatmentProduct", kind: "text" },
  ],
  other: [],
};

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
