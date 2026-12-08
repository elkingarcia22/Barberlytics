import * as React from "react";
import { Cake, HeartHandshake, Hourglass, CalendarClock, CalendarX, PartyPopper, RotateCcw, Save, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { ThemaTabs } from "@/components/navigation";
import { ModalShell } from "@/components/overlays";
import { SelectableRow } from "@/components/selection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PLAY_REASONS } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS, followMessage } from "./followUpModel";
import { MOMENT_IDS, momentIncluded, type MomentId } from "./followUpMoments";
import { MomentDetail } from "./FollowUpMomentDetail";
import { FollowUpGeneralTab } from "./FollowUpGeneralTab";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";

const TABS = ["plays", "general"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", general: "book.fu.rulesModal.tab.general" } as const;
/** El color de cada motivo, de lo más leve a lo más grave, y el de cada momento. */
const REASON_TONE = { late: "warning", noSecond: "info", slipping: "warning", lost: "negative", expiring: "warning", firstThanks: "positive", birthday: "primary", anniversary: "primary", visitMilestone: "primary", unreliable: "negative" } as const;
const MOMENT_ICON = { expiring: <Hourglass />, firstThanks: <HeartHandshake />, birthday: <Cake />, anniversary: <PartyPopper />, visitMilestone: <Trophy />, unreliable: <CalendarX /> } as const;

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
/** Desde aquí la lista y el detalle van lado a lado, cada uno con su scroll. */
const SPLIT = "(min-width: 768px)";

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
  // Con dos columnas, las pestañas y la lista quedan fijas y solo se desplaza el detalle; en el celular, todo de corrido.
  const split = useMediaQuery(SPLIT);
  const saved = React.useMemo(() => withOwnSenders(stored), [stored]);
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState<RulesTab>("plays");
  const [reason, setReason] = React.useState<MotiveId>("late");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));
  // Con texto propio, el mensaje sigue a la regla: {oferta} y la frase de «aún no» entran o salen con ella.
  const setPlay = (patch: Partial<FollowUpPlayInput>) =>
    setDraft((current) => {
      if (isMoment(reason)) return current;
      const play = current.plays[reason];
      const sender = play.sender === "inherit" ? current.sender : play.sender;
      return { ...current, plays: { ...current.plays, [reason]: { ...play, ...followMessage(t, sender, play, patch) } } };
    });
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
      scroll={split ? "content" : "body"}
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
      <div className={cn("flex w-full flex-col gap-6", split && "min-h-0 flex-1")} data-testid="follow-up-rules">
        <ThemaTabs className="mb-0 w-max shrink-0" fitContent tabs={TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))} activeTabId={tab} onTabChange={(next) => setTab(next as RulesTab)} />
        {tab === "plays" ? (
          <div className={cn("grid min-w-0 items-start gap-6 md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,272px)_minmax(0,1fr)] md:items-stretch")}>
            <MotiveMenu reason={reason} onSelect={setReason} rules={draft} />
            {/* Lo único que se desplaza: el detalle del motivo. */}
            <div className="min-w-0 md:min-h-0 md:overflow-y-auto md:overscroll-contain md:pb-4" data-testid="follow-up-rules-detail">
              {isMoment(reason) ? (
                <MomentDetail moment={reason} rules={draft} set={set} />
              ) : (
                <PlayDetail reason={reason} rules={draft} onPlay={setPlay} onEscalation={(patch) => set("escalation", { ...draft.escalation, ...patch })} onInclude={set} />
              )}
            </div>
          </div>
        ) : (
          <div className={cn(split && "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4")}>
            <FollowUpGeneralTab rules={draft} set={set} update={setDraft} />
          </div>
        )}
      </div>
    </ModalShell>
  );
}

type MenuGroup = "rhythm" | "moments";
const groupOf = (id: MotiveId): MenuGroup => (isMoment(id) ? "moments" : "rhythm");

/**
 * La lista de motivos como un menú: dos grupos plegables («Según su ritmo» y «Momentos»), abierto el del motivo que se
 * está viendo. Uno abierto a la vez, así la lista cabe sin scroll. Cada grupo dice cuántos tiene activos.
 */
function MotiveMenu({ reason, onSelect, rules }: { reason: MotiveId; onSelect: (id: MotiveId) => void; rules: FollowUpRulesInput }) {
  const t = useAppT();
  const [open, setOpen] = React.useState<string>(groupOf(reason));
  const groups: { id: MenuGroup; label: string; items: readonly MotiveId[]; active: number }[] = [
    { id: "rhythm", label: t("book.fu.rulesModal.group.rhythm"), items: PLAY_REASONS, active: PLAY_REASONS.filter((id) => includedOf(rules, id)).length },
    { id: "moments", label: t("book.fu.rulesModal.group.moments"), items: MOMENT_IDS, active: MOMENT_IDS.filter((id) => momentIncluded(rules, id)).length },
  ];
  return (
    <nav aria-label={t("book.fu.rulesPage.col.reason")} className="rounded-2xl border border-border/60 bg-surface p-2 md:min-h-0 md:overflow-y-auto md:overscroll-contain" data-testid="follow-up-plays">
      <Accordion type="single" collapsible value={open} onValueChange={setOpen}>
        {groups.map((group) => (
          <AccordionItem key={group.id} value={group.id} className="border-border/60">
            <AccordionTrigger className="items-center px-3 hover:no-underline" data-testid={`follow-up-group-${group.id}`}>
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="truncate text-sm font-semibold text-text-primary">{group.label}</span>
                <Badge variant="secondary" className="shrink-0">
                  {t("book.fu.rulesModal.group.active", { active: group.active, total: group.items.length })}
                </Badge>
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-2">
              <div role="radiogroup" aria-label={group.label} className="flex flex-col gap-1">
                {group.items.map((id) =>
                  isMoment(id) ? (
                    <MotiveRow key={id} id={id} checked={id === reason} onSelect={onSelect} icon={MOMENT_ICON[id]} summary={momentSummaryOf(t, rules, id)} off={!momentIncluded(rules, id)} />
                  ) : (
                    <MotiveRow key={id} id={id} checked={id === reason} onSelect={onSelect} icon={<CalendarClock />} summary={summaryOf(t, rules.plays[id], includedOf(rules, id))} off={!includedOf(rules, id)} />
                  ),
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </nav>
  );
}

/** Una fila de la lista de motivos: su nombre y lo que dice su regla en una línea. */
function MotiveRow({ id, checked, onSelect, icon, summary, off }: { id: MotiveId; checked: boolean; onSelect: (id: MotiveId) => void; icon: React.ReactElement; summary: string; off: boolean }) {
  const t = useAppT();
  // Solo el icono y el nombre, para que la lista se lea de un vistazo; lo que dice la regla queda para lectores de
  // pantalla y en el detalle. Un motivo apagado se ve atenuado.
  return (
    <SelectableRow role="radio" checked={checked} label={t(REASON_KEYS[id])} onClick={() => onSelect(id)} leading={<IconTile icon={icon} tone={REASON_TONE[id]} size="sm" />} className={cn(off && "opacity-60")}>
      <span className="truncate text-sm font-medium text-text-primary">{t(REASON_KEYS[id])}</span>
      <span className="sr-only" data-testid={`follow-up-play-summary-${id}`}>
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

