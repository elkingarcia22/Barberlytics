import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { History } from "@/icons/glyphs/History";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { AiGeneratedBadge } from "@/components/ai-interaction";
import { Field, Rating } from "@/components/forms";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead, PanelField, PanelSubpage } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { whatsappLink } from "@/features/customers/relationship";
import { ThemaIcon } from "@/icons";
import { mainComplaintOf, npsGroupOf } from "./satisfactionModel";
import { CONDITION_KEYS, STAGE_KEYS } from "../bookModel";
import { clientRowsOf } from "./clientSatisfaction";
import { ClientBody } from "./SatisfactionClientDrawer";
import { APOLOGY_KEYS, CHANNEL_KEYS, NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT, THEME_KEYS } from "./satisfactionLabels";
import { useRecoveryMutation } from "./satisfactionQueries";
import type { RecoveryStatus, SatisfactionResponse } from "./satisfactionTypes";
import { StatusBadge } from "@/components/data-display";

const LONG: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const MAX_NOTE = 500;

/** Una página del cajón: una respuesta o un cliente con todas las suyas. Se apilan: la última es la que se ve. */
export type SatisfactionDrawerPage = { kind: "response"; id: string } | { kind: "client"; id: string };

export interface SatisfactionDrawerProps {
  /** Lo que se ha ido abriendo dentro del cajón; vacío, cerrado. */
  stack: readonly SatisfactionDrawerPage[];
  /** Las respuestas de donde salen la respuesta y el cliente que se ven. */
  items: readonly SatisfactionResponse[];
  onNavigate: (stack: SatisfactionDrawerPage[]) => void;
  /** Quien ve sin poder cambiar (el barbero, o mirando como otro rol): sin botones de atender. */
  readOnly: boolean;
  respondHours: number;
  /** La página de entrada cuando el cajón lo abre otra cosa (una gráfica del Resumen): desde ella se entra a un cliente o a una respuesta y se vuelve. */
  root?: { title: string; description?: string; body: React.ReactNode; actions?: React.ReactNode } | null;
  /** Se cerró el cajón entero, con su página de entrada. */
  onClose?: () => void;
  /** Abierto desde la ficha del cliente: sin los botones que llevan a ella. */
  fromProfile?: boolean;
}

/**
 * Un solo cajón para Satisfacción que navega por dentro, nunca uno encima de otro: una respuesta (lo que contestó, de
 * qué visita y, si fue mala, qué se hace con ella —el borrador de disculpa y los pasos «contactado» y «resuelto» con su
 * nota, con un solo botón principal—) o un cliente con todas sus calificaciones. Desde una respuesta se va a las demás
 * del cliente y desde el cliente a cada respuesta, con «Volver».
 */
export function SatisfactionDrawer({ stack, items, onNavigate, readOnly, respondHours, root = null, onClose, fromProfile = false }: SatisfactionDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const page = stack[stack.length - 1] ?? null;
  const item = page?.kind === "response" ? (items.find((row) => row.id === page.id) ?? null) : null;
  const client = page?.kind === "client" ? (clientRowsOf(items.filter((row) => row.clientId === page.id), now)[0] ?? null) : null;
  const clientCount = item ? items.filter((row) => row.clientId === item.clientId).length : 0;
  const push = (next: SatisfactionDrawerPage) => onNavigate([...stack, next]);
  const back = stack.length > 1 || (root !== null && stack.length > 0) ? () => onNavigate(stack.slice(0, -1)) : null;
  // La nota va con el paso siguiente: se escribe en «Qué hacemos» y se guarda con el botón del pie.
  // Atada a su paso: al cambiar de respuesta o de estado arranca vacía.
  const stepKey = `${item?.id ?? ""}-${item?.recovery?.status ?? ""}`;
  const [draft, setDraft] = React.useState({ key: "", text: "" });
  const note = draft.key === stepKey ? draft.text : "";
  const setNote = (text: string) => setDraft({ key: stepKey, text });
  const person = item ?? client?.last ?? null;
  // Quién es hoy en Clientes (etapa y ritmo), tras la línea de arriba: «… · VIP · Se está yendo».
  const withClientState = (text: string | undefined) => {
    const state = person?.client;
    if (!state || text === undefined) return text;
    return [text, t(STAGE_KEYS[state.stage]), state.condition ? t(CONDITION_KEYS[state.condition]) : null].filter(Boolean).join(" · ");
  };
  const first = client ? client.responses[client.responses.length - 1] : null;

  const body = item ? (
    <div className="flex flex-col gap-section">
      {/* Un cliente califica cada visita: desde una respuesta se llega a todas las suyas (si no se viene de ahí). */}
      {clientCount > 1 && !stack.some((entry) => entry.kind === "client") && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => push({ kind: "client", id: item.clientId })} data-testid="satisfaction-open-client">
          <History /> {t("book.sat.detail.allFromClient", { count: clientCount })}
        </Button>
      )}
      <DetailBody item={item} readOnly={readOnly} note={note} onNote={setNote} />
    </div>
  ) : client ? (
    <ClientBody row={client} respondHours={respondHours} onOpenResponse={(response) => push({ kind: "response", id: response.id })} />
  ) : null;

  return (
    <DrawerShell
      open={stack.length > 0 || root !== null}
      onOpenChange={(next) => {
        if (next) return;
        onNavigate([]);
        onClose?.();
      }}
      size="lg"
      leading={person ? <CustomerAvatar name={person.clientName} avatarUrl={person.avatarUrl} /> : undefined}
      title={person?.clientName ?? root?.title ?? ""}
      description={withClientState(
        item
          ? t("book.sat.detail.answered", { date: formatDate(new Date(item.answeredAt), LONG), channel: t(CHANNEL_KEYS[item.channel]) })
          : client && first
            ? t("book.sat.client.since", { count: client.count, date: formatDate(new Date(first.answeredAt), LONG) })
            : root?.description,
      )}
      footer={item && (!fromProfile || (item.recovery !== null && !readOnly)) ? <DetailFooter item={item} readOnly={readOnly} note={note} fromProfile={fromProfile} /> : undefined}
      actions={
        client ? (
          fromProfile ? undefined : <Button variant="outline" onClick={() => navigate(`/clientes/${client.clientId}`)}>
            {t("book.sat.client.openProfile")} <ArrowUpRight />
          </Button>
        ) : body ? undefined : (
          root?.actions
        )
      }
    >
      {body &&
        (back ? (
          // Con «Volver» a la página de antes (el cliente o la respuesta de donde se vino).
          <PanelSubpage key={`${page?.kind}-${page?.id}`} title={item ? t("book.sat.client.ratingOf", { date: formatDate(new Date(item.answeredAt), LONG) }) : t("book.sat.client.responses")} onBack={back}>
            {body}
          </PanelSubpage>
        ) : (
          body
        ))}
      {!body && root?.body}
    </DrawerShell>
  );
}

