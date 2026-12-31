import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { PanelBox } from "@/components/panel";
import { Text } from "@/components/typography";

type FigureId = "inserted" | "newClients" | "knownClients" | "withoutClient" | "duplicated" | "invalid" | "failed";
const FIGURE_KEYS: Readonly<Record<FigureId, AppMessageKey>> = {
  inserted: "transactions.import.count.inserted",
  newClients: "transactions.import.count.newClients",
  knownClients: "transactions.import.count.knownClients",
  withoutClient: "transactions.import.count.withoutClient",
  duplicated: "transactions.import.count.duplicated",
  invalid: "transactions.import.count.invalid",
  failed: "transactions.import.count.failed",
};

/** Las cifras de la revisión y del resumen, con los mismos nombres en los dos. */
export function SalesFigures({ figures }: { figures: readonly { id: FigureId; value: number }[] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <PanelBox as="ul" divided data-testid="sales-import-figures">
      {figures.map(({ id, value }) => (
        <li key={id} className="flex items-center justify-between gap-3" data-testid={`sales-import-count-${id}`}>
          <Text weight={id === "inserted" ? "semibold" : undefined}>{t(FIGURE_KEYS[id])}</Text>
          <Text tabular weight={id === "inserted" ? "semibold" : undefined}>
            {formatNumber(value)}
          </Text>
        </li>
      ))}
    </PanelBox>
  );
}
