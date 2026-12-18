import * as React from "react";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Save } from "@/icons/glyphs/Save";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { ThemaTabs } from "@/components/navigation";
import { DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { IconTile } from "@/components/utility/IconTile";
import { PLAY_REASONS } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { followMessage } from "./followUpModel";
import { momentIncluded } from "./followUpMoments";
import { MOMENT_ICON, REASON_TONE, includedOf, momentSummaryOf, summaryOf, withOwnSenders } from "./followUpRulesSummary";
import { MomentDetail } from "./FollowUpMomentDetail";
import { FollowUpGeneralTab } from "./FollowUpGeneralTab";
import { GENERAL_SECTION_META, type GeneralSectionId } from "./followUpGeneralSections";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";
import { SkeletonTabbedDrawer } from "@/components/feedback";

const TABS = ["plays", "general"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", general: "book.fu.rulesModal.tab.general" } as const;
/**
 * Lo que se abre desde la lista de «Por motivo»: un motivo de ritmo o «falla seguido». Los momentos de fidelidad
 * (cumpleaños, aniversario…) se configuran en Fidelización desde el 2026-12-14.
 */
type MotiveId = PlayReasonId | "unreliable";
const isMoment = (id: MotiveId): id is "unreliable" => id === "unreliable";

interface RulesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Las reglas del seguimiento en un cajón, como Fidelización › Configurar, abierto desde cualquier lugar de Clientes.
 * Dos pestañas: «Por motivo», la lista de motivos con lo que dice cada regla, y «General», lo que vale para todos. Al
 * tocar un motivo (o una parte de General) se abre como página del cajón, con «Volver» arriba. Guardar y descartar van
 * en el pie y guardan todo lo que cambió.
 */
export function FollowUpRulesDrawer({ open, onOpenChange }: RulesDrawerProps) {
  const t = useAppT();
  const query = useFollowUpRulesQuery(open);
  return (
    <QueryBoundary
      query={query}
      loading={
        <DrawerShell open={open} onOpenChange={onOpenChange} size="3xl" title={t("book.fu.rules.title")} description={t("book.fu.rulesPage.description")}>
          <SkeletonTabbedDrawer />
        </DrawerShell>
      }
    >
      {(rules) => <RulesDrawerBody key={JSON.stringify(rules)} saved={rules} open={open} onOpenChange={onOpenChange} />}
    </QueryBoundary>
  );
}

function RulesDrawerBody({ saved: stored, open, onOpenChange }: RulesDrawerProps & { saved: FollowUpRulesInput }) {
  const t = useAppT();
  const save = useSaveFollowUpRules();
  const saved = React.useMemo(() => withOwnSenders(stored), [stored]);
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState<RulesTab>("plays");
  // La página abierta en cada pestaña; `null`, su lista.
  const [motive, setMotive] = React.useState<MotiveId | null>(null);
  const [section, setSection] = React.useState<GeneralSectionId | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));
  // Con texto propio, el mensaje sigue a la regla: {oferta} y la frase de «aún no» entran o salen con ella.
  const setPlay = (reason: PlayReasonId, patch: Partial<FollowUpPlayInput>) =>
    setDraft((current) => {
      const play = current.plays[reason];
      const sender = play.sender === "inherit" ? current.sender : play.sender;
      return { ...current, plays: { ...current.plays, [reason]: { ...play, ...followMessage(t, sender, play, patch) } } };
    });
  const close = () => {
    setMotive(null);
    setSection(null);
    onOpenChange(false);
  };
  const discard = () => setDraft(saved);
  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        toast.success(t("book.fu.rules.saved"));
        close();
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });

  const page = tab === "plays" ? (motive ? t(REASON_KEYS[motive]) : null) : section ? t(GENERAL_SECTION_META[section].label) : null;
  const back = () => (tab === "plays" ? setMotive(null) : setSection(null));

  return (
    <DrawerShell
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      size="3xl"
      title={t("book.fu.rules.title")}
      description={t("book.fu.rulesPage.description")}
      actions={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-text-muted" role="status">
            {dirty ? t("book.fu.rulesPage.dirty") : t("book.fu.rulesModal.saved")}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" disabled={!dirty || save.isPending} onClick={discard} data-testid="follow-up-rules-discard">
              <RotateCcw /> {t("book.fu.rulesPage.discard")}
            </Button>
            <Button disabled={!dirty || save.isPending} onClick={submit} data-testid="follow-up-rules-save">
              <Save /> {t("book.fu.rules.save")}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex min-w-0 flex-col gap-6" data-testid="follow-up-rules">
        {page ? (
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" onClick={back} aria-label={t("book.fu.rulesDrawer.back")} data-testid="follow-up-rules-back">
                  <ArrowLeft />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("book.fu.rulesDrawer.back")}</TooltipContent>
            </Tooltip>
            <span className="text-sm text-text-muted">
              {t(TAB_KEYS[tab])} / <span className="font-medium text-text-primary">{page}</span>
            </span>
          </div>
        ) : (
          <ThemaTabs className="mb-0 w-max shrink-0" fitContent tabs={TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))} activeTabId={tab} onTabChange={(next) => setTab(next as RulesTab)} />
        )}
        {tab === "plays" ? (
          motive === null ? (
            <MotiveList rules={draft} onOpen={setMotive} />
          ) : isMoment(motive) ? (
            <MomentDetail moment={motive} rules={draft} set={set} />
          ) : (
            <PlayDetail reason={motive} rules={draft} onPlay={(patch) => setPlay(motive, patch)} onEscalation={(patch) => set("escalation", { ...draft.escalation, ...patch })} onInclude={set} />
          )
        ) : (
          <FollowUpGeneralTab rules={draft} set={set} update={setDraft} open={section} onOpen={setSection} />
        )}
      </div>
    </DrawerShell>
  );
}

