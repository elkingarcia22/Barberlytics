import { useAppT } from "@/app/i18n";
import { SettingsIndex } from "@/components/blocks";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { LOYALTY_MOMENT_IDS, momentIncluded, type LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import { MOMENT_ICON, REASON_TONE } from "@/features/customers2/followUpRulesSummary";
import { momentSummaryOf } from "@/features/customers2/followUpRulesText";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { QuietFields } from "@/features/customers2/FollowUpGeneralTab";
import { SenderField } from "@/features/customers2/FollowUpRuleFields";
import { SettingsBlock, SettingsRow } from "@/components/forms";

type SetRule = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void;

interface MomentSettingsProps {
  rules: FollowUpRulesInput;
  set: SetRule;
  /** Abre la regla del momento como página del cajón. */
  onOpen: (moment: LoyaltyMomentId) => void;
}

/**
 * «Momentos» en Fidelización › Configurar: la lista de los momentos de fidelidad —gracias por la primera, cumpleaños,
 * aniversario, hito de visitas y algo suyo por vencer— con lo que dice cada regla, y al tocar uno, su regla
 * completa como una página del cajón (la pone `LoyaltySettingsDrawer`). Debajo, el horario y la firma de los momentos, propios de Fidelización: el seguimiento
 * tiene los suyos.
 */
export function MomentSettings({ rules, set, onOpen }: MomentSettingsProps) {
  const t = useAppT();
  const active = LOYALTY_MOMENT_IDS.filter((id) => momentIncluded(rules, id)).length;
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="moment-settings">
      <SettingsIndex
        hint={t("loyalty.moments.settings.hint")}
        badge={t("book.fu.rulesModal.group.active", { active, total: LOYALTY_MOMENT_IDS.length })}
        items={LOYALTY_MOMENT_IDS.map((id) => ({ id, icon: MOMENT_ICON[id], tone: REASON_TONE[id], title: t(REASON_KEYS[id]), summary: momentSummaryOf(t, rules, id), off: !momentIncluded(rules, id), testId: `moment-row-${id}` }))}
        onOpen={(id) => onOpen(id as LoyaltyMomentId)}
      />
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

