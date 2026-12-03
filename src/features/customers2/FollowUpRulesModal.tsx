import * as React from "react";
import { Cake, HeartHandshake, Hourglass, CalendarClock, CalendarX, MessageCircle, PartyPopper, RotateCcw, Save, Settings2, Store, Trophy, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { Chip } from "@/components/ai-interaction";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ThemaTabs } from "@/components/navigation";
import { DrawerShell, ModalShell } from "@/components/overlays";
import { SegmentedControl, SelectableRow } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { IconTile } from "@/components/utility/IconTile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PLAY_REASONS, QUIET_HOURS, baseSenderOf, isPlayReason, playOf } from "@/features/customers/engine";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS, messageKeyOf, milestoneLabel, tidyText } from "./followUpModel";
import { MOMENT_IDS, momentEnterText, momentIncluded, type MomentId } from "./followUpMoments";
import { MomentDetail } from "./FollowUpMomentDetail";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";
import { usePlayLine } from "./useFollowUpGift";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;
const TABS = ["plays", "general"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", general: "book.fu.rulesModal.tab.general" } as const;
/** El color de cada motivo, de lo más leve a lo más grave, y el de cada momento. */
const REASON_TONE = { late: "warning", noSecond: "info", slipping: "warning", lost: "negative", expiring: "warning", firstThanks: "positive", birthday: "primary", anniversary: "primary", visitMilestone: "primary", unreliable: "negative" } as const;
const MOMENT_ICON = { expiring: <Hourglass />, firstThanks: <HeartHandshake />, birthday: <Cake />, anniversary: <PartyPopper />, visitMilestone: <Trophy />, unreliable: <CalendarX /> } as const;

const INCLUDE_KEYS = { expiring: "includeExpiring", firstThanks: "includeFirstThanks", birthday: "includeBirthday", anniversary: "includeAnniversary", visitMilestone: "includeVisitMilestone", unreliable: "includeUnreliable" } as const;

/** Lo que se elige en la lista de la izquierda: un motivo de ritmo o un momento. */
type MotiveId = PlayReasonId | MomentId;
const isMoment = (id: MotiveId): id is MomentId => (MOMENT_IDS as readonly string[]).includes(id);

/**
 * Cada motivo firma con su barbero o con la barbería. Las reglas viejas decían «como en general»: al abrir quedan con la
 * firma que tenía la general, así se ve y se guarda lo que de verdad sale.
 */
function withOwnSenders(rules: FollowUpRulesInput): FollowUpRulesInput {
  const own = (play: FollowUpPlayInput): FollowUpPlayInput => (play.sender === "inherit" ? { ...play, sender: rules.sender } : play);
  return {
    ...rules,
    plays: { late: own(rules.plays.late), noSecond: own(rules.plays.noSecond), slipping: own(rules.plays.slipping), lost: own(rules.plays.lost) },
    firstThanks: { ...rules.firstThanks, play: own(rules.firstThanks.play) },
    expiring: { ...rules.expiring, play: own(rules.expiring.play) },
    birthday: { ...rules.birthday, play: own(rules.birthday.play) },
    anniversary: { ...rules.anniversary, play: own(rules.anniversary.play) },
    visitMilestone: { ...rules.visitMilestone, play: own(rules.visitMilestone.play) },
  };
}
/** Desde aquí la vista previa cabe al lado; más angosto, sale como panel. */
const WIDE = "(min-width: 1280px)";

type Translate = ReturnType<typeof useAppT>;

/** Lo que dice la regla de un motivo, en una línea: «Descuento del 10 % · a los 3 días · sale solo». */
function summaryOf(t: Translate, play: FollowUpPlayInput, included: boolean, moment?: "greeting" | "notice"): string {
  if (!included) return t("book.fu.rulesModal.excluded");
  const action = moment && play.action === "reminder" ? t(moment === "notice" ? "book.fu.rulesModal.moment.notice" : "book.fu.rulesModal.action.greeting") : actionLabelOf(t, play);
  const when = moment ? null : play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays });
  const signer = play.sender === "shop" ? t("book.fu.rulesModal.signedShop") : null;
  const last = play.nextOffers[play.nextOffers.length - 1];
  const rises = !moment && last ? t("book.fu.rulesModal.escalate.summary", { what: actionLabelOf(t, last).toLocaleLowerCase() }) : null;
  return [action, when?.toLocaleLowerCase(), rises, play.auto ? t("book.fu.rulesModal.chip.auto").toLocaleLowerCase() : t("book.fu.rulesModal.chip.manualShort"), signer].filter(Boolean).join(" · ");
}

