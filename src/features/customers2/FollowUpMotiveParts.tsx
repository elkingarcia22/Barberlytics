import * as React from "react";
import { Plus } from "@/icons/glyphs/Plus";
import { useAppT } from "@/app/i18n";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { FollowUpAction, FollowUpReason } from "@/features/customers/engine";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import type { FollowUpPlayInput, FollowUpRulesInput, OfferStepInput } from "./followUpTypes";
import { FollowUpMessageSection } from "./FollowUpMessageCard";
import { ActionPicker, OfferStepField, SenderField } from "./FollowUpRuleFields";
import { SettingsBlock, SettingsRow } from "@/components/forms";

type PlayPatch = (patch: Partial<FollowUpPlayInput>) => void;

/**
 * El detalle de un motivo o de un momento: la misma tarjeta, la misma cabecera y las mismas secciones en el mismo orden,
 * para que los dos se lean y se configuren igual.
 */
export function MotiveCard({ label, testId, children }: { label: string; testId: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border/60 bg-surface p-card" aria-label={label} data-testid={testId}>
      {children}
    </section>
  );
}

/**
 * La cabecera: qué es, cuándo entra y una nota; a la derecha, «Activo». Los que no se pueden apagar dicen «Siempre
 * activo» en el mismo sitio; sin `include`, nada (los ajustes de General).
 */
export function MotiveHeader({ title, enter, note, include, includeTestId }: { title: string; enter: string; note?: React.ReactNode; include?: { checked: boolean; onChange: (value: boolean) => void } | "always"; includeTestId?: string }) {
  const t = useAppT();
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-text-primary">{title}</h3>
        <p className="text-sm text-text-secondary">{enter}</p>
        {note}
      </div>
      {include && include !== "always" ? (
        <label className="flex shrink-0 items-center gap-3 text-sm font-medium text-text-primary">
          {t("book.fu.rulesModal.moment.active")}
          <Switch checked={include.checked} onCheckedChange={include.onChange} data-testid={includeTestId} />
        </label>
      ) : include === "always" ? (
        <Badge variant="outline" className="shrink-0">
          {t("book.fu.rulesModal.alwaysOn")}
        </Badge>
      ) : null}
    </header>
  );
}

export interface MotiveSendProps {
  rules: FollowUpRulesInput;
  reason: FollowUpReason;
  play: FollowUpPlayInput;
  onPlay: PlayPatch;
  actions: readonly FollowUpAction[];
  /** En los momentos, «Solo el mensaje» se llama «Solo el saludo» o «Solo el aviso». */
  greeting?: "greeting" | "notice";
  /** «Cuándo se manda», en los motivos que lo cuentan desde que entran; los momentos lo tienen en «Cuándo entra». */
  timing?: React.ReactNode;
  /** «Dejarle decir aún no»: solo tiene sentido cuando se le pide que vuelva. */
  askContext?: boolean;
  testPrefix: string;
}

/** Lo que se le manda, qué pasa si no responde y cómo sale: igual en motivos y momentos. */
export function MotiveSendSections({ rules, reason, play, onPlay, actions, greeting, timing, askContext, testPrefix }: MotiveSendProps) {
  const t = useAppT();
  return (
    <>
      <SettingsBlock title={t("book.fu.plays.action")}>
        <ActionPicker play={play} onPlay={onPlay} actions={actions} greeting={greeting} />
        <SettingsRow label={t("book.fu.rulesModal.message.title")}>
          <FollowUpMessageSection rules={rules} reason={reason} onMessage={(message) => onPlay({ message })} />
        </SettingsRow>
      </SettingsBlock>

      <EscalationGroup play={play} attempts={rules.attemptsBeforeCall} onPlay={onPlay} actions={actions} />

      <SettingsBlock title={t("book.fu.rulesModal.section.message")}>
        {timing}
        <SettingsRow label={t("book.fu.rulesModal.sender.label")}>
          <SenderField hideLabel label={t("book.fu.rulesModal.sender.label")} value={play.sender === "inherit" ? rules.sender : play.sender} onChange={(sender) => onPlay({ sender })} />
        </SettingsRow>
        <div className="flex flex-col gap-2 pt-2">
          <SwitchRow label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => onPlay({ auto })} testId={`${testPrefix}-auto`} />
          {askContext && <SwitchRow label={t("book.fu.plays.askContext")} hint={t("book.fu.plays.askContextHint")} checked={play.askContext} onCheckedChange={(value) => onPlay({ askContext: value })} testId={`${testPrefix}-context`} />}
        </div>
      </SettingsBlock>
    </>
  );
}

/** El escalón que se propone al sumar uno: un paso más fuerte que lo último que lleva, entre lo que el motivo permite. */
function nextStepOf(last: OfferStepInput, actions: readonly FollowUpAction[]): OfferStepInput {
  if (last.action === "discount") return { ...last, discountPct: Math.min(100, last.discountPct + 5) };
  if ((last.action === "reminder" || last.action === "askWhy") && actions.includes("discount")) return { ...last, action: "discount", discountPct: 10 };
  return { ...last, action: actions.includes("gift") ? "gift" : last.action };
}

/**
 * «Si no responde»: lo que lleva el 2.º y el 3.º mensaje si no vuelve. Cuántos caben lo dice «Mensajes sin respuesta
 * antes de llamar» (General); pasados esos, se le llama.
 */
function EscalationGroup({ play, attempts, onPlay, actions }: { play: FollowUpPlayInput; attempts: number; onPlay: PlayPatch; actions: readonly FollowUpAction[] }) {
  const t = useAppT();
  const room = Math.max(0, attempts - 1);
  const steps = play.nextOffers.slice(0, room);
  const setStep = (index: number, patch: Partial<OfferStepInput>) => onPlay({ nextOffers: play.nextOffers.map((step, at) => (at === index ? { ...step, ...patch } : step)) });
  const removeStep = (index: number) => onPlay({ nextOffers: play.nextOffers.filter((_, at) => at !== index) });
  const addStep = () => onPlay({ nextOffers: [...steps, nextStepOf(steps[steps.length - 1] ?? play, actions)] });
  // Encendido es «tiene al menos un escalón»: apagarlo los quita y todos los mensajes llevan lo mismo.
  const on = steps.length > 0;
  const toggle = (value: boolean) => onPlay({ nextOffers: value ? [nextStepOf(play, actions)] : [] });
  const hint = room === 0 ? t("book.fu.rulesModal.escalate.noRoom") : on ? t("book.fu.rulesModal.escalate.hint", { count: attempts }) : t("book.fu.rulesModal.escalate.off");
  return (
    <SettingsBlock title={t("book.fu.rulesModal.escalate.title")} hint={hint} action={<Switch checked={on} disabled={room === 0} onCheckedChange={toggle} aria-label={t("book.fu.rulesModal.escalate.title")} data-testid="follow-up-escalate-toggle" />}>
      {steps.map((step, index) => (
        <OfferStepField key={index} label={t("book.fu.rulesModal.escalate.step", { count: index + 2 })} step={step} onChange={(patch) => setStep(index, patch)} onRemove={() => removeStep(index)} actions={actions} testId={`follow-up-escalate-${index + 2}`} />
      ))}
      {on && steps.length < room && (
        <SettingsRow label="">
          <Button type="button" variant="outline" size="sm" onClick={addStep} data-testid="follow-up-escalate-add">
            <Plus /> {t("book.fu.rulesModal.escalate.add", { count: steps.length + 2 })}
          </Button>
        </SettingsRow>
      )}
    </SettingsBlock>
  );
}
