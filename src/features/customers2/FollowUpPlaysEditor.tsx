import { useAppT } from "@/app/i18n";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AFTER_DAYS_OPTIONS, DISCOUNT_OPTIONS, FOLLOW_UP_ACTIONS, PLAY_REASONS } from "@/features/customers/engine";
import { REASON_HINT_KEYS, REASON_KEYS } from "./bookModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";

const ACTION_KEYS = { reminder: "book.fu.plays.action.reminder", discount: "book.fu.plays.action.discount", gift: "book.fu.plays.action.gift" } as const;

export function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-medium text-text-primary">
          {label}
        </Label>
        <p className="text-xs text-text-muted">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

/**
 * Qué se hace con cada motivo de ritmo (reunión con Gilbert del 2026-12-01): qué se le manda, a los cuántos días
 * de entrar al motivo, si sale solo y si pregunta por el pelo o un viaje. Un bloque por motivo, del más leve al
 * más grave, con la escalada de siempre por defecto.
 */
export function PlaysEditor({ plays, onChange }: { plays: FollowUpRulesInput["plays"]; onChange: (plays: FollowUpRulesInput["plays"]) => void }) {
  const t = useAppT();
  const update = (reason: PlayReasonId, patch: Partial<FollowUpPlayInput>) => onChange({ ...plays, [reason]: { ...plays[reason], ...patch } });

  return (
    <div className="flex flex-col gap-3" data-testid="follow-up-plays">
      {PLAY_REASONS.map((reason) => {
        const play = plays[reason];
        return (
          <section key={reason} className="flex flex-col gap-3 rounded-xl border border-border/60 p-3" aria-label={t(REASON_KEYS[reason])} data-testid={`follow-up-play-${reason}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary">{t(REASON_KEYS[reason])}</p>
                <p className="text-xs text-text-muted">{t(REASON_HINT_KEYS[reason])}</p>
              </div>
              {play.auto && <Badge variant="info">{t("book.fu.plays.auto")}</Badge>}
            </div>
            <SegmentedControl
              label={t("book.fu.plays.action")}
              size="sm"
              value={play.action}
              onChange={(value) => update(reason, { action: value as FollowUpPlayInput["action"] })}
              options={FOLLOW_UP_ACTIONS.map((action) => ({ value: action, label: t(ACTION_KEYS[action]) }))}
            />
            {play.action === "discount" && (
              <SegmentedControl
                label={t("book.fu.plays.discount")}
                size="sm"
                value={String(play.discountPct)}
                onChange={(value) => update(reason, { discountPct: Number(value) as FollowUpPlayInput["discountPct"] })}
                options={DISCOUNT_OPTIONS.map((pct) => ({ value: String(pct), label: t("book.fu.plays.discountOption", { count: pct }) }))}
              />
            )}
            <SegmentedControl
              label={t("book.fu.plays.after")}
              size="sm"
              value={String(play.afterDays)}
              onChange={(value) => update(reason, { afterDays: Number(value) as FollowUpPlayInput["afterDays"] })}
              options={AFTER_DAYS_OPTIONS.map((days) => ({ value: String(days), label: days === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: days }) }))}
            />
            <SwitchRow id={`fu-play-auto-${reason}`} label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onChange={(auto) => update(reason, { auto })} />
            <SwitchRow id={`fu-play-context-${reason}`} label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} checked={play.askContext} onChange={(askContext) => update(reason, { askContext })} />
          </section>
        );
      })}
    </div>
  );
}
