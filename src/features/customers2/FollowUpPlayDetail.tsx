import { Plus } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { AFTER_DAYS_OPTIONS, MAX_AFTER_DAYS, FOLLOW_UP_ACTIONS, LOST_AFTER_OPTIONS, LOST_CAP_OPTIONS, SLIPPING_AFTER_OPTIONS, escalationOf, thresholdsOf } from "@/features/customers/engine";
import { LATE_AT, LEARNING_LATE_DAYS } from "@/features/customers/engine/rules";
import { REASON_KEYS } from "./bookModel";
import type { FollowUpPlayInput, FollowUpRulesInput, OfferStepInput, PlayReasonId } from "./followUpTypes";
import { FollowUpMessageSection } from "./FollowUpMessageCard";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { ActionPicker, FieldRow, Group, OfferStepField, QuickNumberField, SenderField } from "./FollowUpRuleFields";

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
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border/60 bg-surface p-card" aria-label={t(REASON_KEYS[reason])} data-testid={`follow-up-play-${reason}`}>
      {/* Cabecera: qué es y cuándo entra, con el ejemplo; a la derecha, si entra a «Por hacer». */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-text-primary">{t(REASON_KEYS[reason])}</h3>
          <p className="text-sm text-text-secondary">{enterTextOf(t, formatNumber, reason, escalation)}</p>
          {sampleDay !== null && (
            <p className="text-xs text-text-muted" data-testid={`follow-up-enter-example-${reason}`}>
              {t("book.fu.rulesModal.example", { count: SAMPLE_RHYTHM, label: t(REASON_KEYS[reason]).toLocaleLowerCase(), day: sampleDay })}
            </p>
          )}
        </div>
        {includeKey ? (
          <label className="flex shrink-0 items-center gap-3 text-sm font-medium text-text-primary">
            {t("book.fu.rulesModal.include")}
            <Switch checked={included} onCheckedChange={(value) => onInclude(includeKey, value)} data-testid="follow-up-play-include" />
          </label>
        ) : (
          <Badge variant="outline" className="shrink-0">
            {t("book.fu.rulesModal.alwaysInShort")}
          </Badge>
        )}
      </header>

      {/* Solo los que se pueden mover: cuántos días después de ir tarde y, en los perdidos, el tope. */}
      {(reason === "slipping" || reason === "lost") && (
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
      )}

      {/* Si el motivo no entra a «Por hacer», lo demás no aplica: se ve, pero apagado. */}
      <fieldset disabled={!included} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
        <Group title={t("book.fu.plays.action")}>
          <ActionPicker play={play} onPlay={onPlay} actions={FOLLOW_UP_ACTIONS} />
          <FieldRow label={t("book.fu.rulesModal.message.title")}>
            <FollowUpMessageSection rules={rules} reason={reason} onMessage={(message) => onPlay({ message })} />
          </FieldRow>
        </Group>

        <EscalationGroup play={play} attempts={rules.attemptsBeforeCall} onPlay={onPlay} />

        <Group title={t("book.fu.rulesModal.section.message")}>
          <FieldRow label={t("book.fu.rulesModal.when")} hint={play.afterDays === 0 ? t("book.fu.rulesModal.whenNow") : t("book.fu.rulesModal.whenAfter", { count: play.afterDays })}>
            <AfterDaysField value={play.afterDays} onChange={(afterDays) => onPlay({ afterDays })} />
          </FieldRow>
          <FieldRow label={t("book.fu.rulesModal.sender.label")}>
            <SenderField hideLabel label={t("book.fu.rulesModal.sender.label")} value={play.sender === "inherit" ? rules.sender : play.sender} onChange={(sender) => onPlay({ sender })} />
          </FieldRow>
          <div className="flex flex-col gap-2 pt-2">
            <SwitchRow label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => onPlay({ auto })} testId="follow-up-play-auto" />
            <SwitchRow label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} checked={play.askContext} onCheckedChange={(askContext) => onPlay({ askContext })} testId="follow-up-play-context" />
          </div>
        </Group>
      </fieldset>
    </section>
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

/** El escalón que se propone al sumar uno: un paso más fuerte que lo último que lleva. */
function nextStepOf(last: OfferStepInput): OfferStepInput {
  if (last.action === "discount") return { ...last, discountPct: Math.min(100, last.discountPct + 5) };
  if (last.action === "reminder" || last.action === "askWhy") return { ...last, action: "discount", discountPct: 10 };
  return { ...last, action: "gift" };
}

/**
 * «Si no responde»: lo que lleva el 2.º y el 3.º mensaje si no vuelve. Cuántos caben lo dice «Mensajes sin respuesta
 * antes de llamar» (General); pasados esos, se le llama.
 */
function EscalationGroup({ play, attempts, onPlay }: { play: FollowUpPlayInput; attempts: number; onPlay: (patch: Partial<FollowUpPlayInput>) => void }) {
  const t = useAppT();
  const room = Math.max(0, attempts - 1);
  const steps = play.nextOffers.slice(0, room);
  const setStep = (index: number, patch: Partial<OfferStepInput>) => onPlay({ nextOffers: play.nextOffers.map((step, at) => (at === index ? { ...step, ...patch } : step)) });
  const removeStep = (index: number) => onPlay({ nextOffers: play.nextOffers.filter((_, at) => at !== index) });
  const addStep = () => onPlay({ nextOffers: [...steps, nextStepOf(steps[steps.length - 1] ?? play)] });
  // Encendido es «tiene al menos un escalón»: apagarlo los quita y todos los mensajes llevan lo mismo.
  const on = steps.length > 0;
  const toggle = (value: boolean) => onPlay({ nextOffers: value ? [nextStepOf(play)] : [] });
  const hint = room === 0 ? t("book.fu.rulesModal.escalate.noRoom") : on ? t("book.fu.rulesModal.escalate.hint", { count: attempts }) : t("book.fu.rulesModal.escalate.off");
  return (
    <Group title={t("book.fu.rulesModal.escalate.title")} hint={hint} action={<Switch checked={on} disabled={room === 0} onCheckedChange={toggle} aria-label={t("book.fu.rulesModal.escalate.title")} data-testid="follow-up-escalate-toggle" />}>
      {steps.map((step, index) => (
        <OfferStepField key={index} label={t("book.fu.rulesModal.escalate.step", { count: index + 2 })} step={step} onChange={(patch) => setStep(index, patch)} onRemove={() => removeStep(index)} actions={FOLLOW_UP_ACTIONS} testId={`follow-up-escalate-${index + 2}`} />
      ))}
      {on && steps.length < room && (
        <FieldRow label="">
          <Button type="button" variant="outline" size="sm" onClick={addStep} data-testid="follow-up-escalate-add">
            <Plus /> {t("book.fu.rulesModal.escalate.add", { count: steps.length + 2 })}
          </Button>
        </FieldRow>
      )}
    </Group>
  );
}