interface NoteProps {
  readOnly: boolean;
  note: string;
  onNote: (note: string) => void;
}

function DetailBody({ item, ...noteProps }: { item: SatisfactionResponse } & NoteProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const formatMoney = useMoney();
  const group = npsGroupOf(item.nps);
  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction-detail">
      <PanelCard>
        <PanelCardHead
          eyebrow={t("book.sat.detail.rating")}
          title={<Rating value={item.rating} readOnly size="lg" label={t("book.sat.detail.ratingAria", { rating: formatNumber(item.rating) })} />}
          aside={
            item.nps === null || group === null ? (
              <Text size="xs" tone="muted">
                {t("book.sat.detail.noNps")}
              </Text>
            ) : (
              <span className="flex flex-col items-end gap-1">
                <Text as="span" size="sm" weight="semibold" className="tabular-nums">
                  {t("book.sat.detail.nps", { nps: formatNumber(item.nps) })}
                </Text>
                <StatusBadge vocabulary={NPS_GROUP_VARIANT} status={group} label={t(NPS_GROUP_KEYS[group])} />
              </span>
            )
          }
        />
        {item.comment ? (
          <blockquote className="border-l-2 border-primary/50 pl-3 text-sm text-text-primary">«{item.comment}»</blockquote>
        ) : (
          <Text size="sm" tone="muted">
            {t("book.sat.detail.noComment")}
          </Text>
        )}
        {item.themes.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label={t("book.sat.detail.themes")}>
            {item.themes.map((theme) => (
              <Badge key={`${theme.id}-${theme.tone}`} variant={theme.tone === "good" ? "positive" : "negative"}>
                {t(THEME_KEYS[theme.id])}
              </Badge>
            ))}
          </div>
        )}
      </PanelCard>

      <PanelField
        eyebrow={t("book.sat.detail.visit")}
        value={t("book.sat.detail.visitValue", { service: item.service, barber: item.barberName })}
        detail={`${formatDate(new Date(item.visitAt), LONG)} · ${formatMoney(item.total)}`}
        icon="scissors"
      />
      <PanelField
        eyebrow={t("book.sat.detail.public")}
        value={item.publicReview ? t("book.sat.detail.publicYes") : t("book.sat.detail.publicNo")}
        detail={t("book.sat.detail.publicHint")}
        icon="google"
      />
      {item.recovery && <RecoverySection item={item} {...noteProps} />}
    </div>
  );
}

