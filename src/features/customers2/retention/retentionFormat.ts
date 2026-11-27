import * as React from "react";
import { useLocale } from "@/i18n";
import { goldCss } from "@/components/charts";
import type { TodayReason } from "../bookModel";
import type { BookConditionKind } from "../types";

/** Lo que abre una cifra: una o varias listas de personas y, si aplica, adónde llevarlas. */
export interface Drill {
  title: string;
  description?: string;
  groups: readonly { label: string; ids: readonly string[] }[];
  /** Si se atienden en Seguimiento, con qué motivo se abre. */
  followUp?: TodayReason | null;
  /** La consulta de la lista de Clientes que muestra a los mismos (sin el `?`). */
  listQuery?: string | null;
}

export type OpenDrill = (drill: Drill) => void;

/**
 * El color de cada condición, el mismo de «Su ritmo y lo que viene» en la ficha: la escala dorada de a tiempo a se va
 * y el rojo de perdido. «Aprendiendo su ritmo» va en gris: todavía no se sabe.
 */
export const CONDITION_COLOR: Readonly<Record<BookConditionKind, string>> = {
  onRhythm: goldCss(1),
  due: goldCss(0),
  learning: "color-mix(in srgb, var(--color-text-muted) 55%, transparent)",
  late: goldCss(2),
  slipping: goldCss(3),
  lost: "var(--color-negative)",
};

/** Un porcentaje con su signo, con un decimal como mucho; `null` se lee «—». */
export function usePercent(): (value: number | null) => string {
  const { formatNumber } = useLocale();
  return React.useCallback((value: number | null) => (value === null ? "—" : `${formatNumber(value, { maximumFractionDigits: 1 })} %`), [formatNumber]);
}

