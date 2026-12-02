import * as React from "react";
import { useNavigate } from "react-router";
import { Lightbulb, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { ShellHeaderSlot } from "@/components/app-shell";
import { Breadcrumbs } from "@/components/navigation";
import { RadioCardGroup, SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/utility";
import { AFTER_DAYS_OPTIONS, DISCOUNT_OPTIONS, FOLLOW_UP_ACTIONS, PLAY_REASONS, playOf } from "@/features/customers/engine";
import { LATE_AT, LEARNING_LATE_DAYS, LOST_AFTER_LATE_DAYS, LOST_CAP_DAYS, SLIPPING_AFTER_LATE_DAYS } from "@/features/customers/engine/rules";
import { SettingsCard, SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { messageKeyOf, tidyText } from "./followUpModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;
const ACTION_KEYS = { reminder: "book.fu.plays.action.reminder", discount: "book.fu.plays.action.discount", gift: "book.fu.plays.action.gift" } as const;

/** Cuándo entra cada motivo, con los números del motor (docs/CLIENTES_REDISENO.md §3.4). */
function useEnterText(): (reason: PlayReasonId) => string {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (reason) => {
    switch (reason) {
      case "late":
        return t("book.fu.rulesPage.enter.late", { factor: formatNumber(LATE_AT) });
      case "noSecond":
        return t("book.fu.rulesPage.enter.noSecond", { days: LEARNING_LATE_DAYS });
      case "slipping":
        return t("book.fu.rulesPage.enter.slipping", { days: SLIPPING_AFTER_LATE_DAYS });
      case "lost":
        return t("book.fu.rulesPage.enter.lost", { days: LOST_AFTER_LATE_DAYS, cap: LOST_CAP_DAYS });
    }
  };
}

/**
 * Las reglas del seguimiento en pantalla completa (antes un drawer): qué se hace con cada motivo, en una tabla que se
 * lee de un vistazo de lo más leve a lo más grave, con el mensaje de ejemplo al lado; luego quién firma, a quiénes se
 * incluye, cada cuánto y si se mide. Solo dueño y administrador; se llega desde cualquier pestaña de Clientes.
 */
export function FollowUpRulesPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const query = useFollowUpRulesQuery();
  return (
    <div className="flex min-w-0 flex-col gap-section" data-testid="follow-up-rules-page">
      <ShellHeaderSlot>
        <Breadcrumbs
          items={[
            { label: t("nav.home"), onClick: () => navigate("/metricas") },
            { label: t("book.title"), onClick: () => navigate("/clientes") },
            { label: t("nav.clients2.followUps"), onClick: () => navigate("/clientes/seguimiento") },
            t("book.fu.rules.title"),
          ]}
        />
      </ShellHeaderSlot>
      <QueryBoundary query={query} loading={<Skeleton className="h-96 w-full rounded-2xl" />}>
        {(rules) => <RulesEditor saved={rules} />}
      </QueryBoundary>
    </div>
  );
}

function RulesEditor({ saved }: { saved: FollowUpRulesInput }) {
  const t = useAppT();
  const save = useSaveFollowUpRules();
  const [draft, setDraft] = React.useState(saved);
  const [previewReason, setPreviewReason] = React.useState<PlayReasonId>("late");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const setPlay = (reason: PlayReasonId, patch: Partial<FollowUpPlayInput>) => setDraft((current) => ({ ...current, plays: { ...current.plays, [reason]: { ...current.plays[reason], ...patch } } }));
  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => toast.success(t("book.fu.rules.saved")),
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });
  const actions = (
    <>
      <Button variant="outline" disabled={!dirty || save.isPending} onClick={() => setDraft(saved)} data-testid="follow-up-rules-discard">
        <RotateCcw /> {t("book.fu.rulesPage.discard")}
      </Button>
      <Button disabled={!dirty || save.isPending} onClick={submit} data-testid="follow-up-rules-save">
        <Save /> {t("book.fu.rules.save")}
      </Button>
    </>
  );

  return (
    <>
      <PageHeader title={t("book.fu.rules.title")} description={t("book.fu.rulesPage.description")} actions={actions} />
      <div className="flex min-w-0 flex-col gap-8">
          <div id="reglas-motivos" className="flex min-w-0 scroll-mt-24 flex-col gap-stack">
            <SettingsCard title={t("book.fu.plays.title")} description={t("book.fu.plays.hint")}>
              <PlaysTable plays={draft.plays} selected={previewReason} onSelect={setPreviewReason} onChange={setPlay} />
            </SettingsCard>
            <MessagePreview rules={draft} reason={previewReason} onReason={setPreviewReason} />
          </div>

          <div id="reglas-mensaje" className="scroll-mt-24">
            <SettingsCard title={t("book.fu.rules.sender")} description={t("book.fu.rulesPage.senderHint")}>
              <RadioCardGroup
                columns={2}
                value={draft.sender}
                onChange={(value) => set("sender", value === "shop" ? "shop" : "barber")}
                options={[
                  { value: "barber", label: t("book.fu.rules.sender.barber"), description: t("book.fu.rules.sender.barberHint") },
                  { value: "shop", label: t("book.fu.rules.sender.shop"), description: t("book.fu.rules.sender.shopHint") },
                ]}
              />
            </SettingsCard>
          </div>

          <div className="grid min-w-0 gap-8 xl:grid-cols-2">
            <div id="reglas-quien" className="scroll-mt-24">
              <SettingsCard title={t("book.fu.rules.who")} description={t("book.fu.rulesPage.whoHint")}>
                <SwitchRow label={t("book.fu.rules.includeSlipping")} hint={t("book.fu.rules.includeSlippingHint")} checked={draft.includeSlipping} onCheckedChange={(value) => set("includeSlipping", value)} />
                <SwitchRow label={t("book.fu.rules.includeLost")} hint={t("book.fu.rules.includeLostHint")} checked={draft.includeLost} onCheckedChange={(value) => set("includeLost", value)} />
                <SwitchRow label={t("book.fu.rules.includeUnreliable")} hint={t("book.fu.rules.includeUnreliableHint")} checked={draft.includeUnreliable} onCheckedChange={(value) => set("includeUnreliable", value)} />
                <SwitchRow label={t("book.fu.rules.includeBirthday")} hint={t("book.fu.rules.includeBirthdayHint")} checked={draft.includeBirthday} onCheckedChange={(value) => set("includeBirthday", value)} />
              </SettingsCard>
            </div>
            <div className="flex min-w-0 flex-col gap-8">
              <div id="reglas-tiempos" className="scroll-mt-24">
                <SettingsCard title={t("book.fu.rules.timing")} description={t("book.fu.rulesPage.timingHint")}>
                  <SegmentedControl label={t("book.fu.rules.waitDays")} size="sm" value={String(draft.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
                  <SegmentedControl label={t("book.fu.rules.attempts")} size="sm" value={String(draft.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
                </SettingsCard>
              </div>
              <div id="reglas-medir" className="scroll-mt-24">
                <SettingsCard title={t("book.fu.rules.measure")}>
                  <SwitchRow label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={draft.holdout} onCheckedChange={(value) => set("holdout", value)} />
                </SettingsCard>
              </div>
            </div>
          </div>
      </div>

      {/* Con cambios sin guardar, una barra al pie que no se pierde al bajar. */}
      {dirty && (
        <div className="sticky bottom-4 z-sticky flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface px-4 py-3 shadow-card" role="status" data-testid="follow-up-rules-dirty">
          <span className="text-sm text-text-secondary">{t("book.fu.rulesPage.dirty")}</span>
          <div className="flex gap-2">{actions}</div>
        </div>
      )}
    </>
  );
}

/**
 * Qué hacer con cada motivo, de lo más leve a lo más grave: en escritorio una tabla (una fila por motivo, una columna
 * por decisión); en pantallas angostas, una tarjeta por motivo con sus etiquetas. Tocar una fila pone su mensaje en la
 * vista previa.
 */
function PlaysTable({ plays, selected, onSelect, onChange }: { plays: FollowUpRulesInput["plays"]; selected: PlayReasonId; onSelect: (reason: PlayReasonId) => void; onChange: (reason: PlayReasonId, patch: Partial<FollowUpPlayInput>) => void }) {
  const t = useAppT();
  const enterText = useEnterText();
  /** Las columnas de la tabla, con anchos fijos para que los encabezados caigan sobre su columna. */
  const head = "hidden text-xs font-medium text-text-muted xl:block";
  const label = "text-xs font-medium text-text-muted xl:sr-only";
  return (
    <div className="flex flex-col gap-2" data-testid="follow-up-plays">
      <div className="hidden gap-4 px-3 xl:grid xl:grid-cols-[minmax(0,1fr)_17rem_13.5rem_6rem_7rem]">
        <span className={head}>{t("book.fu.rulesPage.col.reason")}</span>
        <span className={head}>{t("book.fu.plays.action")}</span>
        <span className={head}>{t("book.fu.plays.after")}</span>
        <span className={cn(head, "text-center")}>{t("book.fu.plays.auto")}</span>
        <span className={cn(head, "text-center")} title={t("book.fu.rulesPage.col.context")}>
          {t("book.fu.rulesPage.col.contextShort")}
        </span>
      </div>
      {PLAY_REASONS.map((reason) => {
        const play = plays[reason];
        return (
          <section
            key={reason}
            aria-label={t(REASON_KEYS[reason])}
            onFocus={() => onSelect(reason)}
            onMouseEnter={() => onSelect(reason)}
            className={cn("grid gap-3 rounded-xl border p-3 transition-colors xl:grid-cols-[minmax(0,1fr)_17rem_13.5rem_6rem_7rem] xl:items-center xl:gap-4", selected === reason ? "border-primary/60 bg-primary/5" : "border-border/60")}
            data-testid={`follow-up-play-${reason}`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary">{t(REASON_KEYS[reason])}</p>
              <p className="text-xs text-text-muted">{enterText(reason)}</p>
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className={label}>{t("book.fu.plays.action")}</span>
              <SegmentedControl size="sm" className="max-w-full overflow-x-auto" ariaLabel={`${t("book.fu.plays.action")} · ${t(REASON_KEYS[reason])}`} value={play.action} onChange={(value) => onChange(reason, { action: value as FollowUpPlayInput["action"] })} options={FOLLOW_UP_ACTIONS.map((action) => ({ value: action, label: t(ACTION_KEYS[action]) }))} />
              {play.action === "discount" && (
                <SegmentedControl size="sm" className="max-w-full overflow-x-auto" ariaLabel={`${t("book.fu.plays.discount")} · ${t(REASON_KEYS[reason])}`} value={String(play.discountPct)} onChange={(value) => onChange(reason, { discountPct: Number(value) as FollowUpPlayInput["discountPct"] })} options={DISCOUNT_OPTIONS.map((pct) => ({ value: String(pct), label: t("book.fu.plays.discountOption", { count: pct }) }))} />
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className={label}>{t("book.fu.plays.after")}</span>
              <SegmentedControl size="sm" className="max-w-full overflow-x-auto" ariaLabel={`${t("book.fu.plays.after")} · ${t(REASON_KEYS[reason])}`} value={String(play.afterDays)} onChange={(value) => onChange(reason, { afterDays: Number(value) as FollowUpPlayInput["afterDays"] })} options={AFTER_DAYS_OPTIONS.map((days) => ({ value: String(days), label: days === 0 ? t("book.fu.plays.afterNow") : t("book.fu.rulesPage.afterShort", { count: days }) }))} />
            </div>
            <label className="flex items-center justify-between gap-3 xl:justify-center">
              <span className={label}>{t("book.fu.plays.auto")}</span>
              <Switch checked={play.auto} onCheckedChange={(auto) => onChange(reason, { auto })} aria-label={`${t("book.fu.plays.auto")} · ${t(REASON_KEYS[reason])}`} />
            </label>
            <label className="flex items-center justify-between gap-3 xl:justify-center">
              <span className={label}>{t("book.fu.rulesPage.col.context")}</span>
              <Switch checked={play.askContext} onCheckedChange={(askContext) => onChange(reason, { askContext })} aria-label={`${t("book.fu.rulesPage.col.context")} · ${t(REASON_KEYS[reason])}`} />
            </label>
          </section>
        );
      })}
      <p className="flex items-start gap-2 px-1 pt-1 text-xs text-text-muted">
        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden /> {t("book.fu.rulesPage.escalationNote")}
      </p>
    </div>
  );
}

/** El mensaje que le llegaría a un cliente de ejemplo con la regla de ese motivo, tal como lo arma la vista previa. */
function MessagePreview({ rules, reason, onReason }: { rules: FollowUpRulesInput; reason: PlayReasonId; onReason: (reason: PlayReasonId) => void }) {
  const t = useAppT();
  const play = playOf(rules, reason);
  const sample = { name: t("book.fu.rulesPage.sample.name"), barber: t("book.fu.rulesPage.sample.barber"), shop: t("book.fu.rulesPage.sample.shop"), day: t("book.fu.rulesPage.sample.day") };
  const extra = play?.action === "discount" ? t("book.fu.play.line.discount", { pct: play.discountPct }) : play?.action === "gift" ? t("book.fu.play.line.gift") : null;
  const context = play?.askContext ? t(rules.sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const text = tidyText([t(messageKeyOf(rules.sender, reason), sample), extra, context].filter(Boolean).join(" "));
  return (
    <aside className="grid min-w-0 gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start" aria-label={t("book.fu.rulesPage.preview")} data-testid="follow-up-rules-preview">
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">{t("book.fu.rulesPage.preview")}</p>
          <p className="text-xs text-text-muted">{t("book.fu.rulesPage.previewHint")}</p>
        </div>
        <div className="max-w-full overflow-x-auto">
          <SegmentedControl size="sm" ariaLabel={t("book.fu.rulesPage.col.reason")} value={reason} onChange={(value) => onReason(value as PlayReasonId)} options={PLAY_REASONS.map((id) => ({ value: id, label: t(REASON_KEYS[id]) }))} className="w-max" />
        </div>
        <p className="text-xs text-text-muted">{play?.auto ? t("book.fu.rulesPage.previewAuto") : t("book.fu.rulesPage.previewManual")}</p>
      </div>
      <p className="rounded-2xl rounded-tl-sm bg-surface-muted px-4 py-3 text-sm leading-relaxed text-text-primary" data-testid="follow-up-rules-preview-text">
        {text}
      </p>
    </aside>
  );
}
