import { View } from "react-native";

import { MetricCard, type MetricCardProps } from "~/vaho/charts/MetricCard";
import { LARGE_TEXT_SCALE, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Una cifra de la fila. Mientras carga basta con el título. */
export type MetricRowItem = Omit<MetricCardProps, "value" | "loading" | "className"> & { value?: MetricCardProps["value"] };

export interface MetricRowProps {
  /** Qué cuentan juntas estas cifras, para el lector. */
  label: string;
  /** Una que no toca (`false`: no hay permiso para ver el dinero) se salta y la fila se reacomoda. */
  items: readonly (MetricRowItem | false | null | undefined)[];
  loading?: boolean;
}

/**
 * MetricRow: las cifras de una pantalla, de dos en dos. Si son impares, la primera ocupa la fila entera. Con
 * letra grande o con una gráfica al lado, una por fila. Sin carrusel: escondería cifras sin avisar.
 */
export function MetricRow({ label, items, loading = false }: MetricRowProps) {
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  const shown = items.filter((item): item is MetricRowItem => Boolean(item));
  if (shown.length === 0) return null;
  const single = largeText || shown.some((item) => item.chart && item.chartPlacement !== "bottom");
  const odd = shown.length % 2 === 1;
  return (
    <View role="group" accessibilityLabel={label} className="flex-row flex-wrap justify-between gap-y-3">
      {shown.map(({ value = null, ...item }, index) => (
        <View key={item.label} className={cn(single || (odd && index === 0) ? "w-full" : "w-[48.3%]")}>
          <MetricCard {...item} value={value} loading={loading} />
        </View>
      ))}
    </View>
  );
}
