import { useAppT } from "@/app/i18n";
import { Chip } from "@/components/ai-interaction";
import { ANNIVERSARY_MILESTONES, EXPIRING_KINDS, MAX_EXPIRING_DAYS, VISIT_MILESTONES, MAX_BIRTHDAY_DAYS, MAX_FIRST_THANKS_DAYS, type ExpiringKind, UNRELIABLE_DAYS_OPTIONS, UNRELIABLE_MISSES_OPTIONS, type FollowUpAction } from "@/features/customers/engine";
import { Switch } from "@/components/ui/switch";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { followMessage, milestoneLabel } from "./followUpModel";
import { momentEnterText, type MomentId } from "./followUpMoments";
import type { FollowUpPlayInput, FollowUpRulesInput } from "./followUpTypes";
import { FollowUpMessageSection } from "./FollowUpMessageCard";
import { ActionPicker, FieldRow, Group, QuickNumberField, SenderField, SwitchFieldRow } from "./FollowUpRuleFields";

/** En un saludo se puede regalar, pero no tiene sentido preguntar qué pasó. */
const MOMENT_ACTIONS: readonly FollowUpAction[] = ["reminder", "discount", "gift", "product", "credit"];
const INCLUDE_KEY = { expiring: "includeExpiring", firstThanks: "includeFirstThanks", birthday: "includeBirthday", anniversary: "includeAnniversary", visitMilestone: "includeVisitMilestone", unreliable: "includeUnreliable" } as const;
const BIRTHDAY_PRESETS = [0, 3, 7] as const;
const FIRST_THANKS_PRESETS = [1, 3, 7] as const;
const EXPIRING_PRESETS = [3, 7, 14] as const;
const KIND_KEYS = { package: "book.fu.rulesModal.moment.expiring.kind.package", coupon: "book.fu.rulesModal.moment.expiring.kind.coupon" } as const;

type SetRule = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void;
const HINT_KEYS = { expiring: "book.fu.rulesModal.moment.expiring.hint", firstThanks: "book.fu.rulesModal.moment.firstThanks.hint", birthday: "book.fu.rulesModal.moment.birthday.hint", anniversary: "book.fu.rulesModal.moment.anniversary.hint", visitMilestone: "book.fu.rulesModal.moment.visitMilestone.hint", unreliable: "book.fu.rulesModal.moment.unreliable.hint" } as const;

export interface MomentDetailProps {
  moment: MomentId;
  rules: FollowUpRulesInput;
  set: SetRule;
}

/**
 * Un momento con toda su regla, como un motivo: si está activo, cuándo entra (días antes del cumpleaños, los hitos del
 * aniversario o las faltas), qué se le manda, quién firma y si sale solo. «Falla seguido» es una llamada: solo cuándo.
 */
export function MomentDetail({ moment, rules, set }: MomentDetailProps) {
  const t = useAppT();
  const included = rules[INCLUDE_KEY[moment]];
  const message = moment !== "unreliable";
  const play = moment === "expiring" ? rules.expiring.play : moment === "firstThanks" ? rules.firstThanks.play : moment === "birthday" ? rules.birthday.play : moment === "anniversary" ? rules.anniversary.play : rules.visitMilestone.play;
  const setPlay = (change: Partial<FollowUpPlayInput>) => {
    // Con texto propio, el mensaje sigue a la regla ({oferta} entra o sale con lo que lleva).
    const patch = followMessage(t, play.sender === "inherit" ? rules.sender : play.sender, play, change) as Partial<FollowUpPlayInput>;
    if (moment === "expiring") set("expiring", { ...rules.expiring, play: { ...rules.expiring.play, ...patch } });
    if (moment === "firstThanks") set("firstThanks", { ...rules.firstThanks, play: { ...rules.firstThanks.play, ...patch } });
    if (moment === "birthday") set("birthday", { ...rules.birthday, play: { ...rules.birthday.play, ...patch } });
    if (moment === "anniversary") set("anniversary", { ...rules.anniversary, play: { ...rules.anniversary.play, ...patch } });
    if (moment === "visitMilestone") set("visitMilestone", { ...rules.visitMilestone, play: { ...rules.visitMilestone.play, ...patch } });
  };
  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border/60 bg-surface p-card" aria-label={t(REASON_KEYS[moment])} data-testid={`follow-up-moment-${moment}`}>
      {/* Cabecera: qué es, cuándo entra y para qué sirve; a la derecha, si está activo. */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-text-primary">{t(REASON_KEYS[moment])}</h3>
          <p className="text-sm text-text-secondary">{momentEnterText(t, moment, rules)}</p>
          <p className="text-xs text-text-muted">{t(HINT_KEYS[moment])}</p>
        </div>
        <label className="flex shrink-0 items-center gap-3 text-sm font-medium text-text-primary">
          {t("book.fu.rulesModal.moment.active")}
          <Switch checked={included} onCheckedChange={(value) => set(INCLUDE_KEY[moment], value)} data-testid="follow-up-moment-include" />
        </label>
      </header>

      <fieldset disabled={!included} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
        <Group title={t("book.fu.rulesModal.section.enter")}>
          <MomentEnter moment={moment} rules={rules} set={set} />
        </Group>
        {message && (
          <>
            <Group title={t("book.fu.plays.action")}>
              <ActionPicker play={play} onPlay={setPlay} actions={MOMENT_ACTIONS} greeting={moment === "expiring" ? "notice" : "greeting"} />
              <FieldRow label={t("book.fu.rulesModal.message.title")}>
                <FollowUpMessageSection rules={rules} reason={moment} onMessage={(text) => setPlay({ message: text })} />
              </FieldRow>
            </Group>
            <Group title={t("book.fu.rulesModal.section.message")}>
              <FieldRow label={t("book.fu.rulesModal.sender.label")}>
                <SenderField hideLabel label={t("book.fu.rulesModal.sender.label")} value={play.sender === "inherit" ? rules.sender : play.sender} onChange={(sender) => setPlay({ sender })} />
              </FieldRow>
              <div className="pt-2">
                <SwitchRow label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => setPlay({ auto })} testId="follow-up-moment-auto" />
              </div>
            </Group>
          </>
        )}
      </fieldset>
    </section>
  );
}