/** La acción en pocas palabras: «10 % de descuento», «Saldo a favor», «Servicio de regalo». */
const actionLabelOf = (t: Translate, play: Pick<FollowUpPlayInput, "action" | "discountPct">): string => (play.action === "discount" ? t("book.fu.plays.summary.discount", { pct: play.discountPct }) : t(FOLLOW_UP_ACTION_KEYS[play.action]));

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

function RulesModalBody({ saved: stored, open, onOpenChange }: { saved: FollowUpRulesInput; open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useAppT();
  const save = useSaveFollowUpRules();
  const wide = useMediaQuery(WIDE);
  const saved = React.useMemo(() => withOwnSenders(stored), [stored]);
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState<RulesTab>("plays");
  const [reason, setReason] = React.useState<MotiveId>("late");
  const [previewing, setPreviewing] = React.useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const setPlay = (patch: Partial<FollowUpPlayInput>) => setDraft((current) => (isMoment(reason) ? current : { ...current, plays: { ...current.plays, [reason]: { ...current.plays[reason], ...patch } } }));
  const openMotive = (id: MotiveId) => {
    setReason(id);
    setTab("plays");
  };
  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        toast.success(t("book.fu.rules.saved"));
        onOpenChange(false);
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });
  // «Falla seguido» es una llamada: no hay mensaje que mostrar.
  const showPreview = previewing && tab === "plays" && reason !== "unreliable";
  const preview = reason === "unreliable" ? null : <MessagePreview rules={draft} reason={reason} />;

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
              <ListHeading>{t("book.fu.rulesModal.group.rhythm")}</ListHeading>
              {PLAY_REASONS.map((id) => (
                <MotiveRow key={id} id={id} checked={id === reason} onSelect={setReason} icon={<CalendarClock />} summary={summaryOf(t, draft.plays[id], includedOf(draft, id))} />
              ))}
              <ListHeading>{t("book.fu.rulesModal.group.moments")}</ListHeading>
              {MOMENT_IDS.map((id) => (
                <MotiveRow key={id} id={id} checked={id === reason} onSelect={setReason} icon={MOMENT_ICON[id]} summary={momentSummaryOf(t, draft, id)} />
              ))}
            </div>
            {isMoment(reason) ? (
              <MomentDetail moment={reason} rules={draft} set={set} onPreview={() => setPreviewing(true)} />
            ) : (
              <PlayDetail reason={reason} rules={draft} onPlay={setPlay} onEscalation={(patch) => set("escalation", { ...draft.escalation, ...patch })} onInclude={set} onPreview={() => setPreviewing(true)} />
            )}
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
          <GeneralTab rules={draft} set={set} onConfigure={openMotive} />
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

/**
 * «General»: lo que vale para todos los motivos. A la izquierda, el contacto (cada cuánto se le escribe y cuántas veces
 * antes de llamar) y cómo se mide; a la derecha, los momentos con su interruptor, lo que hacen en una línea y el atajo
 * a su configuración.
 */
