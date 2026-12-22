import type { ChartSpec, ChartTone } from "@/lib/charts/spec";

import { ChartCard, type ChartCardProps } from "./ChartCard";
import { formatNumber } from "./geometry";

export interface ChartDatum {
  label: string;
  /** `null`: sin dato (cerrado), no cero. */
  value: number | null;
}

export interface SingleSeriesProps extends Omit<ChartCardProps, "spec" | "children" | "loadingShape"> {
  data: readonly ChartDatum[];
  /** Qué se mide: «Ventas». */
  seriesName: string;
  /** El titular: «Las ventas subieron 12 %». Sin él, dice el último dato (o el más alto, en barras). */
  summary?: string;
  formatValue?: (value: number) => string;
  tone?: ChartTone;
}

export const lastOf = (data: readonly ChartDatum[]): ChartDatum | undefined => data.filter((item) => item.value !== null).at(-1);

export function singleSpec({ data, seriesName, formatValue, tone, summary }: Pick<SingleSeriesProps, "data" | "seriesName" | "formatValue" | "tone"> & { summary: string }, kind: "area" | "bar"): ChartSpec {
  return { categories: data.map((item) => item.label), series: [{ id: "value", label: seriesName, kind, tone, values: data.map((item) => item.value) }], summary, formatValue };
}

/** AreaChart: cómo cambia una cifra con el tiempo. `CartesianChart` de una serie en su tarjeta. */
export function AreaChart({ data, seriesName, summary, formatValue = formatNumber, tone, ...card }: SingleSeriesProps) {
  const last = lastOf(data);
  const headline = summary ?? (last ? `${seriesName}: ${formatValue(last.value ?? 0)} en ${last.label}` : seriesName);
  return <ChartCard {...card} loadingShape="line" spec={singleSpec({ data, seriesName, formatValue, tone, summary: headline }, "area")} />;
}
