import { z } from "zod";
import { FORMULA_FIELDS, FORMULA_SERVICES } from "./formulaFields";

/**
 * Lo que la barbería recuerda y premia de cada cliente (docs/API_CONTRACT.md, «Clientes › Cortes, etiquetas y
 * referidos»): la fórmula y las fotos de cada corte, sus etiquetas y su código de referido.
 */

export const CUSTOMER_SOURCES = ["instagram", "google", "facebook", "tiktok", "referral", "walkin", "other"] as const;
export const customerSourceSchema = z.enum(CUSTOMER_SOURCES);
export type CustomerSource = z.infer<typeof customerSourceSchema>;

/** Lo que traían las fórmulas viejas (solo cortes, texto libre): se leen como una fórmula de corte. */
const LEGACY_FORMULA_KEYS = ["tool", "guard", "fade", "beard", "products"] as const;

/**
 * Una fórmula: el servicio, sus campos (texto elegido o escrito, por clave) y una nota. Las guardadas con el formato
 * viejo de cortes se convierten al leerlas, sin migrar nada.
 */
export const cutFormulaSchema = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== "object" || "fields" in raw) return raw;
    const record = raw as Record<string, unknown>;
    const fields = Object.fromEntries(LEGACY_FORMULA_KEYS.flatMap((key) => (typeof record[key] === "string" && record[key].trim() ? [[key, record[key]]] : [])));
    return { service: "haircut", fields, notes: typeof record.notes === "string" ? record.notes : "" };
  },
  z.object({ service: z.enum(FORMULA_SERVICES).catch("other"), fields: z.record(z.string(), z.string()), notes: z.string() })
);
export type CutFormula = z.infer<typeof cutFormulaSchema>;

export const cutRecordSchema = z.object({
  id: z.string(),
  date: z.string(),
  appointmentId: z.string().nullable(),
  barberId: z.string().nullable(),
  barber: z.string().nullable().optional(),
  formula: cutFormulaSchema,
  photos: z.array(z.string()),
  createdAt: z.string(),
  by: z.string(),
});
export type CutRecord = z.infer<typeof cutRecordSchema>;

export const referralSummarySchema = z.object({
  code: z.string(),
  referredBy: z.object({ id: z.string(), name: z.string() }).nullable(),
  referred: z.number(),
  rewarded: z.number(),
  earned: z.number(),
});
export type ReferralSummary = z.infer<typeof referralSummarySchema>;

export const EMPTY_FORMULA: CutFormula = { service: "haircut", fields: {}, notes: "" };

/** «Máquina · 1 · Bajo · Cera mate»: los campos de la fórmula en una línea. */
/** Dónde va un campo viejo entre los nuevos del corte: los números de guarda, con los de los lados. */
const LEGACY_POSITION: Readonly<Record<string, string>> = { guard: "sides" };

export function formulaLine(formula: CutFormula): string {
  // En el orden de los campos del servicio; los que no son suyos (de una fórmula vieja), al final.
  const order = FORMULA_FIELDS[formula.service].map((field) => field.key);
  const rank = (key: string) => {
    const at = order.indexOf(LEGACY_POSITION[key] ?? key);
    return at === -1 ? order.length : at;
  };
  return Object.entries(formula.fields)
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([, part]) => part.trim())
    .filter(Boolean)
    .join(" · ");
}