/**
 * La lista de motivos en dos bloques: «Según su ritmo» (los cuatro de siempre) y «Sus faltas» (falla seguido), cada
 * uno con lo que dice su regla en una línea. Abajo, a dónde se fueron los momentos: Fidelización › Configurar.
 */
function MotiveList({ rules, onOpen }: { rules: FollowUpRulesInput; onOpen: (id: MotiveId) => void }) {
  const t = useAppT();
  const navigate = useNavigate();
  const active = PLAY_REASONS.filter((id) => includedOf(rules, id)).length;
  return (
    <div className="flex min-w-0 flex-col gap-5" data-testid="follow-up-plays">
      <MotiveBlock label={t("book.fu.rulesModal.group.rhythm")} badge={t("book.fu.rulesModal.group.active", { active, total: PLAY_REASONS.length })} testId="follow-up-group-rhythm">
        {PLAY_REASONS.map((id) => (
          <MotiveRow key={id} id={id} onOpen={onOpen} icon={<CalendarClock />} summary={summaryOf(t, rules.plays[id], includedOf(rules, id))} off={!includedOf(rules, id)} />
        ))}
      </MotiveBlock>
      <MotiveBlock label={t("book.fu.rulesModal.group.misses")} testId="follow-up-group-misses">
        <MotiveRow id="unreliable" onOpen={onOpen} icon={MOMENT_ICON.unreliable} summary={momentSummaryOf(t, rules, "unreliable")} off={!momentIncluded(rules, "unreliable")} />
      </MotiveBlock>
      <div className="rounded-xl bg-surface-subtle p-3" data-testid="follow-up-moments-moved">
        <p className="text-sm font-medium text-text-primary">{t("book.fu.rulesModal.momentsMoved.title")}</p>
        <p className="text-xs text-text-muted">{t("book.fu.rulesModal.momentsMoved.hint")}</p>
        <Button variant="link" size="sm" className="h-auto px-0" onClick={() => navigate("/fidelizacion/momentos?configurar=momentos")}>
          {t("book.fu.rulesModal.momentsMoved.go")} <ArrowUpRight />
        </Button>
      </div>
    </div>
  );
}

function MotiveBlock({ label, badge, testId, children }: { label: string; badge?: string; testId: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2" aria-label={label} data-testid={testId}>
      <div className="flex items-center gap-2">
        <h3 className="truncate text-sm font-semibold text-text-primary">{label}</h3>
        {badge && (
          <Badge variant="secondary" className="shrink-0">
            {badge}
          </Badge>
        )}
      </div>
      <ListItemGroup>{children}</ListItemGroup>
    </section>
  );
}

/** Una fila de la lista: el motivo y lo que dice su regla en una línea. Un motivo apagado se ve atenuado. */
function MotiveRow({ id, onOpen, icon, summary, off }: { id: MotiveId; onOpen: (id: MotiveId) => void; icon: React.ReactElement; summary: string; off: boolean }) {
  const t = useAppT();
  return (
    <ListItem
      className={cn(off && "opacity-60")}
      leading={<IconTile icon={icon} tone={REASON_TONE[id]} size="sm" />}
      title={t(REASON_KEYS[id])}
      description={<span data-testid={`follow-up-play-summary-${id}`}>{summary}</span>}
      actions={<ChevronRight className="size-4 text-text-muted" aria-hidden />}
      onClick={() => onOpen(id)}
      data-testid={`follow-up-motive-row-${id}`}
    />
  );
}
