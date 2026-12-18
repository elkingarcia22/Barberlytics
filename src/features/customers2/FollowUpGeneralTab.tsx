import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { IconTile } from "@/components/utility/IconTile";
import { AFTER_DAYS_OPTIONS, MAX_AFTER_DAYS, QUIET_HOURS } from "@/features/customers/engine";
import { GENERAL_SECTIONS, GENERAL_SECTION_META, type GeneralSectionId } from "./followUpGeneralSections";
import { alignAll, differingCount, setDefault, type DefaultField } from "./followUpDefaults";
import type { FollowUpRulesInput } from "./followUpTypes";
import { MotiveCard, MotiveHeader } from "./FollowUpMotiveParts";
import { QuickNumberField, SenderField } from "./FollowUpRuleFields";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";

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
interface TabProps {
  rules: FollowUpRulesInput;
  set: SetRule;
  update: Update;
}
interface GeneralTabProps extends TabProps {
  /** La parte abierta como página del cajón; `null`, la lista. */
  open: GeneralSectionId | null;
  onOpen: (section: GeneralSectionId) => void;
}

/**
 * «General»: los ajustes de todo el seguimiento, con la misma forma que «Por motivo». Primero la lista de sus tres
 * partes (lo que llevan los motivos por defecto, cuándo se escribe y cada cuánto y cómo se mide); al tocar una, su
 * tarjeta como página del cajón.
 */
export function FollowUpGeneralTab({ rules, set, update, open, onOpen }: GeneralTabProps) {
  const t = useAppT();
  if (!open) {
    return (
      <div className="flex min-w-0 flex-col gap-3" data-testid="follow-up-rules-general">
        <ListItemGroup>
          {GENERAL_SECTIONS.map((id) => (
            <ListItem
              key={id}
              leading={<IconTile icon={GENERAL_SECTION_META[id].icon} tone={GENERAL_SECTION_META[id].tone} size="sm" />}
              title={t(GENERAL_SECTION_META[id].label)}
              description={t(GENERAL_SECTION_META[id].hint)}
              actions={<ChevronRight className="size-4 text-text-muted" aria-hidden />}
              onClick={() => onOpen(id)}
              data-testid={`follow-up-general-row-${id}`}
            />
          ))}
        </ListItemGroup>
      </div>
    );
  }
  const meta = GENERAL_SECTION_META[open];
  return (
    <MotiveCard label={t(meta.title)} testId={`follow-up-general-${open}`}>
      <MotiveHeader title={t(meta.title)} enter={t(meta.hint)} />
      {open === "defaults" && <DefaultsSection rules={rules} set={set} update={update} />}
      {open === "quiet" && <QuietSection rules={rules} set={set} update={update} />}
      {open === "timing" && <TimingSection rules={rules} set={set} update={update} />}
    </MotiveCard>
  );
}

/** Lo que llevan los motivos si no tienen lo suyo; cada fila dice cuántos lo tienen distinto y deja igualarlos. */
function DefaultsSection({ rules, update }: TabProps) {
  const t = useAppT();
  const change = (field: DefaultField) => (value: unknown) => update((current) => setDefault(current, field, value as never));
  return (
    <>
      <SettingsBlock title={t("book.fu.rulesModal.section.message")}>
        <DefaultRow field="sender" rules={rules} update={update} label={t("book.fu.rulesModal.tab.sender")} hint={t("book.fu.rulesModal.defaults.senderHint")}>
          <SenderField label={t("book.fu.rulesModal.tab.sender")} hideLabel value={rules.sender} onChange={change("sender")} />
        </DefaultRow>
        <DefaultRow field="afterDays" rules={rules} update={update} label={t("book.fu.rulesModal.when")} hint={t("book.fu.rulesModal.defaults.whenHint")}>
          <QuickNumberField id="follow-up-default-after" hideLabel label={t("book.fu.rulesModal.when")} value={rules.defaults.afterDays} min={0} max={MAX_AFTER_DAYS} suffix={t("book.fu.rulesModal.daysSuffix")} presets={AFTER_DAYS_OPTIONS} presetLabel={(count) => (count === 0 ? t("book.fu.plays.afterNow") : t("book.fu.rulesModal.daysShort", { count }))} onChange={(days) => change("afterDays")(Math.round(days))} testId="follow-up-default-after" />
        </DefaultRow>
      </SettingsBlock>
      <SettingsBlock title={t("book.fu.rulesModal.defaults.auto")}>
        <DefaultRow field="auto" rules={rules} update={update} label={t("book.fu.plays.auto")} hint={t("book.fu.rulesModal.defaults.autoHint")} switchRow={{ checked: rules.defaults.auto, onChange: change("auto"), testId: "follow-up-default-auto" }} />
        <DefaultRow field="askContext" rules={rules} update={update} label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} switchRow={{ checked: rules.defaults.askContext, onChange: change("askContext"), testId: "follow-up-default-context" }} />
      </SettingsBlock>
    </>
  );
}

/** Los días y las horas en que salen los mensajes. */
function QuietSection({ rules, set }: TabProps) {
  const t = useAppT();
  return (
    <SettingsBlock title={t("book.fu.rulesModal.general.group.window")}>
      <QuietFields value={rules.quiet} onChange={(quiet) => set("quiet", quiet)} testIdPrefix="follow-up-quiet" />
    </SettingsBlock>
  );
}