function GeneralTab({ rules, set, onConfigure }: { rules: FollowUpRulesInput; set: <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => void; onConfigure: (id: MotiveId) => void }) {
  const t = useAppT();
  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-2" data-testid="follow-up-rules-general">
      <div className="flex min-w-0 flex-col gap-6">
        <QuietPanel quiet={rules.quiet} onChange={(quiet) => set("quiet", quiet)} />
        <Panel title={t("book.fu.rulesModal.tab.timing")} hint={t("book.fu.rulesModal.general.contactHint")}>
          <SegmentedControl className="self-start" size="sm" label={t("book.fu.rules.waitDays")} value={String(rules.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
          <SegmentedControl className="self-start" size="sm" label={t("book.fu.rules.attempts")} value={String(rules.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
        </Panel>
        <Panel title={t("book.fu.rulesModal.general.measureTitle")}>
          <SwitchRow label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={rules.holdout} onCheckedChange={(value) => set("holdout", value)} />
        </Panel>
      </div>
      <Panel title={t("book.fu.rulesModal.group.moments")} hint={t("book.fu.rulesModal.general.momentsHint")}>
        <ul className="flex flex-col divide-y divide-border/60" data-testid="follow-up-general-moments">
          {MOMENT_IDS.map((id) => (
            <li key={id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <IconTile icon={MOMENT_ICON[id]} tone={REASON_TONE[id]} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text-primary">{t(REASON_KEYS[id])}</p>
                <p className="text-xs text-text-muted">{!momentIncluded(rules, id) ? t("book.fu.rulesModal.excluded") : id === "unreliable" ? momentEnterText(t, id, rules) : `${momentEnterText(t, id, rules)} ${momentSummaryOf(t, rules, id)}.`}</p>
                <Button variant="link" size="sm" className="h-auto px-0" onClick={() => onConfigure(id)} data-testid={`follow-up-general-configure-${id}`}>
                  <Settings2 /> {t("book.fu.rulesModal.general.configure")}
                </Button>
              </div>
              <Switch checked={momentIncluded(rules, id)} onCheckedChange={(value) => set(INCLUDE_KEYS[id], value)} aria-label={t(REASON_KEYS[id])} data-testid={`follow-up-general-switch-${id}`} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/** Lunes primero, como se lee la semana; el número es el del motor (0 = domingo). */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
const DAY_KEYS = { 0: "book.fu.rulesModal.quiet.day.0", 1: "book.fu.rulesModal.quiet.day.1", 2: "book.fu.rulesModal.quiet.day.2", 3: "book.fu.rulesModal.quiet.day.3", 4: "book.fu.rulesModal.quiet.day.4", 5: "book.fu.rulesModal.quiet.day.5", 6: "book.fu.rulesModal.quiet.day.6" } as const;
const HOUR_OPTIONS = Array.from({ length: QUIET_HOURS.max - QUIET_HOURS.min + 1 }, (_, index) => QUIET_HOURS.min + index);
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/**
 * «Cuándo se escribe»: los días (marcados, los que sí) y la hora desde y hasta. Se cruza con la franja legal de cada
 * país, que puede cerrar más (en Colombia, nunca domingos ni festivos). Siempre queda al menos un día y una hora.
 */
function QuietPanel({ quiet, onChange }: { quiet: FollowUpRulesInput["quiet"]; onChange: (quiet: FollowUpRulesInput["quiet"]) => void }) {
  const t = useAppT();
  const off = new Set(quiet.offDays);
  const flip = (day: number) => {
    const next = off.has(day) ? quiet.offDays.filter((item) => item !== day) : [...quiet.offDays, day];
    if (next.length >= 7) return;
    onChange({ ...quiet, offDays: [...next].sort((a, b) => a - b) });
  };
  return (
    <Panel title={t("book.fu.rulesModal.quiet.title")} hint={t("book.fu.rulesModal.quiet.hint")}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-text-primary">{t("book.fu.rulesModal.quiet.days")}</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("book.fu.rulesModal.quiet.days")} data-testid="follow-up-quiet-days">
          {WEEK_ORDER.map((day) => (
            <Chip key={day} tone="primary" selected={!off.has(day)} label={t(DAY_KEYS[day])} icon={!off.has(day) ? "check" : undefined} onClick={() => flip(day)} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="flex w-36 flex-col gap-1.5 text-sm font-medium text-text-primary">
          {t("book.fu.rulesModal.quiet.from")}
          <SingleSelect options={HOUR_OPTIONS.filter((hour) => hour < quiet.toHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(quiet.fromHour)} onValueChange={(value) => onChange({ ...quiet, fromHour: Number(value) })} data-testid="follow-up-quiet-from" />
        </label>
        <label className="flex w-36 flex-col gap-1.5 text-sm font-medium text-text-primary">
          {t("book.fu.rulesModal.quiet.to")}
          <SingleSelect options={HOUR_OPTIONS.filter((hour) => hour > quiet.fromHour).map((hour) => ({ value: String(hour), label: hourLabel(hour) }))} value={String(quiet.toHour)} onValueChange={(value) => onChange({ ...quiet, toHour: Number(value) })} data-testid="follow-up-quiet-to" />
        </label>
      </div>
      <p className="text-xs text-text-muted">{t("book.fu.rulesModal.quiet.legal")}</p>
    </Panel>
  );
}

/** El título de un grupo de la lista de motivos. */
function ListHeading({ children }: { children: React.ReactNode }) {
  return <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-text-muted first:pt-0">{children}</p>;
}

/** Una fila de la lista de motivos: su nombre y lo que dice su regla en una línea. */
function MotiveRow({ id, checked, onSelect, icon, summary }: { id: MotiveId; checked: boolean; onSelect: (id: MotiveId) => void; icon: React.ReactElement; summary: string }) {
  const t = useAppT();
  return (
    <SelectableRow role="radio" checked={checked} label={t(REASON_KEYS[id])} onClick={() => onSelect(id)} leading={<IconTile icon={icon} tone={REASON_TONE[id]} size="md" />}>
      <span className="truncate text-sm font-semibold text-text-primary">{t(REASON_KEYS[id])}</span>
      <span className="line-clamp-2 text-xs text-text-muted" data-testid={`follow-up-play-summary-${id}`}>
        {summary}
      </span>
    </SelectableRow>
  );
}

/** Lo que hace un momento en una línea: su regla, o la llamada de «falla seguido». */
function momentSummaryOf(t: Translate, rules: FollowUpRulesInput, id: MomentId): string {
  if (id === "unreliable") return momentIncluded(rules, id) ? t("book.fu.rulesModal.moment.unreliable.summary", { misses: rules.unreliable.misses, days: rules.unreliable.days }) : t("book.fu.rulesModal.excluded");
  return summaryOf(t, id === "expiring" ? rules.expiring.play : id === "firstThanks" ? rules.firstThanks.play : id === "birthday" ? rules.birthday.play : id === "anniversary" ? rules.anniversary.play : rules.visitMilestone.play, momentIncluded(rules, id), id === "expiring" ? "notice" : "greeting");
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
function MessagePreview({ rules, reason }: { rules: FollowUpRulesInput; reason: PlayReasonId | "expiring" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone" }) {
  const t = useAppT();
  const lineOf = usePlayLine();
  const play = playOf(rules, reason);
  const sample = { name: t("book.fu.rulesPage.sample.name"), barber: t("book.fu.rulesPage.sample.barber"), shop: t("book.fu.rulesPage.sample.shop"), day: t("book.fu.rulesPage.sample.day"), time: milestoneLabel(t, rules.anniversary.milestones[0] ?? 12), count: rules.visitMilestone.milestones[0] ?? 10, what: t("book.fu.rulesPage.sample.expiring"), date: t("book.fu.rulesPage.sample.date") };
  // La firma de este motivo: la suya si su regla dice una, o la general.
  const sender = baseSenderOf(rules, reason);
  const context = isPlayReason(reason) && play?.askContext ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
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
          <Badge variant="outline">{!isPlayReason(reason) && play.action === "reminder" ? t(reason === "expiring" ? "book.fu.rulesModal.moment.notice" : "book.fu.rulesModal.action.greeting") : actionLabelOf(t, play)}</Badge>
          {isPlayReason(reason) && <Badge variant="outline">{play.afterDays === 0 ? t("book.fu.plays.afterNow") : t("book.fu.plays.afterOption", { count: play.afterDays })}</Badge>}
          <Badge variant={play.auto ? "info" : "outline"} className={cn(!play.auto && "text-text-secondary")}>
            {play.auto ? t("book.fu.rulesModal.chip.auto") : t("book.fu.rulesModal.chip.manual")}
          </Badge>
          {isPlayReason(reason) && play.askContext && <Badge variant="outline">{t("book.fu.rulesModal.chip.context")}</Badge>}
        </div>
      )}
    </div>
  );
}
