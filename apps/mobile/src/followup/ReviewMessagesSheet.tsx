import * as React from "react";
import { View } from "react-native";

import { MAX_MESSAGE_LENGTH } from "@/features/customers/engine/index";
import type { FollowUpsResponse, QueueItem } from "@/features/customers2/followUpTypes";
import { dayAndTime } from "~/customers/customerText";
import { useFollowUps, useGiftNames, useSendFollowUps, type GiftNames } from "~/data/followUps";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { Card } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { confirm } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Checkbox } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { needsGiftNames, previewOf, reasonText } from "./followUpText";
import { useFollowUpAccess } from "./useFollowUpAccess";

const NO_GIFTS: GiftNames = new Map();
const isWaiting = (item: QueueItem) => item.task === "write" && !item.pausedUntil;

/** Leer los mensajes y mandarlos: todos los que esperan o, con `clientId`, el de ese cliente. */
export function ReviewMessagesSheet({ clientId }: { clientId?: string }) {
  const { data, error, refetch } = useFollowUps();
  // Al mandar, la cola se vacía: lo que se estaba leyendo se queda hasta que la hoja se cierra.
  const [items, setItems] = React.useState<readonly QueueItem[] | null>(null);
  const waiting = data?.items.filter((item) => isWaiting(item) && (clientId === undefined || item.clientId === clientId));
  if (items === null && waiting && waiting.length > 0) setItems(waiting);
  const wantsGifts = Boolean(data && items && needsGiftNames(data, items));
  const gifts = useGiftNames(wantsGifts);

  if (data && items && (!wantsGifts || gifts.data)) return <ReviewForm data={data} items={items} gifts={gifts.data ?? NO_GIFTS} />;
  const failed = data ? gifts.error : error;
  return (
    <View className="flex-1 bg-background p-page">
      {failed ? (
        <LoadFailure error={failed} onRetry={() => void (data ? gifts.refetch() : refetch())} />
      ) : data && !items ? (
        <EmptyState icon="success" title="No hay mensajes por aprobar" description="Puede que alguien ya los haya mandado." action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
      ) : (
        <InfoCardSkeleton rows={4} />
      )}
    </View>
  );
}

/** Cuántos salieron y, si alguno quedó fuera, por qué. */
function announceSent(sent: number, left: number): void {
  const leftText = left === 0 ? null : left === 1 ? "1 quedó fuera: ya tenía cita, estaba en pausa o hay que llamarlo." : `${left} quedaron fuera: ya tenían cita, estaban en pausa o hay que llamarlos.`;
  if (sent === 0) toast("No salió ningún mensaje", { description: leftText ?? undefined });
  else toast.success(t("book.fu.review.done"), { description: [t("book.fu.review.doneHint", { sent }), leftText].filter(Boolean).join(" ") });
}

function ReviewForm({ data, items, gifts }: { data: FollowUpsResponse; items: readonly QueueItem[]; gifts: GiftNames }) {
  const { formatMoney } = useFollowUpAccess();
  const send = useSendFollowUps();
  const offline = useOfflineBlock("Mandar mensajes");
  const [bodies, setBodies] = React.useState<Readonly<Record<string, string>>>(() => Object.fromEntries(items.map((item) => [item.clientId, previewOf(data, item, gifts, formatMoney)])));
  const [skipped, setSkipped] = React.useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = React.useState<string | null>(null);
  const [isEdited, setEdited] = React.useState(false);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const chosen = items.filter((item) => !skipped.has(item.clientId));
  const hasEmpty = chosen.some((item) => !bodies[item.clientId]?.trim());
  const count = chosen.length;
  const starts = data.window.allowed ? null : dayAndTime(data.window.nextAt);
  const label = count === 1 ? "Enviar 1 mensaje" : t("book.fu.review.send", { messages: count });

  const toggle = (id: string) =>
    setSkipped((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const submit = async () => {
    if (isSaved || count === 0 || hasEmpty) return;
    const accepted = await confirm({
      title: count === 1 ? `¿Enviar el mensaje a ${chosen[0]?.name}?` : `¿Enviar ${count} mensajes?`,
      message: starts ? `Salen por WhatsApp a partir del ${starts}. Después no se pueden retirar.` : "Salen por WhatsApp en cuanto confirmes. Después no se pueden retirar.",
      confirmLabel: label,
      cancelLabel: "Seguir leyendo",
    });
    if (!accepted) return;
    const messages = chosen.map(({ clientId }) => ({ clientId, body: (bodies[clientId] ?? "").trim() }));
    try {
      const result = await send.mutateAsync(messages);
      announceSent(result.sent, result.skipped.length);
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t(items.length === 1 ? "book.case.write" : "book.fu.review.title")}
      description={t("book.fu.review.description")}
      submitLabel={count === 0 ? "Elige al menos un mensaje" : label}
      onSubmit={submit}
      dirty={!isSaved && isEdited}
      pending={send.isPending && !isSaved}
      disabled={isSaved || count === 0 || hasEmpty || Boolean(offline)}
      submitOnReturn={false}
      header={
        <>
          {offline ? <Alert tone="warning" title={offline} /> : null}
          {starts ? <Alert tone="info" title={t("book.fu.review.window", { date: starts })} /> : null}
        </>
      }
    >
      {items.map((item) => (
        <MessageCard
          key={item.clientId}
          item={item}
          body={bodies[item.clientId] ?? ""}
          onBody={(text) => {
            setEdited(true);
            setBodies((current) => ({ ...current, [item.clientId]: text }));
          }}
          included={!skipped.has(item.clientId)}
          onToggle={items.length > 1 ? () => toggle(item.clientId) : undefined}
          isEditing={editing === item.clientId}
          onEdit={() => setEditing((current) => (current === item.clientId ? null : item.clientId))}
        />
      ))}
    </FormSheet>
  );
}

interface MessageCardProps {
  item: QueueItem;
  body: string;
  onBody: (text: string) => void;
  included: boolean;
  /** Sin ella (un solo mensaje) no hay casilla. */
  onToggle?: () => void;
  isEditing: boolean;
  onEdit: () => void;
}

function MessageCard({ item, body, onBody, included, onToggle, isEditing, onEdit }: MessageCardProps) {
  const reason = reasonText(item.reason) ?? undefined;
  return (
    <Card className="gap-3 p-card" testID={`mensaje-${item.clientId}`}>
      {onToggle ? (
        <Checkbox checked={included} onCheckedChange={onToggle} label={item.name} description={reason} />
      ) : (
        <View>
          <Text weight="semibold">{item.name}</Text>
          {reason ? <Text variant="muted">{reason}</Text> : null}
        </View>
      )}
      {included && isEditing ? (
        <Field label={`Mensaje para ${item.name}`} error={body.trim() ? undefined : "Escribe el mensaje o quítalo de la lista."}>
          <Textarea value={body} onChangeText={onBody} maxLength={MAX_MESSAGE_LENGTH} minRows={4} />
        </Field>
      ) : included ? (
        <Text>{body}</Text>
      ) : (
        <Text variant="muted">No se le envía. Sigue en Por hacer.</Text>
      )}
      {included ? (
        <Button size="sm" variant="ghost" className="self-start" accessibilityLabel={isEditing ? `Terminar el mensaje de ${item.name}` : `Cambiar el mensaje de ${item.name}`} onPress={onEdit}>
          {isEditing ? "Terminar" : "Cambiar el texto"}
        </Button>
      ) : null}
    </Card>
  );
}
