import * as React from "react";
import { useNavigate } from "react-router";
import { HeartHandshake } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { AiGeneratedBadge } from "@/components/ai-interaction";
import { Field, Rating } from "@/components/forms";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead, PanelField } from "@/components/panel";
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
import { APOLOGY_KEYS, CHANNEL_KEYS, NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT, THEME_KEYS } from "./satisfactionLabels";
import { useRecoveryMutation } from "./satisfactionQueries";
import type { RecoveryStatus, SatisfactionResponse } from "./satisfactionTypes";

const LONG: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const MAX_NOTE = 500;

export interface SatisfactionDrawerProps {
  item: SatisfactionResponse | null;
  onClose: () => void;
  /** Quien ve sin poder cambiar (el barbero, o mirando como otro rol): sin botones de atender. */
  readOnly: boolean;
}

/**
 * Una respuesta: lo que contestó y de qué visita. Si fue mala, lo que se hace con ella —un borrador de disculpa que
 * se puede editar y mandar por WhatsApp, y los pasos «contactado» y «resuelto» con su nota— con un solo botón
 * principal, el del paso siguiente.
 */
export function SatisfactionDrawer({ item, onClose, readOnly }: SatisfactionDrawerProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  // La nota va con el paso siguiente: se escribe en «Qué hacemos» y se guarda con el botón del pie.
  // Atada a su paso: al cambiar de respuesta o de estado arranca vacía.
  const stepKey = `${item?.id ?? ""}-${item?.recovery?.status ?? ""}`;
  const [draft, setDraft] = React.useState({ key: "", text: "" });
  const note = draft.key === stepKey ? draft.text : "";
  const setNote = (text: string) => setDraft({ key: stepKey, text });
  return (
    <DrawerShell
      open={item !== null}
      onOpenChange={(next) => !next && onClose()}
      size="md"
      leading={item ? <CustomerAvatar name={item.clientName} avatarUrl={item.avatarUrl} /> : undefined}
      title={item?.clientName ?? ""}
      description={item ? t("book.sat.detail.answered", { date: formatDate(new Date(item.answeredAt), LONG), channel: t(CHANNEL_KEYS[item.channel]) }) : undefined}
      footer={item ? <DetailFooter item={item} readOnly={readOnly} note={note} /> : undefined}
    >
      {item && <DetailBody item={item} readOnly={readOnly} note={note} onNote={setNote} />}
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
                <Badge variant={NPS_GROUP_VARIANT[group]}>{t(NPS_GROUP_KEYS[group])}</Badge>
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
      action={<Badge variant={RECOVERY_VARIANT[recovery.status]}>{t(RECOVERY_KEYS[recovery.status])}</Badge>}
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
function DetailFooter({ item, readOnly, note }: { item: SatisfactionResponse; readOnly: boolean; note: string }) {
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
        <Button variant="outline" onClick={() => navigate(`/clientes/${item.clientId}`)}>
          {t("book.sat.detail.profile")}
        </Button>
        {status !== null && !readOnly && (
          <Button variant={status === "resolved" ? "outline" : "default"} onClick={advance} disabled={mutation.isPending} data-testid="satisfaction-advance">
            {t(NEXT_KEYS[status])}
          </Button>
        )}
      </div>
    </div>
  );
}
