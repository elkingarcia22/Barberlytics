import { z } from "zod";

/**
 * La comisión por escala: la usan la pantalla, la app móvil y el backend simulado.
 *
 * - **Desde cero** (`zero`): al llegar a un tramo, su porcentaje vale para toda la venta del ciclo.
 * - **Por tramos** (`progressive`): cada parte de la venta paga el porcentaje del tramo en que cayó.
 *
 * Lo vendido por debajo del primer tramo paga el porcentaje de partida (`base`).
 */

export const scaleModeSchema = z.enum(["zero", "progressive"]);
export type ScaleMode = z.infer<typeof scaleModeSchema>;

export const scaleTierSchema = z.object({ from: z.number(), percent: z.number() });
export type ScaleTier = z.infer<typeof scaleTierSchema>;

/** Cómo comisiona por producto: un porcentaje, un valor por unidad o una escala propia. */
export const productCommissionTypeSchema = z.enum(["percent", "fixed", "scale"]);
export type ProductCommissionType = z.infer<typeof productCommissionTypeSchema>;

const MAX_PERCENT = 100;
const round = (value: number): number => Math.round(value * 100) / 100;

export const sortTiers = (tiers: readonly ScaleTier[]): ScaleTier[] => [...tiers].sort((a, b) => a.from - b.from);

/** El porcentaje del tramo al que llega esa venta. */
export function tierPercent(tiers: readonly ScaleTier[], base: number, sales: number): number {
  return sortTiers(tiers).reduce((percent, tier) => (sales >= tier.from ? tier.percent : percent), base);
}

/** Lo que deja una venta que empieza cuando ya se habían vendido `before`: cada parte, al porcentaje de su tramo. */
export function progressiveCommission(tiers: readonly ScaleTier[], base: number, before: number, amount: number): number {
  const end = before + amount;
  const steps: ScaleTier[] = [{ from: 0, percent: base }, ...sortTiers(tiers)];
  return round(
    steps.reduce((sum, step, index) => {
      const top = steps[index + 1]?.from ?? Number.POSITIVE_INFINITY;
      const part = Math.min(end, top) - Math.max(before, step.from);
      return part > 0 ? sum + (part * step.percent) / 100 : sum;
    }, 0)
  );
}

export type ScaleProblem = "empty" | "repeated" | "invalid";

/** Qué le falta a una escala para poder pagarse, o `null` si está bien. */
export function scaleProblem(tiers: readonly ScaleTier[]): ScaleProblem | null {
  if (tiers.length === 0) return "empty";
  if (tiers.some((tier) => !Number.isFinite(tier.from) || tier.from < 0 || !Number.isFinite(tier.percent) || tier.percent < 0 || tier.percent > MAX_PERCENT)) return "invalid";
  return new Set(tiers.map((tier) => tier.from)).size < tiers.length ? "repeated" : null;
}
