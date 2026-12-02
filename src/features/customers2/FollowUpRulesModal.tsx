import * as React from "react";
import { Bell, CalendarClock, Gift, MessageCircle, Percent, RotateCcw, Save, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ThemaTabs } from "@/components/navigation";
import { ModalShell } from "@/components/overlays";
import { OptionTile, SegmentedControl, SelectableRow } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { AFTER_DAYS_OPTIONS, DISCOUNT_OPTIONS, FOLLOW_UP_ACTIONS, LOST_AFTER_OPTIONS, LOST_CAP_OPTIONS, PLAY_REASONS, PLAY_SENDERS, SLIPPING_AFTER_OPTIONS, baseSenderOf, escalationOf, playOf, thresholdsOf } from "@/features/customers/engine";
import { LATE_AT, LEARNING_LATE_DAYS } from "@/features/customers/engine/rules";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { messageKeyOf, tidyText } from "./followUpModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;
const TABS = ["plays", "escalation", "sender", "who", "timing"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", escalation: "book.fu.rulesModal.tab.escalation", sender: "book.fu.rulesModal.tab.sender", who: "book.fu.rules.who", timing: "book.fu.rulesModal.tab.timing" } as const;
const PLAY_SENDER_KEYS = { inherit: "book.fu.rulesModal.sender.inherit", barber: "book.fu.rules.sender.barber", shop: "book.fu.rules.sender.shop" } as const;
const ACTION_KEYS = { reminder: "book.fu.plays.action.reminder", discount: "book.fu.plays.action.discount", gift: "book.fu.plays.action.gift" } as const;
const ACTION_HINT_KEYS = { reminder: "book.fu.rulesModal.action.reminderHint", discount: "book.fu.rulesModal.action.discountHint", gift: "book.fu.rulesModal.action.giftHint" } as const;
const ACTION_ICONS = { reminder: Bell, discount: Percent, gift: Gift } as const;
/** El color de cada motivo, de lo más leve a lo más grave. */
const REASON_TONE = { late: "warning", noSecond: "info", slipping: "warning", lost: "negative" } as const;

type Translate = ReturnType<typeof useAppT>;
type Escalation = FollowUpRulesInput["escalation"];
/** Los ritmos del ejemplo de la escalada: uno corto y uno largo, donde se nota el tope. */
const SAMPLE_RHYTHMS = [21, 60] as const;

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

/** Lo que dice la regla de un motivo, en una línea: «Descuento del 10 % · a los 3 días · sale solo». */
function summaryOf(t: Translate, play: FollowUpPlayInput): string {
  const action = play.action === "discount" ? t("book.fu.plays.summary.discount", { pct: play.discountPct }) : t(ACTION_KEYS[play.action]);
  const when = play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays });
  const signer = play.sender === "inherit" ? null : t(play.sender === "shop" ? "book.fu.rulesModal.signedShop" : "book.fu.rulesModal.signedBarber");
  return [action, when.toLocaleLowerCase(), play.auto ? t("book.fu.rulesModal.chip.auto").toLocaleLowerCase() : t("book.fu.rulesModal.chip.manualShort"), signer].filter(Boolean).join(" · ");
}

/**
 * Las reglas del seguimiento en el modal a pantalla completa del sistema (`ModalShell size="full"`), abierto desde
 * cualquier lugar de Clientes. Cuatro pestañas —por motivo, quién firma, quién entra, cada cuánto y medir— y dos
 * columnas: a la izquierda lo que se configura y a la derecha, siempre a la vista, cómo le llega el mensaje a un
 * cliente de ejemplo con esas reglas. Guardar y descartar van en el pie.
 */
export function FollowUpRulesModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useAppT();
  const query = useFollowUpRulesQuery(open);
  return (
    <QueryBoundary
      query={query}
      loading={
        <ModalShell open={open} onOpenChange={onOpenChange} size="full" title={t("book.fu.rules.title")} description={t("book.fu.rulesPage.description")}>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </ModalShell>
      }
    >
      {(rules) => <RulesModalBody key={JSON.stringify(rules)} saved={rules} open={open} onOpenChange={onOpenChange} />}
    </QueryBoundary>
  );
}

