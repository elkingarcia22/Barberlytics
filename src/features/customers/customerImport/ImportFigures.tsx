import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelBox } from "@/components/panel";
import { Text } from "@/components/typography";
import type { ImportCounts } from "../importApi";
import { COUNT_KEYS, COUNT_ORDER } from "./importLabels";

/** Las mismas categorías antes, durante y después de importar: así las cifras de un paso cuadran con las del otro. */
export function ImportFigures({ counts, planned = false }: { counts: ImportCounts; planned?: boolean }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  // «No se pudo guardar» solo sale si pasó.
  const shown = COUNT_ORDER.filter((key) => key !== "failed" || counts.failed > 0);
  return (
    <PanelBox as="ul" divided data-testid="customer-import-figures">
      {shown.map((key) => (
        <li key={key} className="flex items-center justify-between gap-3" data-testid={`customer-import-count-${key}`}>
          <Text weight={key === "inserted" ? "semibold" : undefined}>{t(planned && key === "inserted" ? "customers.import.count.ready" : COUNT_KEYS[key])}</Text>
          <Text tabular weight={key === "inserted" ? "semibold" : undefined}>
            {formatNumber(counts[key])}
          </Text>
        </li>
      ))}
    </PanelBox>
  );
}
