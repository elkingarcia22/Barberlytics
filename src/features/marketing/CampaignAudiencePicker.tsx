import { ListChecks, ListFilter, UsersRound } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { OptionTile } from "@/components/selection";
import { Text } from "@/components/typography";
import type { CampaignAudience } from "./campaigns";

const ICONS = { selected: ListChecks, list: ListFilter, group: UsersRound } as const;

export interface CampaignAudiencePickerProps {
  audiences: readonly CampaignAudience[];
  value: string | null;
  onChange: (id: string) => void;
  error?: string;
}

/**
 * «A quién» de una campaña: los clientes marcados, la lista como está filtrada o un grupo guardado. Los marcados y la
 * lista van uno por uno (los que se ven ahora); un grupo se calcula otra vez al mandar. Sin ninguno, se explica cómo
 * armar uno: a toda la clientela sin mirar no va.
 */
export function CampaignAudiencePicker({ audiences, value, onChange, error }: CampaignAudiencePickerProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <fieldset className="space-y-2" data-testid="campaign-audience">
      <legend className="mb-2 text-sm font-semibold text-text-primary">{t("campaigns.aud.title")}</legend>
      {audiences.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-4" data-testid="campaign-audience-empty">
          <Text size="sm" weight="medium">
            {t("campaigns.aud.noneTitle")}
          </Text>
          <Text size="sm" tone="muted">
            {t("campaigns.aud.noneHint")}
          </Text>
        </div>
      ) : (
        <div className="grid gap-2" role="radiogroup" aria-label={t("campaigns.aud.title")}>
          {audiences.map((audience) => (
            <OptionTile
              key={audience.id}
              selected={audience.id === value}
              onSelect={onChange}
              option={{
                value: audience.id,
                label: audience.label,
                description: audience.description,
                badge: formatNumber(audience.count),
                icon: ICONS[audience.kind],
              }}
            />
          ))}
        </div>
      )}
      {error && (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      )}
    </fieldset>
  );
}
