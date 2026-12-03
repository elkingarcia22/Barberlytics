import * as React from "react";
import { useAppT } from "@/app/i18n";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AFTER_DAYS_OPTIONS, MAX_AFTER_DAYS, QUIET_HOURS } from "@/features/customers/engine";
import { SettingsCard } from "@/features/settings/SettingsFormParts";
import { alignAll, differingCount, setDefault, type DefaultField } from "./followUpDefaults";
import type { FollowUpRulesInput } from "./followUpTypes";
import { QuickNumberField, SenderField } from "./FollowUpRuleFields";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;
/** Lunes primero, como se lee la semana; el número es el del motor (0 = domingo). */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
const DAY_SHORT_KEYS = { 0: "book.fu.rulesModal.quiet.short.0", 1: "book.fu.rulesModal.quiet.short.1", 2: "book.fu.rulesModal.quiet.short.2", 3: "book.fu.rulesModal.quiet.short.3", 4: "book.fu.rulesModal.quiet.short.4", 5: "book.fu.rulesModal.quiet.short.5", 6: "book.fu.rulesModal.quiet.short.6" } as const;
const DAY_KEYS = { 0: "book.fu.rulesModal.quiet.day.0", 1: "book.fu.rulesModal.quiet.day.1", 2: "book.fu.rulesModal.quiet.day.2", 3: "book.fu.rulesModal.quiet.day.3", 4: "book.fu.rulesModal.quiet.day.4", 5: "book.fu.rulesModal.quiet.day.5", 6: "book.fu.rulesModal.quiet.day.6" } as const;
const HOUR_OPTIONS = Array.from({ length: QUIET_HOURS.max - QUIET_HOURS.min + 1 }, (_, index) => QUIET_HOURS.min + index);
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

type Update = (update: (rules: FollowUpRulesInput) => FollowUpRulesInput) => void;
type SetRule = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void;

/**
 * «General»: los ajustes globales de todo el seguimiento, como una página de ajustes. Arriba, lo que llevan los motivos
 * por defecto (quién firma, si sale solo, cuándo se manda, si deja decir «aún no»): cambiarlo aquí lo cambia en los
 * motivos que no tienen el suyo, y cada fila dice cuántos lo tienen, con «Igualar». Debajo, cuándo se escribe, cada
 * cuánto y cómo se mide.
 */