/**
 * Los días (lunes primero) y la franja de horas en que sale un mensaje. Seguimiento lo usa con el suyo y
 * Fidelización › Configurar con el de los momentos: cada uno el propio.
 */
export function QuietFields({ value, onChange, testIdPrefix }: { value: FollowUpRulesInput["quiet"]; onChange: (value: FollowUpRulesInput["quiet"]) => void; testIdPrefix: string }) {
  const t = useAppT();
  return (
    <>
      <SettingsRow label={t("book.fu.rulesModal.quiet.days")} hint={t("book.fu.rulesModal.quiet.legal")}>
        <ToggleGroup
          type="multiple"
          variant="segmented"
          size="sm"
          aria-label={t("book.fu.rulesModal.quiet.days")}
          className="flex-wrap justify-start"
          value={WEEK_ORDER.filter((day) => !value.offDays.includes(day)).map(String)}
          // Siempre queda al menos un día con mensajes.
          onValueChange={(days: string[]) => days.length > 0 && onChange({ ...value, offDays: WEEK_ORDER.filter((day) => !days.includes(String(day))).sort((a, b) => a - b) })}
          data-testid={`${testIdPrefix}-days`}
        >
          {WEEK_ORDER.map((day) => (
            <ToggleGroupItem key={day} value={String(day)} aria-label={t(DAY_KEYS[day])} className="min-w-10">
              {t(DAY_SHORT_KEYS[day])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </SettingsRow>
      <SettingsRow label={t("book.fu.rulesModal.quiet.hours")}>
        <div className="flex items-center gap-2">
          <SingleSelect className="w-28" aria-label={t("book.fu.rulesModal.quiet.from")} options={HOUR_OPTIONS.filter((hour) => hour < value.toHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(value.fromHour)} onValueChange={(next) => onChange({ ...value, fromHour: Number(next) })} data-testid={`${testIdPrefix}-from`} />
          <span className="text-sm text-text-muted">{t("book.fu.rulesModal.quiet.until")}</span>
          <SingleSelect className="w-28" aria-label={t("book.fu.rulesModal.quiet.to")} options={HOUR_OPTIONS.filter((hour) => hour > value.fromHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(value.toHour)} onValueChange={(next) => onChange({ ...value, toHour: Number(next) })} data-testid={`${testIdPrefix}-to`} />
        </div>
      </SettingsRow>
    </>
  );
}

/** Cada cuánto se le escribe, cuántas veces antes de llamar y si se aparta un grupo para medir. */
function TimingSection({ rules, set }: TabProps) {
  const t = useAppT();
  return (
    <>
    <SettingsBlock title={t("book.fu.rulesModal.general.group.contact")}>
      <SettingsRow label={t("book.fu.rules.waitDays")} hint={t("book.fu.rulesModal.defaults.waitHint")}>
        <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rules.waitDays")} value={String(rules.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
      </SettingsRow>
      <SettingsRow label={t("book.fu.rules.attempts")} hint={t("book.fu.rulesModal.defaults.attemptsHint")}>
        <SegmentedControl className="w-auto self-start" size="sm" ariaLabel={t("book.fu.rules.attempts")} value={String(rules.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
      </SettingsRow>
    </SettingsBlock>
    <SettingsBlock title={t("book.fu.rulesModal.general.group.measure")}>
      <SettingsSwitch label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={rules.holdout} onCheckedChange={(value) => set("holdout", value)} />
    </SettingsBlock>
    </>
  );
}

/**
 * Una fila de valor por defecto en la retícula: bajo su ayuda, cuántos motivos tienen el suyo y «Igualar todos». Con
 * `switchRow`, el control es un interruptor como en los motivos.
 */
function DefaultRow({ field, rules, update, label, hint, children, switchRow }: { field: DefaultField; rules: FollowUpRulesInput; update: Update; label: string; hint: string; children?: React.ReactNode; switchRow?: { checked: boolean; onChange: (value: boolean) => void; testId: string } }) {
  const t = useAppT();
  const others = differingCount(rules, field);
  const status =
    others === 0 ? (
      <span className="mt-1 block" data-testid={`follow-up-default-${field}-status`}>
        {t("book.fu.rulesModal.defaults.allSame")}
      </span>
    ) : (
      <span className="mt-1 flex flex-wrap items-center gap-x-2 text-text-secondary" data-testid={`follow-up-default-${field}-status`}>
        {t("book.fu.rulesModal.defaults.others", { count: others })}
        <Button variant="link" size="sm" className="h-auto px-0 text-xs" onClick={() => update((current) => alignAll(current, field))} data-testid={`follow-up-default-${field}-align`}>
          {t("book.fu.rulesModal.defaults.align")}
        </Button>
      </span>
    );
  const fullHint = (
    <>
      {hint}
      {status}
    </>
  );
  return <SettingsRow label={label} hint={fullHint}>{switchRow ? <SwitchInRow label={label} {...switchRow} /> : children}</SettingsRow>;
}

function SwitchInRow({ label, checked, onChange, testId }: { label: string; checked: boolean; onChange: (value: boolean) => void; testId: string }) {
  return <Switch className="md:mt-1" checked={checked} onCheckedChange={onChange} aria-label={label} data-testid={testId} />;
}
