import { Bell, Eye, Gift, MessageCircleQuestion, Package, Percent, Wallet } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { NumberField } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { OptionTile, SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { AFTER_DAYS_OPTIONS, MAX_AFTER_DAYS, CREDIT_OPTIONS, DISCOUNT_OPTIONS, MAX_CREDIT_AMOUNT, MAX_DISCOUNT_PCT, FOLLOW_UP_ACTIONS, LOST_AFTER_OPTIONS, LOST_CAP_OPTIONS, PLAY_SENDERS, SLIPPING_AFTER_OPTIONS, escalationOf, thresholdsOf } from "@/features/customers/engine";
import { LATE_AT, LEARNING_LATE_DAYS } from "@/features/customers/engine/rules";
import { useMoney } from "@/features/calendar/calendarFormat";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { useGiftCatalog } from "./useFollowUpGift";

type Translate = ReturnType<typeof useAppT>;
type Escalation = FollowUpRulesInput["escalation"];

const ACTION_HINT_KEYS = { reminder: "book.fu.rulesModal.action.reminderHint", discount: "book.fu.rulesModal.action.discountHint", gift: "book.fu.rulesModal.action.giftHint", product: "book.fu.rulesModal.action.productHint", credit: "book.fu.rulesModal.action.creditHint", askWhy: "book.fu.rulesModal.action.askWhyHint" } as const;
const ACTION_ICONS = { reminder: Bell, discount: Percent, gift: Gift, product: Package, credit: Wallet, askWhy: MessageCircleQuestion } as const;
const PLAY_SENDER_KEYS = { inherit: "book.fu.rulesModal.sender.inherit", barber: "book.fu.rules.sender.barber", shop: "book.fu.rules.sender.shop" } as const;
/** Quiénes se pueden dejar fuera de «Por hacer»: los que se están yendo y los perdidos. Tarde y sin segunda visita entran siempre. */
const INCLUDE_KEY = { slipping: "includeSlipping", lost: "includeLost" } as const;
const INCLUDE_HINT = { slipping: "book.fu.rules.includeSlippingHint", lost: "book.fu.rules.includeLostHint" } as const;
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
  onPreview: () => void;
}

/**
 * Todo lo de un motivo en un solo sitio: cuándo entra (y, en los que se puede, si entra), qué se le manda —con el
 * descuento o lo que se regala del catálogo—, cuándo, quién lo firma y si sale solo. La vista previa se abre aparte,
 * con «Ver cómo le llega».
 */
