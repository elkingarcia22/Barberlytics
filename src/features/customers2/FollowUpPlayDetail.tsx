import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { SegmentedControl } from "@/components/selection";
import { AFTER_DAYS_OPTIONS, MAX_AFTER_DAYS, FOLLOW_UP_ACTIONS, LOST_AFTER_OPTIONS, LOST_CAP_OPTIONS, SLIPPING_AFTER_OPTIONS, escalationOf, thresholdsOf } from "@/features/customers/engine";
import { LATE_AT, LEARNING_LATE_DAYS } from "@/features/customers/engine/rules";
import { REASON_KEYS } from "./bookModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { MotiveCard, MotiveHeader, MotiveSendSections } from "./FollowUpMotiveParts";
import { FieldRow, Group, QuickNumberField } from "./FollowUpRuleFields";

type Translate = ReturnType<typeof useAppT>;
type Escalation = FollowUpRulesInput["escalation"];

/** Quiénes se pueden dejar fuera de «Por hacer»: los que se están yendo y los perdidos. Tarde y sin segunda visita entran siempre. */
const INCLUDE_KEY = { slipping: "includeSlipping", lost: "includeLost" } as const;
/** El cliente del ejemplo de «Cuándo entra». */
const SAMPLE_RHYTHM = 21;

/** Cuándo entra cada motivo, con los números del motor (docs/CLIENTES_REDISENO.md §3.4). */
function enterTextOf(t: Translate, formatNumber: (value: number) => string, reason: PlayReasonId, escalation: Escalation): string {
  switch (reason) {
    case "late":
      return t("book.fu.rulesPage.enter.late", { factor: formatNumber(LATE_AT) });
    case "noSecond":
      return t("book.fu.rulesPage.enter.noSecond", { days: LEARNING_LATE_DAYS });
    case "slipping":
      return t("book.fu.rulesPage.enter.slipping", { days: escalation.slippingAfterLateDays });
    case "lost":
      return t("book.fu.rulesPage.enter.lost", { days: escalation.lostAfterLateDays, cap: escalation.lostCapDays });
  }
}

/** El día en que un cliente de ejemplo entra al motivo; `null` para sin segunda visita, que no tiene ritmo. */
function sampleDayOf(reason: PlayReasonId, escalation: Escalation): number | null {
  const limits = thresholdsOf(SAMPLE_RHYTHM, escalationOf(escalation));
  if (reason === "late") return limits.lateAt;
  if (reason === "slipping") return limits.slippingAt !== null && limits.slippingAt < limits.lostAt ? limits.slippingAt : null;
  if (reason === "lost") return limits.lostAt;
  return null;
}

export interface PlayDetailProps {
  reason: PlayReasonId;
  rules: FollowUpRulesInput;
  onPlay: (patch: Partial<FollowUpPlayInput>) => void;
  onEscalation: (patch: Partial<Escalation>) => void;
  onInclude: (key: "includeSlipping" | "includeLost", value: boolean) => void;
}

/**
 * Todo lo de un motivo en un solo sitio: cuándo entra (y, en los que se puede, si entra), qué se le manda —con el
 * descuento o lo que se regala del catálogo—, cuándo, quién lo firma y si sale solo. La vista previa se abre aparte,
 * con «Ver cómo le llega».
 */
export function PlayDetail({ reason, rules, onPlay, onEscalation, onInclude }: PlayDetailProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const play = rules.plays[reason];
  const escalation = rules.escalation;
  const days = (count: number) => t("book.fu.rulesPage.afterShort", { count });
  const sampleDay = sampleDayOf(reason, escalation);
  const includeKey = reason === "slipping" || reason === "lost" ? INCLUDE_KEY[reason] : null;
  const included = includeKey ? rules[includeKey] : true;

  return (
    <MotiveCard label={t(REASON_KEYS[reason])} testId={`follow-up-play-${reason}`}>
      <MotiveHeader
        title={t(REASON_KEYS[reason])}
        enter={enterTextOf(t, formatNumber, reason, escalation)}
        note={
          sampleDay !== null && (
            <p className="text-xs text-text-muted" data-testid={`follow-up-enter-example-${reason}`}>
              {t("book.fu.rulesModal.example", { count: SAMPLE_RHYTHM, label: t(REASON_KEYS[reason]).toLocaleLowerCase(), day: sampleDay })}
            </p>
          )
        }
        include={includeKey ? { checked: included, onChange: (value) => onInclude(includeKey, value) } : null}
        includeTestId="follow-up-play-include"
      />

      {/* Solo los que se pueden mover: cuántos días después de ir tarde y, en los perdidos, el tope. */}
      {(reason === "slipping" || reason === "lost") && (
        <fieldset disabled={!included} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
          <Group title={t("book.fu.rulesModal.section.enter")}>
            {reason === "slipping" && (
              <FieldRow label={t("book.fu.rulesModal.esc.slipping")}>
                <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rulesModal.esc.slipping")} value={String(escalation.slippingAfterLateDays)} onChange={(next) => onEscalation({ slippingAfterLateDays: Number(next) })} options={SLIPPING_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
              </FieldRow>
            )}
            {reason === "lost" && (
              <>
                <FieldRow label={t("book.fu.rulesModal.esc.lost")}>
                  <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rulesModal.esc.lost")} value={String(escalation.lostAfterLateDays)} onChange={(next) => onEscalation({ lostAfterLateDays: Number(next) })} options={LOST_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
                </FieldRow>
                <FieldRow label={t("book.fu.rulesModal.esc.cap")}>
                  <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rulesModal.esc.cap")} value={String(escalation.lostCapDays)} onChange={(next) => onEscalation({ lostCapDays: Number(next) })} options={LOST_CAP_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
                </FieldRow>
              </>
            )}
          </Group>
        </fieldset>
      )}

      {/* Si el motivo no está activo, lo demás no aplica: se ve, pero apagado. */}
      <fieldset disabled={!included} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
        <MotiveSendSections
          rules={rules}
          reason={reason}
          play={play}
          onPlay={onPlay}
          actions={FOLLOW_UP_ACTIONS}
          askContext
          testPrefix="follow-up-play"
          timing={
            <FieldRow label={t("book.fu.rulesModal.when")} hint={play.afterDays === 0 ? t("book.fu.rulesModal.whenNow") : t("book.fu.rulesModal.whenAfter", { count: play.afterDays })}>
              <AfterDaysField value={play.afterDays} onChange={(afterDays) => onPlay({ afterDays })} />
            </FieldRow>
          }
        />
      </fieldset>
    </MotiveCard>
  );
}

/** «Cuándo se manda»: los días después de entrar al motivo, del 0 (al entrar) al tope. */
function AfterDaysField({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  const t = useAppT();
  return (
    <QuickNumberField
      id="follow-up-after-days"
      label={t("book.fu.rulesModal.when")}
      hideLabel
      value={value}
      min={0}
      max={MAX_AFTER_DAYS}
      suffix={t("book.fu.rulesModal.daysSuffix")}
      presets={AFTER_DAYS_OPTIONS}
      presetLabel={(count) => (count === 0 ? t("book.fu.plays.afterNow") : t("book.fu.rulesModal.daysShort", { count }))}
      onChange={(days) => onChange(Math.round(days))}
      testId="follow-up-play-after"
    />
  );
}
