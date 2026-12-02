import * as React from "react";
import { CalendarClock, MessageCircle, RotateCcw, Save, Store, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { ThemaTabs } from "@/components/navigation";
import { DrawerShell, ModalShell } from "@/components/overlays";
import { OptionTile, SegmentedControl, SelectableRow } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PLAY_REASONS, baseSenderOf, playOf } from "@/features/customers/engine";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS, messageKeyOf, tidyText } from "./followUpModel";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";
import { usePlayLine } from "./useFollowUpGift";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;
const TABS = ["plays", "general"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", general: "book.fu.rulesModal.tab.general" } as const;
/** El color de cada motivo, de lo más leve a lo más grave. */
const REASON_TONE = { late: "warning", noSecond: "info", slipping: "warning", lost: "negative" } as const;
/** Desde aquí la vista previa cabe al lado; más angosto, sale como panel. */
const WIDE = "(min-width: 1280px)";

type Translate = ReturnType<typeof useAppT>;

/** Lo que dice la regla de un motivo, en una línea: «Descuento del 10 % · a los 3 días · sale solo». */
function summaryOf(t: Translate, play: FollowUpPlayInput, included: boolean): string {
  if (!included) return t("book.fu.rulesModal.excluded");
  const action = actionLabelOf(t, play);
  const when = play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays });
  const signer = play.sender === "inherit" ? null : t(play.sender === "shop" ? "book.fu.rulesModal.signedShop" : "book.fu.rulesModal.signedBarber");
  return [action, when.toLocaleLowerCase(), play.auto ? t("book.fu.rulesModal.chip.auto").toLocaleLowerCase() : t("book.fu.rulesModal.chip.manualShort"), signer].filter(Boolean).join(" · ");
}

/** La acción en pocas palabras: «10 % de descuento», «Saldo a favor», «Servicio de regalo». */
const actionLabelOf = (t: Translate, play: FollowUpPlayInput): string => (play.action === "discount" ? t("book.fu.plays.summary.discount", { pct: play.discountPct }) : t(FOLLOW_UP_ACTION_KEYS[play.action]));

const includedOf = (rules: FollowUpRulesInput, reason: PlayReasonId) => (reason === "slipping" ? rules.includeSlipping : reason === "lost" ? rules.includeLost : true);

/**
 * Las reglas del seguimiento en el modal a pantalla completa del sistema (`ModalShell size="full"`), abierto desde
 * cualquier lugar de Clientes. Dos pestañas: «Por motivo», con todo lo de cada motivo en un solo sitio (cuándo entra, si
 * entra, qué se le manda, cuándo, quién firma y si sale solo), y «General», con lo que vale para todos. La vista previa
 * del mensaje se abre al lado con «Ver cómo le llega». Guardar y descartar van en el pie.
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
  const wide = useMediaQuery(WIDE);
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState<RulesTab>("plays");
  const [reason, setReason] = React.useState<PlayReasonId>("late");
  const [previewing, setPreviewing] = React.useState(false);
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
  const showPreview = previewing && tab === "plays";
  const preview = <MessagePreview rules={draft} reason={reason} />;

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
        <ThemaTabs className="mb-0 w-max" fitContent tabs={TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))} activeTabId={tab} onTabChange={(next) => setTab(next as RulesTab)} />
        {tab === "plays" ? (
          <div className={cn("grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]", showPreview && wide && "xl:grid-cols-[minmax(0,240px)_minmax(0,1fr)_minmax(300px,360px)]")}>
            <div role="radiogroup" aria-label={t("book.fu.rulesPage.col.reason")} className="flex flex-col gap-1 md:sticky md:top-0" data-testid="follow-up-plays">
              {PLAY_REASONS.map((id) => (
                <SelectableRow key={id} role="radio" checked={id === reason} label={t(REASON_KEYS[id])} onClick={() => setReason(id)} leading={<IconTile icon={<CalendarClock />} tone={REASON_TONE[id]} size="md" />}>
                  <span className="truncate text-sm font-semibold text-text-primary">{t(REASON_KEYS[id])}</span>
                  <span className="line-clamp-2 text-xs text-text-muted" data-testid={`follow-up-play-summary-${id}`}>
                    {summaryOf(t, draft.plays[id], includedOf(draft, id))}
                  </span>
                </SelectableRow>
              ))}
            </div>
            <PlayDetail reason={reason} rules={draft} onPlay={setPlay} onEscalation={(patch) => set("escalation", { ...draft.escalation, ...patch })} onInclude={set} onPreview={() => setPreviewing(true)} />
            {showPreview && wide && (
              <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card xl:sticky xl:top-0" aria-label={t("book.fu.rulesPage.preview")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary">{t("book.fu.rulesPage.preview")}</p>
                    <p className="text-xs text-text-muted">{t("book.fu.rulesPage.previewHint")}</p>
                  </div>
                  <Button variant="ghost" size="icon-sm" aria-label={t("book.fu.rulesModal.preview.close")} onClick={() => setPreviewing(false)}>
                    <X />
                  </Button>
                </div>
                {preview}
              </aside>
            )}
          </div>
        ) : (
          <GeneralTab rules={draft} set={set} />
        )}
      </div>
      {/* Angosto no cabe al lado: la vista previa sale como panel. */}
      {!wide && (
        <DrawerShell open={showPreview} onOpenChange={setPreviewing} title={t("book.fu.rulesPage.preview")} description={t("book.fu.rulesPage.previewHint")}>
          {preview}
        </DrawerShell>
      )}
    </ModalShell>
  );
}