export function PlayDetail({ reason, rules, onPlay, onEscalation, onInclude, onPreview }: PlayDetailProps) {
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
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-text-primary">{t(REASON_KEYS[reason])}</h3>
          <p className="text-sm text-text-secondary">{enterTextOf(t, formatNumber, reason, escalation)}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onPreview} data-testid="follow-up-rules-preview-open">
          <Eye /> {t("book.fu.rulesModal.preview.open")}
        </Button>
      </header>

      <Group title={t("book.fu.rulesModal.section.enter")}>
        {reason === "slipping" && <SegmentedControl className="self-start" size="sm" label={t("book.fu.rulesModal.esc.slipping")} value={String(escalation.slippingAfterLateDays)} onChange={(next) => onEscalation({ slippingAfterLateDays: Number(next) })} options={SLIPPING_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />}
        {reason === "lost" && (
          <>
            <SegmentedControl className="self-start" size="sm" label={t("book.fu.rulesModal.esc.lost")} value={String(escalation.lostAfterLateDays)} onChange={(next) => onEscalation({ lostAfterLateDays: Number(next) })} options={LOST_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
            <SegmentedControl className="w-full sm:w-auto sm:self-start" fullWidth size="sm" label={t("book.fu.rulesModal.esc.cap")} value={String(escalation.lostCapDays)} onChange={(next) => onEscalation({ lostCapDays: Number(next) })} options={LOST_CAP_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
          </>
        )}
        {sampleDay !== null && (
          <p className="text-sm text-text-muted" data-testid={`follow-up-enter-example-${reason}`}>
            {t("book.fu.rulesModal.example", { count: SAMPLE_RHYTHM, label: t(REASON_KEYS[reason]).toLocaleLowerCase(), day: sampleDay })}
          </p>
        )}
        {includeKey ? (
          <SwitchRow label={t("book.fu.rulesModal.include")} hint={t(INCLUDE_HINT[reason as "slipping" | "lost"])} checked={included} onCheckedChange={(value) => onInclude(includeKey, value)} testId="follow-up-play-include" />
        ) : (
          <p className="text-sm text-text-muted">{t("book.fu.rulesModal.alwaysIn")}</p>
        )}
      </Group>

      {/* Si el motivo no entra a «Por hacer», lo demás no aplica: se ve, pero apagado. */}
      <fieldset disabled={!included} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
        <Group title={t("book.fu.plays.action")}>
          <div role="radiogroup" aria-label={t("book.fu.plays.action")} className="grid gap-2 lg:grid-cols-2">
            {FOLLOW_UP_ACTIONS.map((action) => (
              <OptionTile key={action} selected={play.action === action} onSelect={() => onPlay({ action })} option={{ value: action, label: t(FOLLOW_UP_ACTION_KEYS[action]), description: t(ACTION_HINT_KEYS[action]), icon: ACTION_ICONS[action] }} />
            ))}
          </div>
          <ActionDetail play={play} onPlay={onPlay} />
          {(play.action === "gift" || play.action === "product" || play.action === "credit") && <p className="text-xs text-text-muted">{t("book.fu.rulesModal.walletNote")}</p>}
        </Group>

        <Group title={t("book.fu.rulesModal.section.message")}>
          {/* Cuándo y quién firma van en una fila; si no caben, el segundo baja. */}
          <div className="flex flex-wrap items-start gap-x-10 gap-y-5">
            <AfterDaysField value={play.afterDays} onChange={(afterDays) => onPlay({ afterDays })} />
            <SegmentedControl
              className="w-auto max-w-full self-start overflow-x-auto"
              size="sm"
              label={t("book.fu.rulesModal.sender.label")}
              value={play.sender}
              onChange={(value) => onPlay({ sender: value as FollowUpPlayInput["sender"] })}
              options={PLAY_SENDERS.map((id) => ({ value: id, label: id === "inherit" ? t("book.fu.rulesModal.sender.inheritWith", { who: t(PLAY_SENDER_KEYS[rules.sender]).toLocaleLowerCase() }) : t(PLAY_SENDER_KEYS[id]) }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <SwitchRow label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => onPlay({ auto })} testId="follow-up-play-auto" />
            <SwitchRow label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} checked={play.askContext} onCheckedChange={(askContext) => onPlay({ askContext })} testId="follow-up-play-context" />
          </div>
        </Group>
      </fieldset>
    </section>
  );
}

/** Lo que pide cada acción: el porcentaje del descuento, el servicio o el producto que se regala. */
function ActionDetail({ play, onPlay }: { play: FollowUpPlayInput; onPlay: (patch: Partial<FollowUpPlayInput>) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const catalog = useGiftCatalog();
  if (play.action === "discount") {
    return <QuickNumberField id="follow-up-discount" label={t("book.fu.plays.discount")} hint={t("book.fu.rulesModal.discountHint")} value={play.discountPct} min={1} max={MAX_DISCOUNT_PCT} suffix="%" presets={DISCOUNT_OPTIONS} presetLabel={(pct) => t("book.fu.plays.discountOption", { count: pct })} onChange={(discountPct) => onPlay({ discountPct: Math.round(discountPct) })} testId="follow-up-play-discount" />;
  }
  if (play.action === "credit") {
    return <QuickNumberField id="follow-up-credit" label={t("book.fu.rulesModal.credit")} hint={t("book.fu.rulesModal.creditHint")} value={play.creditAmount} min={1} max={MAX_CREDIT_AMOUNT} presets={CREDIT_OPTIONS} presetLabel={formatMoney} onChange={(creditAmount) => onPlay({ creditAmount })} testId="follow-up-play-credit" />;
  }
  if (play.action === "gift") {
    const options = [{ value: "", label: t("book.fu.rulesModal.gift.serviceDefault") }, ...catalog.services.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))];
    return (
      <label className="flex max-w-md flex-col gap-1.5 text-sm font-medium text-text-primary">
        {t("book.fu.rulesModal.gift.service")}
        <SingleSelect options={options} value={play.giftServiceId ?? ""} onValueChange={(value) => onPlay({ giftServiceId: value === "" ? null : value })} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-service" />
      </label>
    );
  }
  if (play.action === "product") {
    return (
      <label className="flex max-w-md flex-col gap-1.5 text-sm font-medium text-text-primary">
        {t("book.fu.rulesModal.gift.product")}
        <SingleSelect options={catalog.products.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))} value={play.giftProductId ?? undefined} onValueChange={(value) => onPlay({ giftProductId: value })} placeholder={t("book.fu.rulesModal.gift.productPlaceholder")} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-product" />
        {play.giftProductId === null && <span className="text-xs font-normal text-text-muted">{t("book.fu.rulesModal.gift.productMissing")}</span>}
      </label>
    );
  }
  return null;
}

/**
 * Un número que se escribe a mano o se toma de un atajo: los días de «Cuándo se manda», el porcentaje del descuento o
 * el saldo a favor. Cada motivo guarda el suyo.
 */
function QuickNumberField({ id, label, hint, value, min, max, suffix, presets, presetLabel, onChange, testId }: { id: string; label: string; hint?: string; value: number; min: number; max: number; suffix?: string; presets: readonly number[]; presetLabel: (value: number) => string; onChange: (value: number) => void; testId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-text-primary" id={`${id}-label`}>
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <NumberField className="w-40" size="sm" min={min} max={max} value={value} onValueChange={(next) => onChange(Math.min(max, Math.max(min, next ?? min)))} suffix={suffix} aria-labelledby={`${id}-label`} data-testid={testId} />
        {presets.map((preset) => (
          <Button key={preset} type="button" size="sm" variant={value === preset ? "secondary" : "ghost"} aria-pressed={value === preset} onClick={() => onChange(preset)}>
            {presetLabel(preset)}
          </Button>
        ))}
      </div>
      {hint && <span className="text-xs text-text-muted">{hint}</span>}
    </div>
  );
}

/** «Cuándo se manda»: los días después de entrar al motivo, del 0 (al entrar) al tope. */
function AfterDaysField({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  const t = useAppT();
  return (
    <QuickNumberField
      id="follow-up-after-days"
      label={t("book.fu.rulesModal.when")}
      hint={value === 0 ? t("book.fu.rulesModal.whenNow") : t("book.fu.rulesModal.whenAfter", { count: value })}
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

/** Un bloque del motivo: título y sus controles, sin otra caja dentro de la tarjeta. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 border-t border-border/60 pt-5">
      <h4 className="text-sm font-semibold text-text-primary">{title}</h4>
      {children}
    </div>
  );
}