/** Qué se ha hecho con la mala y, mientras no esté resuelta, el borrador de lo que se le puede escribir. */
function RecoverySection({ item, readOnly, note, onNote }: { item: SatisfactionResponse } & NoteProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const recovery = item.recovery;
  if (!recovery) return null;
  return (
    <DrawerSection
      icon={HeartHandshake}
      tone={recovery.status === "resolved" ? "positive" : "warning"}
      title={t("book.sat.recovery.title")}
      hint={t("book.sat.recovery.hint")}
      action={<StatusBadge vocabulary={RECOVERY_VARIANT} status={recovery.status} label={t(RECOVERY_KEYS[recovery.status])} />}
      contentClassName="flex flex-col gap-stack"
    >
      {recovery.status !== "open" && recovery.by && recovery.at ? (
        <Text size="sm" tone="muted" data-testid="satisfaction-recovery-log">
          {t(recovery.status === "resolved" ? "book.sat.recovery.resolvedBy" : "book.sat.recovery.contactedBy", { by: recovery.by, date: formatDate(new Date(recovery.at), LONG) })}
          {recovery.note ? ` ${recovery.note}` : ""}
        </Text>
      ) : (
        <Text size="sm" tone="muted">
          {t("book.sat.recovery.openHint")}
        </Text>
      )}
      {recovery.status !== "resolved" && <ApologyDraft key={item.id} item={item} />}
      {recovery.status !== "resolved" && !readOnly && (
        <Field label={t("book.sat.recovery.note")}>
          <Textarea value={note} maxLength={MAX_NOTE} onChange={(event) => onNote(event.target.value)} rows={2} placeholder={t(recovery.status === "open" ? "book.sat.recovery.notePlaceholderContact" : "book.sat.recovery.notePlaceholderResolve")} />
        </Field>
      )}
    </DrawerSection>
  );
}

function useDraftOf(item: SatisfactionResponse): string {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { user } = useAuth();
  const complaint = mainComplaintOf(item);
  return t("book.sat.draft.body", {
    name: item.clientName.split(" ")[0] ?? item.clientName,
    date: formatDate(new Date(item.visitAt), { day: "numeric", month: "long" }),
    apology: t(complaint ? APOLOGY_KEYS[complaint] : "book.sat.draft.generic"),
    me: user?.name.split(" ")[0] ?? "",
  });
}

/** El borrador de disculpa: lo escribe Clipper con lo que le molestó, se puede cambiar y se manda por WhatsApp. */
function ApologyDraft({ item }: { item: SatisfactionResponse }) {
  const t = useAppT();
  const initial = useDraftOf(item);
  const [body, setBody] = React.useState(initial);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      toast.success(t("book.sat.draft.copied"));
    } catch {
      toast.error(t("book.sat.draft.copyFailed"));
    }
  };
  return (
    <div className="flex flex-col gap-2" data-testid="satisfaction-draft">
      <span className="inline-flex items-center gap-1.5">
        <Text as="span" size="sm" weight="medium">
          {t("book.sat.draft.label")}
        </Text>
        <AiGeneratedBadge />
      </span>
      <Textarea aria-label={t("book.sat.draft.label")} value={body} onChange={(event) => setBody(event.target.value)} rows={6} />
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={whatsappLink(item.phone, body)} target="_blank" rel="noreferrer">
            <ThemaIcon name="chat" />
            {t("book.sat.draft.whatsapp")}
          </a>
        </Button>
        <Button size="sm" variant="ghost" onClick={() => void copy()}>
          <ThemaIcon name="copy" />
          {t("book.sat.draft.copy")}
        </Button>
      </div>
    </div>
  );
}

const NEXT_STATUS: Readonly<Record<RecoveryStatus, RecoveryStatus>> = { open: "contacted", contacted: "resolved", resolved: "open" };
const NEXT_KEYS = { open: "book.sat.recovery.markContacted", contacted: "book.sat.recovery.markResolved", resolved: "book.sat.recovery.reopen" } as const;

/** El pie: ir a la ficha y, si es una mala, el paso siguiente (con la nota de «Qué hacemos») como único botón principal. */
function DetailFooter({ item, readOnly, note, fromProfile }: { item: SatisfactionResponse; readOnly: boolean; note: string; fromProfile: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const mutation = useRecoveryMutation();
  const status = item.recovery?.status ?? null;
  const advance = () => {
    if (status === null) return;
    const next = NEXT_STATUS[status];
    mutation.mutate(
      { id: item.id, input: { status: next, ...(note.trim() ? { note: note.trim() } : {}) } },
      {
        onSuccess: () => toast.success(t(next === "open" ? "book.sat.recovery.reopened" : next === "contacted" ? "book.sat.recovery.savedContacted" : "book.sat.recovery.savedResolved")),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      },
    );
  };
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-2">
        {!fromProfile && (
          <Button variant="outline" onClick={() => navigate(`/clientes/${item.clientId}`)}>
            {t("book.sat.detail.profile")}
          </Button>
        )}
        {status !== null && !readOnly && (
          <Button variant={status === "resolved" ? "outline" : "default"} onClick={advance} disabled={mutation.isPending} data-testid="satisfaction-advance">
            {t(NEXT_KEYS[status])}
          </Button>
        )}
      </div>
    </div>
  );
}