function RulesModalBody({ saved, open, onOpenChange }: { saved: FollowUpRulesInput; open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useAppT();
  const save = useSaveFollowUpRules();
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState<RulesTab>("plays");
  const [reason, setReason] = React.useState<PlayReasonId>("late");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const setPlay = (patch: Partial<FollowUpPlayInput>) => setDraft((current) => ({ ...current, plays: { ...current.plays, [reason]: { ...current.plays[reason], ...patch } } }));
  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        toast.success(t("book.fu.rules.saved"));
        onOpenChange(false);
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      size="full"
      title={t("book.fu.rules.title")}
      description={t("book.fu.rulesPage.description")}
      actions={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-text-muted" role="status">
            {dirty ? t("book.fu.rulesPage.dirty") : t("book.fu.rulesModal.saved")}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" disabled={!dirty || save.isPending} onClick={() => setDraft(saved)} data-testid="follow-up-rules-discard">
              <RotateCcw /> {t("book.fu.rulesPage.discard")}
            </Button>
            <Button disabled={!dirty || save.isPending} onClick={submit} data-testid="follow-up-rules-save">
              <Save /> {t("book.fu.rules.save")}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex w-full flex-col gap-6" data-testid="follow-up-rules">
        <div className="max-w-full overflow-x-auto">
          <ThemaTabs className="mb-0 w-max" fitContent tabs={TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))} activeTabId={tab} onTabChange={(next) => setTab(next as RulesTab)} />
        </div>
        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="min-w-0">
            {tab === "escalation" && <EscalationTab value={draft.escalation} onChange={(patch) => set("escalation", { ...draft.escalation, ...patch })} />}
            {tab === "plays" && <PlaysTab plays={draft.plays} escalation={draft.escalation} general={draft.sender} reason={reason} onReason={setReason} onChange={setPlay} />}
            {tab === "sender" && <SenderTab value={draft.sender} onChange={(sender) => set("sender", sender)} />}
            {tab === "who" && (
              <Panel title={t("book.fu.rules.who")} hint={t("book.fu.rulesPage.whoHint")}>
                <SwitchRow label={t("book.fu.rules.includeSlipping")} hint={t("book.fu.rules.includeSlippingHint")} checked={draft.includeSlipping} onCheckedChange={(value) => set("includeSlipping", value)} />
                <SwitchRow label={t("book.fu.rules.includeLost")} hint={t("book.fu.rules.includeLostHint")} checked={draft.includeLost} onCheckedChange={(value) => set("includeLost", value)} />
                <SwitchRow label={t("book.fu.rules.includeUnreliable")} hint={t("book.fu.rules.includeUnreliableHint")} checked={draft.includeUnreliable} onCheckedChange={(value) => set("includeUnreliable", value)} />
                <SwitchRow label={t("book.fu.rules.includeBirthday")} hint={t("book.fu.rules.includeBirthdayHint")} checked={draft.includeBirthday} onCheckedChange={(value) => set("includeBirthday", value)} />
              </Panel>
            )}
            {tab === "timing" && (
              <Panel title={t("book.fu.rulesModal.tab.timing")} hint={t("book.fu.rulesPage.timingHint")}>
                <SegmentedControl label={t("book.fu.rules.waitDays")} size="sm" value={String(draft.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
                <SegmentedControl label={t("book.fu.rules.attempts")} size="sm" value={String(draft.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
                <SwitchRow label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={draft.holdout} onCheckedChange={(value) => set("holdout", value)} />
              </Panel>
            )}
          </div>
          <MessagePreview rules={draft} reason={reason} onReason={setReason} />
        </div>
      </div>
    </ModalShell>
  );
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card" aria-label={title}>
      <div>
        <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        {hint && <p className="text-sm text-text-secondary">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * «Por motivo»: a la izquierda los cuatro motivos, de lo más leve a lo más grave, cada uno con lo que dice su regla en
 * una línea; a la derecha, la regla del motivo elegido para cambiarla.
 */
function PlaysTab({ plays, escalation, general, reason, onReason, onChange }: { plays: FollowUpRulesInput["plays"]; escalation: Escalation; general: FollowUpRulesInput["sender"]; reason: PlayReasonId; onReason: (reason: PlayReasonId) => void; onChange: (patch: Partial<FollowUpPlayInput>) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const play = plays[reason];
  return (
    <div className="grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
      <div role="radiogroup" aria-label={t("book.fu.rulesPage.col.reason")} className="flex flex-col gap-1" data-testid="follow-up-plays">
        {PLAY_REASONS.map((id) => (
          <SelectableRow key={id} role="radio" checked={id === reason} label={t(REASON_KEYS[id])} onClick={() => onReason(id)} leading={<IconTile icon={<CalendarClock />} tone={REASON_TONE[id]} size="md" />}>
            <span className="truncate text-sm font-semibold text-text-primary">{t(REASON_KEYS[id])}</span>
            <span className="line-clamp-2 text-xs text-text-muted" data-testid={`follow-up-play-summary-${id}`}>
              {summaryOf(t, plays[id])}
            </span>
          </SelectableRow>
        ))}
      </div>

      <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border/60 bg-surface p-card" aria-label={t(REASON_KEYS[reason])} data-testid={`follow-up-play-${reason}`}>
        <div>
          <h3 className="text-base font-semibold text-text-primary">{t(REASON_KEYS[reason])}</h3>
          <p className="text-sm text-text-secondary">{enterTextOf(t, formatNumber, reason, escalation)}</p>
        </div>
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-text-primary">{t("book.fu.plays.action")}</legend>
          <div role="radiogroup" aria-label={t("book.fu.plays.action")} className="flex flex-col gap-2">
            {FOLLOW_UP_ACTIONS.map((action) => (
              <OptionTile key={action} selected={play.action === action} onSelect={() => onChange({ action })} option={{ value: action, label: t(ACTION_KEYS[action]), description: t(ACTION_HINT_KEYS[action]), icon: ACTION_ICONS[action] }} />
            ))}
          </div>
          {play.action === "discount" && (
            <SegmentedControl className="mt-1 self-start" size="sm" label={t("book.fu.plays.discount")} value={String(play.discountPct)} onChange={(value) => onChange({ discountPct: Number(value) as FollowUpPlayInput["discountPct"] })} options={DISCOUNT_OPTIONS.map((pct) => ({ value: String(pct), label: t("book.fu.plays.discountOption", { count: pct }) }))} />
          )}
        </fieldset>
        <SegmentedControl className="self-start" size="sm" label={t("book.fu.rulesModal.when")} value={String(play.afterDays)} onChange={(value) => onChange({ afterDays: Number(value) as FollowUpPlayInput["afterDays"] })} options={AFTER_DAYS_OPTIONS.map((days) => ({ value: String(days), label: days === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: days }) }))} />
        {/* Quién firma este motivo: como la regla general o uno propio (los perdidos, la barbería). */}
        <SegmentedControl
          className="self-start max-w-full overflow-x-auto"
          size="sm"
          label={t("book.fu.rulesModal.sender.label")}
          value={play.sender}
          onChange={(value) => onChange({ sender: value as FollowUpPlayInput["sender"] })}
          options={PLAY_SENDERS.map((id) => ({ value: id, label: id === "inherit" ? t("book.fu.rulesModal.sender.inheritWith", { who: t(PLAY_SENDER_KEYS[general]).toLocaleLowerCase() }) : t(PLAY_SENDER_KEYS[id]) }))}
          data-testid="follow-up-play-sender"
        />
        <div className="flex flex-col gap-2">
          <SwitchRow label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => onChange({ auto })} testId="follow-up-play-auto" />
          <SwitchRow label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} checked={play.askContext} onCheckedChange={(askContext) => onChange({ askContext })} testId="follow-up-play-context" />
        </div>
      </section>
    </div>
  );
}

/**
 * «Cuándo cambia de motivo»: los días después de «Tarde» en que se está yendo y en que se da por perdido, y el tope. Las
 * opciones no se cruzan (se está yendo siempre antes que perdido). Debajo, cómo queda con dos clientes de ejemplo.
 */
function EscalationTab({ value, onChange }: { value: Escalation; onChange: (patch: Partial<Escalation>) => void }) {
  const t = useAppT();
  const days = (count: number) => t("book.fu.rulesPage.afterShort", { count });
  const rules = escalationOf(value);
  return (
    <Panel title={t("book.fu.rulesModal.tab.escalation")} hint={t("book.fu.rulesModal.esc.hint")}>
      <SegmentedControl className="self-start" size="sm" label={t("book.fu.rulesModal.esc.slipping")} value={String(value.slippingAfterLateDays)} onChange={(next) => onChange({ slippingAfterLateDays: Number(next) })} options={SLIPPING_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
      <SegmentedControl className="self-start" size="sm" label={t("book.fu.rulesModal.esc.lost")} value={String(value.lostAfterLateDays)} onChange={(next) => onChange({ lostAfterLateDays: Number(next) })} options={LOST_AFTER_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
      <SegmentedControl className="w-full sm:w-auto sm:self-start" fullWidth size="sm" label={t("book.fu.rulesModal.esc.cap")} value={String(value.lostCapDays)} onChange={(next) => onChange({ lostCapDays: Number(next) })} options={LOST_CAP_OPTIONS.map((count) => ({ value: String(count), label: days(count) }))} />
      <div className="flex flex-col gap-3 border-t border-border/60 pt-4" data-testid="follow-up-esc-example">
        {SAMPLE_RHYTHMS.map((rhythm) => {
          const limits = thresholdsOf(rhythm, rules);
          // Con el tope, «se está yendo» puede caer el día que ya es perdido: ahí gana perdido.
          const marks = [
            { key: "late", label: t("book.fu.rulesModal.esc.mark.late"), day: limits.lateAt, tone: "warning" as const },
            ...(limits.slippingAt !== null && limits.slippingAt < limits.lostAt ? [{ key: "slipping", label: t("book.fu.rulesModal.esc.mark.slipping"), day: limits.slippingAt, tone: "warning" as const }] : []),
            { key: "lost", label: t("book.fu.rulesModal.esc.mark.lost"), day: limits.lostAt, tone: "negative" as const },
          ];
          return (
            <div key={rhythm} className="flex flex-col gap-1.5">
              <p className="text-sm text-text-secondary">{t("book.fu.rulesModal.esc.example", { count: rhythm })}</p>
              <div className="flex flex-wrap gap-1.5">
                {marks.map((mark) => (
                  <Badge key={mark.key} variant={mark.tone} data-testid={`follow-up-esc-${rhythm}-${mark.key}`}>
                    {t("book.fu.rulesModal.esc.markAt", { label: mark.label, count: mark.day })}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
        <p className="text-xs text-text-muted">{t("book.fu.rulesModal.esc.capNote", { count: value.lostCapDays })}</p>
      </div>
    </Panel>
  );
}

/** «Quién firma»: dos filas compactas en vez de tarjetas grandes; el ejemplo de la derecha cambia con la elección. */
function SenderTab({ value, onChange }: { value: FollowUpRulesInput["sender"]; onChange: (value: FollowUpRulesInput["sender"]) => void }) {
  const t = useAppT();
  return (
    <Panel title={t("book.fu.rulesModal.tab.sender")} hint={t("book.fu.rulesModal.sender.generalHint")}>
      <div role="radiogroup" aria-label={t("book.fu.rules.sender")} className="flex flex-col gap-2">
        <OptionTile selected={value === "barber"} onSelect={() => onChange("barber")} option={{ value: "barber", label: t("book.fu.rules.sender.barber"), description: t("book.fu.rules.sender.barberHint"), icon: UserRound }} />
        <OptionTile selected={value === "shop"} onSelect={() => onChange("shop")} option={{ value: "shop", label: t("book.fu.rules.sender.shop"), description: t("book.fu.rules.sender.shopHint"), icon: Store }} />
      </div>
    </Panel>
  );
}

/**
 * «Así le llega»: el mensaje de un cliente de ejemplo con las reglas de este momento, como un chat. Debajo, en
 * etiquetas, lo que lleva y cuándo sale. Se puede cambiar de motivo aquí mismo, desde cualquier pestaña.
 */
function MessagePreview({ rules, reason, onReason }: { rules: FollowUpRulesInput; reason: PlayReasonId; onReason: (reason: PlayReasonId) => void }) {
  const t = useAppT();
  const play = playOf(rules, reason);
  const sample = { name: t("book.fu.rulesPage.sample.name"), barber: t("book.fu.rulesPage.sample.barber"), shop: t("book.fu.rulesPage.sample.shop"), day: t("book.fu.rulesPage.sample.day") };
  const extra = play?.action === "discount" ? t("book.fu.play.line.discount", { pct: play.discountPct }) : play?.action === "gift" ? t("book.fu.play.line.gift") : null;
  // La firma de este motivo: la suya si su regla dice una, o la general.
  const sender = baseSenderOf(rules, reason);
  const context = play?.askContext ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const text = tidyText([t(messageKeyOf(sender, reason), sample), extra, context].filter(Boolean).join(" "));
  const signer = sender === "shop" ? t("book.fu.rulesModal.signerShop") : t("book.fu.rulesModal.signerBarber", { name: sample.barber });
  return (
    <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card lg:sticky lg:top-0" aria-label={t("book.fu.rulesPage.preview")} data-testid="follow-up-rules-preview">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{t("book.fu.rulesPage.preview")}</p>
          <p className="text-xs text-text-muted">{t("book.fu.rulesPage.previewHint")}</p>
        </div>
      </div>
      <SingleSelect aria-label={t("book.fu.rulesPage.col.reason")} value={reason} onValueChange={(value) => onReason(value as PlayReasonId)} options={PLAY_REASONS.map((id) => ({ value: id, label: t(REASON_KEYS[id]) }))} className="min-h-9 px-3 py-1.5" />
      {/* Un chat: quién escribe arriba y la burbuja del mensaje. */}
      <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-4">
        <div className="flex items-center gap-2">
          <IconTile icon={sender === "shop" ? <Store /> : <UserRound />} tone="primary" size="sm" shape="circle" />
          <span className="text-sm font-medium text-text-primary">{signer}</span>
          <MessageCircle className="ml-auto size-4 text-text-muted" aria-hidden />
        </div>
        <p className="rounded-2xl rounded-tl-sm bg-surface px-4 py-3 text-sm leading-relaxed text-text-primary shadow-card" data-testid="follow-up-rules-preview-text">
          {text}
        </p>
      </div>
      {play && (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{play.action === "discount" ? t("book.fu.plays.summary.discount", { pct: play.discountPct }) : t(ACTION_KEYS[play.action])}</Badge>
          <Badge variant="outline">{play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays })}</Badge>
          <Badge variant={play.auto ? "info" : "outline"} className={cn(!play.auto && "text-text-secondary")}>
            {play.auto ? t("book.fu.rulesModal.chip.auto") : t("book.fu.rulesModal.chip.manual")}
          </Badge>
          {play.askContext && <Badge variant="outline">{t("book.fu.rulesModal.chip.context")}</Badge>}
        </div>
      )}
    </aside>
  );
}