/** Los números de cuándo entra cada momento, en la retícula del detalle. */
function MomentEnter({ moment, rules, set }: { moment: MomentId; rules: FollowUpRulesInput; set: SetRule }) {
  const t = useAppT();
  const days = t("book.fu.rulesModal.daysSuffix");
  if (moment === "expiring") {
    const kinds = new Set(rules.expiring.kinds);
    const flipKind = (kind: ExpiringKind) => set("expiring", { ...rules.expiring, kinds: EXPIRING_KINDS.filter((item) => (item === kind ? !kinds.has(item) : kinds.has(item))) });
    return (
      <>
        <FieldRow label={t("book.fu.rulesModal.moment.expiring.daysBefore")}>
          <QuickNumberField id="follow-up-expiring-days" hideLabel label={t("book.fu.rulesModal.moment.expiring.daysBefore")} value={rules.expiring.daysBefore} min={1} max={MAX_EXPIRING_DAYS} suffix={days} presets={EXPIRING_PRESETS} presetLabel={(count) => t("book.fu.rulesModal.daysShort", { count })} onChange={(value) => set("expiring", { ...rules.expiring, daysBefore: Math.round(value) })} testId="follow-up-expiring-days" />
        </FieldRow>
        <FieldRow label={t("book.fu.rulesModal.moment.expiring.kinds")}>
          <ChipGroup label={t("book.fu.rulesModal.moment.expiring.kinds")} testId="follow-up-expiring-kinds" items={EXPIRING_KINDS.map((kind) => ({ key: kind, label: t(KIND_KEYS[kind]), selected: kinds.has(kind), onClick: () => flipKind(kind) }))} />
        </FieldRow>
      </>
    );
  }
  if (moment === "firstThanks") {
    return (
      <FieldRow label={t("book.fu.rulesModal.moment.firstThanks.daysAfter")} hint={t("book.fu.rulesModal.moment.firstThanks.daysHint")}>
        <QuickNumberField id="follow-up-first-thanks-days" hideLabel label={t("book.fu.rulesModal.moment.firstThanks.daysAfter")} value={rules.firstThanks.daysAfter} min={1} max={MAX_FIRST_THANKS_DAYS} suffix={days} presets={FIRST_THANKS_PRESETS} presetLabel={(count) => t("book.fu.rulesModal.daysShort", { count })} onChange={(value) => set("firstThanks", { ...rules.firstThanks, daysAfter: Math.round(value) })} testId="follow-up-first-thanks-days" />
      </FieldRow>
    );
  }
  if (moment === "birthday") {
    return (
      <FieldRow label={t("book.fu.rulesModal.moment.birthday.daysBefore")}>
        <QuickNumberField id="follow-up-birthday-days" hideLabel label={t("book.fu.rulesModal.moment.birthday.daysBefore")} value={rules.birthday.daysBefore} min={0} max={MAX_BIRTHDAY_DAYS} suffix={days} presets={BIRTHDAY_PRESETS} presetLabel={(count) => (count === 0 ? t("book.fu.rulesModal.moment.sameDay") : t("book.fu.rulesModal.daysShort", { count }))} onChange={(value) => set("birthday", { ...rules.birthday, daysBefore: Math.round(value) })} testId="follow-up-birthday-days" />
      </FieldRow>
    );
  }
  if (moment === "unreliable") {
    return (
      <>
        <FieldRow label={t("book.fu.rulesModal.moment.unreliable.misses")}>
          <QuickNumberField id="follow-up-unreliable-misses" hideLabel label={t("book.fu.rulesModal.moment.unreliable.misses")} value={rules.unreliable.misses} min={UNRELIABLE_MISSES_OPTIONS[0]} max={UNRELIABLE_MISSES_OPTIONS[UNRELIABLE_MISSES_OPTIONS.length - 1]} presets={UNRELIABLE_MISSES_OPTIONS} presetLabel={String} onChange={(misses) => set("unreliable", { ...rules.unreliable, misses: Math.round(misses) })} testId="follow-up-unreliable-misses" />
        </FieldRow>
        <FieldRow label={t("book.fu.rulesModal.moment.unreliable.days")}>
          <QuickNumberField id="follow-up-unreliable-days" hideLabel label={t("book.fu.rulesModal.moment.unreliable.days")} value={rules.unreliable.days} min={UNRELIABLE_DAYS_OPTIONS[0]} max={UNRELIABLE_DAYS_OPTIONS[UNRELIABLE_DAYS_OPTIONS.length - 1]} suffix={days} presets={UNRELIABLE_DAYS_OPTIONS} presetLabel={(count) => t("book.fu.rulesModal.daysShort", { count })} onChange={(value) => set("unreliable", { ...rules.unreliable, days: Math.round(value) })} testId="follow-up-unreliable-days" />
        </FieldRow>
      </>
    );
  }
  if (moment === "visitMilestone") {
    const picked = new Set(rules.visitMilestone.milestones);
    const flip = (count: number) => set("visitMilestone", { ...rules.visitMilestone, milestones: VISIT_MILESTONES.filter((item) => (item === count ? !picked.has(item) : picked.has(item))) });
    return (
      <>
        <FieldRow label={t("book.fu.rulesModal.moment.visitMilestone.milestones")}>
          <ChipGroup label={t("book.fu.rulesModal.moment.visitMilestone.milestones")} testId="follow-up-visit-milestones" items={VISIT_MILESTONES.map((count) => ({ key: String(count), label: t("book.fu.rulesModal.moment.visitMilestone.chip", { count }), selected: picked.has(count), onClick: () => flip(count) }))} />
        </FieldRow>
        <SwitchFieldRow label={t("book.fu.rulesModal.moment.visitMilestone.everyTen")} hint={t("book.fu.rulesModal.moment.visitMilestone.everyTenHint")} checked={rules.visitMilestone.everyTen} onCheckedChange={(everyTen) => set("visitMilestone", { ...rules.visitMilestone, everyTen })} testId="follow-up-visit-every-ten" />
      </>
    );
  }
  const chosen = new Set(rules.anniversary.milestones);
  const toggle = (months: number) => set("anniversary", { ...rules.anniversary, milestones: ANNIVERSARY_MILESTONES.filter((item) => (item === months ? !chosen.has(item) : chosen.has(item))) });
  return (
    <>
      <FieldRow label={t("book.fu.rulesModal.moment.anniversary.milestones")}>
        <ChipGroup label={t("book.fu.rulesModal.moment.anniversary.milestones")} testId="follow-up-anniversary-milestones" items={ANNIVERSARY_MILESTONES.map((months) => ({ key: String(months), label: milestoneLabel(t, months), selected: chosen.has(months), onClick: () => toggle(months) }))} />
      </FieldRow>
      <SwitchFieldRow label={t("book.fu.rulesModal.moment.anniversary.everyYear")} hint={t("book.fu.rulesModal.moment.anniversary.everyYearHint")} checked={rules.anniversary.everyYear} onCheckedChange={(everyYear) => set("anniversary", { ...rules.anniversary, everyYear })} testId="follow-up-anniversary-every-year" />
    </>
  );
}

/** Varias opciones que se marcan a la vez (hitos, qué se vigila), como chips. */
function ChipGroup({ label, testId, items }: { label: string; testId: string; items: { key: string; label: string; selected: boolean; onClick: () => void }[] }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label} data-testid={testId}>
      {items.map((item) => (
        <Chip key={item.key} tone="primary" selected={item.selected} label={item.label} icon={item.selected ? "check" : undefined} onClick={item.onClick} />
      ))}
    </div>
  );
}