export function FollowUpGeneralTab({ rules, set, update }: { rules: FollowUpRulesInput; set: SetRule; update: Update }) {
  const t = useAppT();
  const change = <F extends DefaultField>(field: F) => (value: unknown) => update((current) => setDefault(current, field, value as never));
  return (
    <div className="mx-auto flex w-full max-w-narrow flex-col gap-6" data-testid="follow-up-rules-general">
      <SettingsCard title={t("book.fu.rulesModal.defaults.title")} description={t("book.fu.rulesModal.defaults.hint")}>
        <Rows>
          <DefaultRow field="sender" rules={rules} update={update} label={t("book.fu.rulesModal.tab.sender")} hint={t("book.fu.rulesModal.defaults.senderHint")}>
            <SenderField label={t("book.fu.rulesModal.tab.sender")} hideLabel value={rules.sender} onChange={change("sender")} />
          </DefaultRow>
          <DefaultRow field="auto" rules={rules} update={update} label={t("book.fu.rulesModal.defaults.auto")} hint={t("book.fu.rulesModal.defaults.autoHint")}>
            <SegmentedControl
              className="w-auto self-start"
              size="sm"
              ariaLabel={t("book.fu.rulesModal.defaults.auto")}
              value={rules.defaults.auto ? "auto" : "manual"}
              onChange={(value) => change("auto")(value === "auto")}
              options={[
                { value: "manual", label: t("book.fu.rulesModal.chip.manual") },
                { value: "auto", label: t("book.fu.rulesModal.chip.auto") },
              ]}
            />
          </DefaultRow>
          <DefaultRow field="afterDays" rules={rules} update={update} label={t("book.fu.rulesModal.when")} hint={t("book.fu.rulesModal.defaults.whenHint")}>
            <QuickNumberField id="follow-up-default-after" hideLabel label={t("book.fu.rulesModal.when")} value={rules.defaults.afterDays} min={0} max={MAX_AFTER_DAYS} suffix={t("book.fu.rulesModal.daysSuffix")} presets={AFTER_DAYS_OPTIONS} presetLabel={(count) => (count === 0 ? t("book.fu.plays.afterNow") : t("book.fu.rulesModal.daysShort", { count }))} onChange={(days) => change("afterDays")(Math.round(days))} testId="follow-up-default-after" />
          </DefaultRow>
          <DefaultRow field="askContext" rules={rules} update={update} label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")}>
            <Switch checked={rules.defaults.askContext} onCheckedChange={change("askContext")} aria-label={t("book.fu.plays.askContext")} data-testid="follow-up-default-context" />
          </DefaultRow>
        </Rows>
      </SettingsCard>

      <SettingsCard title={t("book.fu.rulesModal.quiet.title")} description={t("book.fu.rulesModal.quiet.hint")}>
        <Rows>
          <Row label={t("book.fu.rulesModal.quiet.days")} hint={t("book.fu.rulesModal.quiet.legal")}>
            <ToggleGroup
              type="multiple"
              variant="outline"
              size="sm"
              aria-label={t("book.fu.rulesModal.quiet.days")}
              value={WEEK_ORDER.filter((day) => !rules.quiet.offDays.includes(day)).map(String)}
              // Siempre queda al menos un día con mensajes.
              onValueChange={(value: string[]) => value.length > 0 && set("quiet", { ...rules.quiet, offDays: WEEK_ORDER.filter((day) => !value.includes(String(day))).sort((a, b) => a - b) })}
              data-testid="follow-up-quiet-days"
            >
              {WEEK_ORDER.map((day) => (
                <ToggleGroupItem key={day} value={String(day)} aria-label={t(DAY_KEYS[day])} className="min-w-10">
                  {t(DAY_SHORT_KEYS[day])}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Row>
          <Row label={t("book.fu.rulesModal.quiet.hours")}>
            <div className="flex items-center gap-2">
              <SingleSelect className="w-28" aria-label={t("book.fu.rulesModal.quiet.from")} options={HOUR_OPTIONS.filter((hour) => hour < rules.quiet.toHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(rules.quiet.fromHour)} onValueChange={(value) => set("quiet", { ...rules.quiet, fromHour: Number(value) })} data-testid="follow-up-quiet-from" />
              <span className="text-sm text-text-muted">{t("book.fu.rulesModal.quiet.until")}</span>
              <SingleSelect className="w-28" aria-label={t("book.fu.rulesModal.quiet.to")} options={HOUR_OPTIONS.filter((hour) => hour > rules.quiet.fromHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(rules.quiet.toHour)} onValueChange={(value) => set("quiet", { ...rules.quiet, toHour: Number(value) })} data-testid="follow-up-quiet-to" />
            </div>
          </Row>
        </Rows>
      </SettingsCard>

      <SettingsCard title={t("book.fu.rulesModal.tab.timing")} description={t("book.fu.rulesModal.general.contactHint")}>
        <Rows>
          <Row label={t("book.fu.rules.waitDays")} hint={t("book.fu.rulesModal.defaults.waitHint")}>
            <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rules.waitDays")} value={String(rules.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
          </Row>
          <Row label={t("book.fu.rules.attempts")} hint={t("book.fu.rulesModal.defaults.attemptsHint")}>
            <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rules.attempts")} value={String(rules.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
          </Row>
          <Row label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")}>
            <Switch checked={rules.holdout} onCheckedChange={(value) => set("holdout", value)} aria-label={t("book.fu.rules.holdout")} />
          </Row>
        </Rows>
      </SettingsCard>
    </div>
  );
}

/** Las filas de una tarjeta de ajustes, separadas por una línea: nada de cajas dentro de la tarjeta. */
function Rows({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col divide-y divide-border/60">{children}</div>;
}

/**
 * Una fila de ajustes: a la izquierda qué es y para qué; a la derecha, el control. En pantallas angostas el control baja.
 */
function Row({ label, hint, children, footer }: { label: string; hint?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] md:items-center md:gap-8">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-primary">{label}</p>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
        {footer}
      </div>
      <div className="min-w-0 md:justify-self-end">{children}</div>
    </div>
  );
}

/** Una fila de valor por defecto: dice cuántos motivos tienen el suyo y deja igualarlos. */
function DefaultRow({ field, rules, update, label, hint, children }: { field: DefaultField; rules: FollowUpRulesInput; update: Update; label: string; hint: string; children: React.ReactNode }) {
  const t = useAppT();
  const others = differingCount(rules, field);
  const footer =
    others === 0 ? (
      <p className="mt-1 text-xs text-text-muted" data-testid={`follow-up-default-${field}-status`}>
        {t("book.fu.rulesModal.defaults.allSame")}
      </p>
    ) : (
      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-text-secondary" data-testid={`follow-up-default-${field}-status`}>
        {t("book.fu.rulesModal.defaults.others", { count: others })}
        <Button variant="link" size="sm" className="h-auto px-0 text-xs" onClick={() => update((current) => alignAll(current, field))} data-testid={`follow-up-default-${field}-align`}>
          {t("book.fu.rulesModal.defaults.align")}
        </Button>
      </p>
    );
  return (
    <Row label={label} hint={hint} footer={footer}>
      {children}
    </Row>
  );
}
