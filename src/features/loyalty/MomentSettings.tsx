import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { cn } from "@/lib/utils";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility/IconTile";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { MomentDetail } from "@/features/customers2/FollowUpMomentDetail";
import { LOYALTY_MOMENT_IDS, momentIncluded, type LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import { MOMENT_ICON, REASON_TONE, momentSummaryOf } from "@/features/customers2/followUpRulesSummary";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { QuietFields } from "@/features/customers2/FollowUpGeneralTab";
import { SenderField } from "@/features/customers2/FollowUpRuleFields";
import { SettingsBlock, SettingsRow } from "@/components/forms";

type SetRule = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void;

interface MomentSettingsProps {
  rules: FollowUpRulesInput;
  set: SetRule;
  /** El momento abierto como página del cajón; `null`, la lista. */
  open: LoyaltyMomentId | null;
  onOpen: (moment: LoyaltyMomentId) => void;
}

/**
 * «Momentos» en Fidelización › Configurar: la lista de los momentos de fidelidad —gracias por la primera, cumpleaños,
 * aniversario, hito de visitas y algo suyo por vencer— con lo que dice cada regla, y al tocar uno, su regla completa
 * como una página del cajón. Debajo, el horario y la firma de los momentos, propios de Fidelización: el seguimiento
 * tiene los suyos.
 */
export function MomentSettings({ rules, set, open, onOpen }: MomentSettingsProps) {
  const t = useAppT();
  if (open) return <MomentDetail moment={open} rules={rules} set={set} />;
  const active = LOYALTY_MOMENT_IDS.filter((id) => momentIncluded(rules, id)).length;
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="moment-settings">
      <div className="flex items-center gap-2">
        <p className="text-sm text-text-muted">{t("loyalty.moments.settings.hint")}</p>
        <Badge variant="secondary" className="ml-auto shrink-0">
          {t("book.fu.rulesModal.group.active", { active, total: LOYALTY_MOMENT_IDS.length })}
        </Badge>
      </div>
      <ListItemGroup>
        {LOYALTY_MOMENT_IDS.map((id) => (
          <ListItem
            key={id}
            className={cn(!momentIncluded(rules, id) && "opacity-60")}
            leading={<IconTile icon={MOMENT_ICON[id]} tone={REASON_TONE[id]} size="sm" />}
            title={t(REASON_KEYS[id])}
            description={momentSummaryOf(t, rules, id)}
            actions={<ChevronRight className="size-4 text-text-muted" aria-hidden />}
            onClick={() => onOpen(id)}
            data-testid={`moment-row-${id}`}
          />
        ))}
      </ListItemGroup>
      {/* Su propio horario y su firma: no dependen de las reglas del seguimiento. */}
      <SettingsBlock title={t("loyalty.moments.settings.schedule")} hint={t("loyalty.moments.settings.scheduleHint")}>
        <SettingsRow label={t("book.fu.rulesModal.tab.sender")} hint={t("loyalty.moments.settings.senderHint")}>
          <SenderField label={t("book.fu.rulesModal.tab.sender")} hideLabel value={rules.moments.sender} onChange={(sender) => set("moments", { ...rules.moments, sender })} />
        </SettingsRow>
        <QuietFields value={rules.moments.quiet} onChange={(quiet) => set("moments", { ...rules.moments, quiet })} testIdPrefix="moment-quiet" />
      </SettingsBlock>
    </div>
  );
}

