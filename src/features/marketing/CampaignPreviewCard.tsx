import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { Text } from "@/components/typography";
import type { CampaignPreview, ExcludedCounts } from "./campaigns";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };
const EXCLUDED_KEYS: Readonly<Record<keyof ExcludedCounts, AppMessageKey>> = {
  noConsent: "campaigns.excluded.noConsent",
  noPhone: "campaigns.excluded.noPhone",
  promoCap: "campaigns.excluded.promoCap",
  blocked: "campaigns.excluded.blocked",
};

/**
 * Lo que va a pasar antes de mandar: a cuántos de los elegidos sí les llega, a quiénes no y por qué, cómo lo lee un
 * cliente, lo que costaría y cuándo empieza a salir. `fresh` en falso: se está recalculando tras un cambio.
 */
export function CampaignPreviewCard({ data, fresh }: { data: CampaignPreview; fresh: boolean }) {
  const t = useAppT();
  const { formatDate, current } = useLocale();
  const money = new Intl.NumberFormat(current.intl, { style: "currency", currency: data.cost.currency, minimumFractionDigits: 2 }).format(data.cost.amount);
  return (
    <section className={fresh ? "space-y-4 rounded-2xl border border-border/60 bg-surface-subtle p-4" : "space-y-4 rounded-2xl border border-dashed border-border p-4 opacity-60"} aria-label={t("campaigns.preview")} data-testid="campaign-preview-card">
      {!fresh && <Text size="sm" tone="muted">{t("campaigns.stale")}</Text>}
      <dl className="grid grid-cols-3 gap-3 text-center">
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.audience")}</dt>
          <dd className="text-lg font-semibold tabular-nums">{data.audience}</dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.eligible")}</dt>
          <dd className="text-lg font-semibold tabular-nums text-status-positive" data-testid="campaign-eligible">
            {data.eligible}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.cost")}</dt>
          <dd className="text-lg font-semibold tabular-nums" data-testid="campaign-cost">
            {money}
          </dd>
        </div>
      </dl>
      <ul className="space-y-1 text-sm">
        {(Object.keys(EXCLUDED_KEYS) as (keyof ExcludedCounts)[])
          .filter((key) => data.excluded[key] > 0)
          .map((key) => (
            <li key={key} className="flex justify-between gap-3 text-text-secondary">
              <span>{t(EXCLUDED_KEYS[key])}</span>
              <span className="tabular-nums">{data.excluded[key]}</span>
            </li>
          ))}
      </ul>
      {data.sample && (
        <figure className="space-y-1">
          <figcaption className="text-xs text-text-muted">{t("campaigns.sampleFor", { name: data.sample.name })}</figcaption>
          <blockquote className="whitespace-pre-line rounded-2xl rounded-tl-sm bg-surface px-4 py-3 text-sm text-text-primary shadow-card" data-testid="campaign-sample">
            {data.sample.text}
          </blockquote>
        </figure>
      )}
      <Text size="xs" tone="muted">
        {[data.firstSendAt ? t("campaigns.firstSend", { when: formatDate(new Date(data.firstSendAt), WHEN) }) : null, t("campaigns.costNote")].filter(Boolean).join(" ")}
      </Text>
    </section>
  );
}