/** «General»: lo que vale para todos los motivos —la firma de siempre, cada cuánto se escribe y cómo se mide— y los motivos que no son de ritmo. */
function GeneralTab({ rules, set }: { rules: FollowUpRulesInput; set: <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void }) {
  const t = useAppT();
  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-2" data-testid="follow-up-rules-general">
      <Panel title={t("book.fu.rulesModal.tab.sender")} hint={t("book.fu.rulesModal.sender.generalHint")}>
        <div role="radiogroup" aria-label={t("book.fu.rules.sender")} className="flex flex-col gap-2">
          <OptionTile selected={rules.sender === "barber"} onSelect={() => set("sender", "barber")} option={{ value: "barber", label: t("book.fu.rules.sender.barber"), description: t("book.fu.rules.sender.barberHint"), icon: UserRound }} />
          <OptionTile selected={rules.sender === "shop"} onSelect={() => set("sender", "shop")} option={{ value: "shop", label: t("book.fu.rules.sender.shop"), description: t("book.fu.rules.sender.shopHint"), icon: Store }} />
        </div>
      </Panel>
      <Panel title={t("book.fu.rulesModal.tab.timing")} hint={t("book.fu.rulesPage.timingHint")}>
        <SegmentedControl className="self-start" size="sm" label={t("book.fu.rules.waitDays")} value={String(rules.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
        <SegmentedControl className="self-start" size="sm" label={t("book.fu.rules.attempts")} value={String(rules.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
        <SwitchRow label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={rules.holdout} onCheckedChange={(value) => set("holdout", value)} />
      </Panel>
      <Panel title={t("book.fu.rulesModal.otherReasons")} hint={t("book.fu.rulesModal.otherReasonsHint")}>
        <SwitchRow label={t("book.fu.rules.includeUnreliable")} hint={t("book.fu.rules.includeUnreliableHint")} checked={rules.includeUnreliable} onCheckedChange={(value) => set("includeUnreliable", value)} />
        <SwitchRow label={t("book.fu.rules.includeBirthday")} hint={t("book.fu.rules.includeBirthdayHint")} checked={rules.includeBirthday} onCheckedChange={(value) => set("includeBirthday", value)} />
      </Panel>
    </div>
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

/** «Así le llega»: el mensaje de un cliente de ejemplo con la regla del motivo, como un chat, y debajo lo que lleva. */
function MessagePreview({ rules, reason }: { rules: FollowUpRulesInput; reason: PlayReasonId }) {
  const t = useAppT();
  const lineOf = usePlayLine();
  const play = playOf(rules, reason);
  const sample = { name: t("book.fu.rulesPage.sample.name"), barber: t("book.fu.rulesPage.sample.barber"), shop: t("book.fu.rulesPage.sample.shop"), day: t("book.fu.rulesPage.sample.day") };
  // La firma de este motivo: la suya si su regla dice una, o la general.
  const sender = baseSenderOf(rules, reason);
  const context = play?.askContext ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const text = tidyText([t(messageKeyOf(sender, reason), sample), lineOf(play), context].filter(Boolean).join(" "));
  const signer = sender === "shop" ? t("book.fu.rulesModal.signerShop") : t("book.fu.rulesModal.signerBarber", { name: sample.barber });
  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="follow-up-rules-preview">
      <p className="text-sm font-medium text-text-primary">{t(REASON_KEYS[reason])}</p>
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
          <Badge variant="outline">{actionLabelOf(t, play)}</Badge>
          <Badge variant="outline">{play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays })}</Badge>
          <Badge variant={play.auto ? "info" : "outline"} className={cn(!play.auto && "text-text-secondary")}>
            {play.auto ? t("book.fu.rulesModal.chip.auto") : t("book.fu.rulesModal.chip.manual")}
          </Badge>
          {play.askContext && <Badge variant="outline">{t("book.fu.rulesModal.chip.context")}</Badge>}
        </div>
      )}
    </div>
  );
}
