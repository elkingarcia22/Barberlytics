import { Copy } from "@/icons/glyphs/Copy";
import { Plus } from "@/icons/glyphs/Plus";
import { Scissors } from "@/icons/glyphs/Scissors";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { Text } from "@/components/typography";
import { MultiSelect } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PanelField } from "@/components/panel";
import { InfoCard } from "@/features/team/teamShared";
import { formulaLine, useSetTags, useTagCatalog } from "./loyalty";
import type { CustomerDetail } from "./types";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const MAX_TAGS = 12;
const MAX_TAG_LENGTH = 24;

/** El último corte: la fórmula en una línea y sus fotos, para repetirlo igual. */
export function LastCutCard({ customer, onOpenCuts }: { customer: CustomerDetail; onOpenCuts: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const cut = customer.lastCut;
  return (
    <InfoCard
      title={t("customers.cuts.last")}
      actions={
        <Button size="xs" variant="ghost" onClick={onOpenCuts} data-testid="customer-last-cut-open">
          {cut ? t("customers.overview.seeAll") : <><Plus /> {t("customers.cuts.add")}</>}
        </Button>
      }
    >
      {cut ? (
        <div className="space-y-3" data-testid="customer-last-cut">
          <div className="flex items-start gap-2">
            <Scissors className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden />
            <span className="flex flex-col">
              <Text weight="medium">{formulaLine(cut.formula) || cut.formula.notes || t("customers.cuts.photosOnly")}</Text>
              <Text size="xs" tone="muted">
                {[formatDate(new Date(`${cut.date}T12:00:00`), DATE), cut.barber].filter(Boolean).join(" · ")}
              </Text>
            </span>
          </div>
          {cut.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {cut.photos.slice(0, 3).map((photo, index) => (
                <img key={index} src={photo} alt={t("customers.cuts.photoAlt", { index: index + 1 })} className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
              ))}
            </div>
          )}
        </div>
      ) : (
        <Text variant="muted">{t("customers.cuts.emptyHint")}</Text>
      )}
    </InfoCard>
  );
}

/** Las etiquetas del cliente: se quitan con su ✕ y se suman escribiendo (con las que ya existen como sugerencia). */
export function CustomerTags({ customer, canEdit }: { customer: CustomerDetail; canEdit: boolean }) {
  const t = useAppT();
  const save = useSetTags(customer.id);
  const catalog = useTagCatalog();
  const tags = customer.tags;
  const update = (next: string[]) => save.mutate(next.slice(0, MAX_TAGS), { onError: (error) => toast.error(describeError(error).description) });
  // Las del catálogo de la barbería y las suyas (una propia puede no estar aún en el catálogo).
  const names = Array.from(new Set([...(catalog.data?.items ?? []).map((item) => item.name), ...tags]));
  const options = names.map((name) => ({ value: name, label: name }));
  const normalize = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH) || null;

  return (
    <InfoCard title={t("customers.tags.title")} description={t("customers.tags.hint")}>
      {canEdit ? (
        <MultiSelect
          options={options}
          value={tags}
          onValueChange={update}
          onCreate={normalize}
          createLabel={(text) => t("customers.tags.create", { tag: text })}
          placeholder={t("customers.tags.placeholder")}
          searchPlaceholder={t("customers.tags.search")}
          emptyMessage={t("customers.tags.empty")}
          ariaLabel={t("customers.tags.add")}
          disabled={save.isPending}
          data-testid="customer-tag-input"
        />
      ) : (
        <div className="flex flex-wrap gap-1.5" data-testid="customer-tags">
          {tags.length === 0 && <Text variant="muted">{t("customers.tags.empty")}</Text>}
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </InfoCard>
  );
}

/** Su código de referido (para compartir), quién lo trajo y a cuántos trajo. */
export function ReferralCard({ customer, formatMoney, showMoney }: { customer: CustomerDetail; formatMoney: (value: number) => string; showMoney: boolean }) {
  const t = useAppT();
  const referral = customer.referral;
  if (!referral) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t("customers.referral.shareText", { code: referral.code }));
      toast.success(t("customers.referral.copied"));
    } catch {
      toast.error(t("customers.referral.copyFailed"));
    }
  };
  return (
    <InfoCard
      title={t("customers.referral.title")}
      actions={
        <Button size="xs" variant="outline" onClick={() => void copy()} data-testid="customer-referral-copy">
          <Copy /> {t("customers.referral.copy")}
        </Button>
      }
    >
      {/* Sus datos como campos del panel (los de la cita): su código, a cuántos trajo y quién lo trajo. */}
      <div className="grid gap-2 sm:grid-cols-2">
        <PanelField eyebrow={t("customers.referral.code")} value={referral.code} icon="ticket" testId="customer-referral-code" />
        <PanelField
          eyebrow={t("customers.referral.brought")}
          value={t("customers.referral.broughtCount", { count: referral.referred })}
          detail={showMoney && referral.earned > 0 ? t("customers.referral.earned", { amount: formatMoney(referral.earned) }) : undefined}
          icon="users"
        />
        {referral.referredBy && (
          <div className="sm:col-span-2">
            <PanelField eyebrow={t("customers.referral.referredBy")} value={referral.referredBy.name} icon="userAdd" round />
          </div>
        )}
      </div>
    </InfoCard>
  );
}
