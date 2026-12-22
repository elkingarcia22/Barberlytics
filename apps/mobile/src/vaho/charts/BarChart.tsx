import { singleSpec, type SingleSeriesProps } from "./AreaChart";
import { BarList } from "./BarList";
import { ChartCard } from "./ChartCard";
import { formatNumber } from "./geometry";

export interface BarChartProps extends SingleSeriesProps {
  /** Acostadas. Por defecto, solo cuando los nombres no caben debajo de las barras. */
  horizontal?: boolean;
}

/** Con nombres más largos que esto, debajo de una barra no se leen. */
const MAX_VERTICAL_LABEL = 9;

/** BarChart: comparar una cifra entre pocas categorías. `CartesianChart` de una serie en su tarjeta. */
export function BarChart({ data, seriesName, summary, formatValue = formatNumber, tone, horizontal, ...card }: BarChartProps) {
  const known = data.flatMap((item) => (item.value === null ? [] : [{ label: item.label, value: item.value }]));
  const top = known.reduce<(typeof known)[number] | undefined>((best, item) => (best && best.value >= item.value ? best : item), undefined);
  const headline = summary ?? (top ? `${seriesName}: el máximo es ${formatValue(top.value)}, en ${top.label}` : seriesName);
  // Una barra acostada no puede ir hacia atrás: con negativos, siempre de pie.
  const lies = known.every((item) => item.value >= 0) && (horizontal ?? data.some((item) => item.label.length > MAX_VERTICAL_LABEL));
  if (lies) {
    return (
      <ChartCard {...card} empty={card.empty ?? known.length === 0} description={card.description ?? headline}>
        <BarList items={known.map((item) => ({ id: item.label, ...item }))} formatValue={formatValue} tone={tone} sorted={false} unit={seriesName.toLocaleLowerCase("es")} />
      </ChartCard>
    );
  }
  return <ChartCard {...card} spec={singleSpec({ data, seriesName, formatValue, tone, summary: headline }, "bar")} />;
}
