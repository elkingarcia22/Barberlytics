import * as React from "react";
import { ArrowUpRight, CalendarClock, RotateCcw, Save } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { ThemaTabs } from "@/components/navigation";
import { ModalShell } from "@/components/overlays";
import { SelectableRow } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PLAY_REASONS } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { followMessage } from "./followUpModel";
import { momentIncluded } from "./followUpMoments";
import { MOMENT_ICON, REASON_TONE, includedOf, momentSummaryOf, summaryOf, withOwnSenders } from "./followUpRulesSummary";
import { MomentDetail } from "./FollowUpMomentDetail";
import { FollowUpGeneralTab } from "./FollowUpGeneralTab";
import type { FollowUpPlayInput, FollowUpRulesInput, PlayReasonId } from "./followUpTypes";
import { PlayDetail } from "./FollowUpPlayDetail";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "./queries";

const TABS = ["plays", "general"] as const;
type RulesTab = (typeof TABS)[number];
const TAB_KEYS = { plays: "book.fu.rulesModal.tab.plays", general: "book.fu.rulesModal.tab.general" } as const;
/**
 * Lo que se elige en la lista de la izquierda: un motivo de ritmo o «falla seguido». Los momentos de fidelidad
 * (cumpleaños, aniversario…) se configuran en Fidelización desde el 2026-12-14.
 */
type MotiveId = PlayReasonId | "unreliable";
const isMoment = (id: MotiveId): id is "unreliable" => id === "unreliable";

/** Desde aquí la lista y el detalle van lado a lado, cada uno con su scroll. */
const SPLIT = "(min-width: 768px)";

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
          <FollowUpGeneralTab rules={draft} set={set} update={setDraft} />
        )}
      </div>
    </ModalShell>
  );
}

/**
 * La lista de motivos, en dos bloques sin plegar: «Según su ritmo» (los cuatro de siempre) y «Sus faltas» (falla
 * seguido). Abajo, a dónde se fueron los momentos: Fidelización › Configurar.
 */
function MotiveMenu({ reason, onSelect, rules }: { reason: MotiveId; onSelect: (id: MotiveId) => void; rules: FollowUpRulesInput }) {
  const t = useAppT();
  const navigate = useNavigate();
  const active = PLAY_REASONS.filter((id) => includedOf(rules, id)).length;
  return (
    <nav aria-label={t("book.fu.rulesPage.col.reason")} className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-2 md:min-h-0 md:overflow-y-auto md:overscroll-contain" data-testid="follow-up-plays">
      <MenuBlock label={t("book.fu.rulesModal.group.rhythm")} badge={t("book.fu.rulesModal.group.active", { active, total: PLAY_REASONS.length })} testId="follow-up-group-rhythm">
        {PLAY_REASONS.map((id) => (
          <MotiveRow key={id} id={id} checked={id === reason} onSelect={onSelect} icon={<CalendarClock />} summary={summaryOf(t, rules.plays[id], includedOf(rules, id))} off={!includedOf(rules, id)} />
        ))}
      </MenuBlock>
      <MenuBlock label={t("book.fu.rulesModal.group.misses")} testId="follow-up-group-misses">
        <MotiveRow id="unreliable" checked={reason === "unreliable"} onSelect={onSelect} icon={MOMENT_ICON.unreliable} summary={momentSummaryOf(t, rules, "unreliable")} off={!momentIncluded(rules, "unreliable")} />
      </MenuBlock>
      <div className="mt-auto rounded-xl bg-surface-subtle p-3" data-testid="follow-up-moments-moved">
        <p className="text-sm font-medium text-text-primary">{t("book.fu.rulesModal.momentsMoved.title")}</p>
        <p className="text-xs text-text-muted">{t("book.fu.rulesModal.momentsMoved.hint")}</p>
        <Button variant="link" size="sm" className="h-auto px-0" onClick={() => navigate("/fidelizacion/momentos?configurar=momentos")}>
          {t("book.fu.rulesModal.momentsMoved.go")} <ArrowUpRight />
        </Button>
      </div>
    </nav>
  );
}

function MenuBlock({ label, badge, testId, children }: { label: string; badge?: string; testId: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1" data-testid={testId}>
      <div className="flex items-center gap-2 px-3 pt-2 pb-1">
        <span className="truncate text-sm font-semibold text-text-primary">{label}</span>
        {badge && (
          <Badge variant="secondary" className="shrink-0">
            {badge}
          </Badge>
        )}
      </div>
      <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
        {children}
      </div>
    </div>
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

