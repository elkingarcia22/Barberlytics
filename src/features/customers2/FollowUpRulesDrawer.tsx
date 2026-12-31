import * as React from "react";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { SettingsDrawer, SettingsIndex, type SettingsIndexItem } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { PLAY_REASONS } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { followMessage } from "./followUpModel";
import { momentIncluded } from "./followUpMoments";
import { MOMENT_ICON, REASON_TONE } from "./followUpRulesSummary";
import { includedOf, momentSummaryOf, summaryOf, withOwnSenders } from "./followUpRulesText";
import { MomentDetail } from "./FollowUpMomentDetail";
import { FollowUpGeneralTab } from "./FollowUpGeneralTab";
import { GENERAL_SECTION_META, type GeneralSectionId } from "./followUpGeneralSections";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";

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
  const query = useFollowUpRulesQuery(open);
  const chrome = useRulesChrome();
  if (query.data) return <RulesDrawerBody key={JSON.stringify(query.data)} saved={query.data} open={open} onOpenChange={onOpenChange} />;
  return <SettingsDrawer {...chrome} open={open} onClose={() => onOpenChange(false)} dirty={false} onSave={() => undefined} onDiscard={() => undefined} loading={!query.error} error={query.error ? describeError(query.error).title : undefined} />;
}

function RulesDrawerBody({ saved: stored, open, onOpenChange }: RulesDrawerProps & { saved: FollowUpRulesInput }) {
  const t = useAppT();
  const chrome = useRulesChrome();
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
  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        toast.success(t("book.fu.rules.saved"));
        close();
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });

  const title = tab === "plays" ? (motive ? t(REASON_KEYS[motive]) : null) : section ? t(GENERAL_SECTION_META[section].label) : null;
  const body =
    tab === "general" ? (
      <FollowUpGeneralTab rules={draft} set={set} update={setDraft} open={section} onOpen={setSection} />
    ) : motive === null ? (
      <MotiveList rules={draft} onOpen={setMotive} />
    ) : isMoment(motive) ? (
      <MomentDetail moment={motive} rules={draft} set={set} />
    ) : (
      <PlayDetail reason={motive} rules={draft} onPlay={(patch) => setPlay(motive, patch)} onEscalation={(patch) => set("escalation", { ...draft.escalation, ...patch })} onInclude={set} />
    );

  return (
    <SettingsDrawer
      {...chrome}
      open={open}
      onClose={close}
      tabs={TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))}
      tab={tab}
      onTabChange={(next) => setTab(next as RulesTab)}
      page={title ? { title, onBack: () => (tab === "plays" ? setMotive(null) : setSection(null)), content: body } : null}
      dirty={dirty}
      pending={save.isPending}
      onSave={submit}
      onDiscard={() => setDraft(saved)}
    >
      {body}
    </SettingsDrawer>
  );
}

/** Lo que no cambia del cajón, cargando o con las reglas: su título y lo que dice el pie. */
function useRulesChrome() {
  const t = useAppT();
  return {
    title: t("book.fu.rules.title"),
    description: t("book.fu.rulesPage.description"),
    labels: { dirty: t("book.fu.rulesPage.dirty"), clean: t("book.fu.rulesModal.saved"), discard: t("book.fu.rulesPage.discard"), save: t("book.fu.rules.save") },
    testId: "follow-up-rules",
  };
}

/**
 * La lista de motivos en dos bloques: «Según su ritmo» (los cuatro de siempre) y «Sus faltas» (falla seguido), cada
 * uno con lo que dice su regla en una línea. Abajo, a dónde se fueron los momentos: Fidelización › Configurar.
 */
function MotiveList({ rules, onOpen }: { rules: FollowUpRulesInput; onOpen: (id: MotiveId) => void }) {
  const t = useAppT();
  const navigate = useNavigate();
  /* Una fila: el motivo y lo que dice su regla en una línea. Un motivo apagado se ve atenuado. */
  const rowOf = (id: MotiveId, icon: React.ReactElement, summary: string, off: boolean): SettingsIndexItem => ({
    id,
    icon,
    tone: REASON_TONE[id],
    title: t(REASON_KEYS[id]),
    summary: <span data-testid={`follow-up-play-summary-${id}`}>{summary}</span>,
    off,
    testId: `follow-up-motive-row-${id}`,
  });
  const active = PLAY_REASONS.filter((id) => includedOf(rules, id)).length;
  return (
    <div className="flex min-w-0 flex-col gap-5" data-testid="follow-up-plays">
      <SettingsIndex
        title={t("book.fu.rulesModal.group.rhythm")}
        badge={t("book.fu.rulesModal.group.active", { active, total: PLAY_REASONS.length })}
        items={PLAY_REASONS.map((id) => rowOf(id, <CalendarClock />, summaryOf(t, rules.plays[id], includedOf(rules, id)), !includedOf(rules, id)))}
        onOpen={(id) => onOpen(id as MotiveId)}
        testId="follow-up-group-rhythm"
      />
      <SettingsIndex
        title={t("book.fu.rulesModal.group.misses")}
        items={[rowOf("unreliable", MOMENT_ICON.unreliable, momentSummaryOf(t, rules, "unreliable"), !momentIncluded(rules, "unreliable"))]}
        onOpen={(id) => onOpen(id as MotiveId)}
        testId="follow-up-group-misses"
      />
      <div className="rounded-xl bg-surface-subtle p-3" data-testid="follow-up-moments-moved">
        <p className="text-sm font-medium text-text-primary">{t("book.fu.rulesModal.momentsMoved.title")}</p>
        <p className="text-ui text-text-muted">{t("book.fu.rulesModal.momentsMoved.hint")}</p>
        <Button variant="link" size="sm" className="h-auto px-0" onClick={() => navigate("/fidelizacion/momentos?configurar=momentos")}>
          {t("book.fu.rulesModal.momentsMoved.go")} <ArrowUpRight />
        </Button>
      </div>
    </div>
  );
}
