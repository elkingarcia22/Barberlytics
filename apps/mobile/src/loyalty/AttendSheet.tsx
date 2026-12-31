import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { customerPermissions } from "@/features/customers/customerPermissions";
import { writeCustomer } from "~/customers/contactCustomer";
import { useMarkRecovery, useSatisfaction } from "~/data/loyalty";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useSession } from "~/session/SessionProvider";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { draftFor } from "./loyaltyText";
import { useLoyaltyAccess } from "./useLoyaltyAccess";

const MAX_NOTE = 500;

/** Una respuesta mala: escribirle con la disculpa ya redactada y contar qué se hizo. */
export function AttendSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { forbidden, canAttend } = useLoyaltyAccess();
  const { data, error, refetch } = useSatisfaction();
  const item = data?.items.find((response) => response.id === id);
  // Al guardar cambia de paso: la hoja se queda con el que abrió hasta cerrarse.
  const [opened, setOpened] = React.useState<SatisfactionResponse | null>(null);
  if (!opened && item?.recovery && item.recovery.status !== "resolved") setOpened(item);

  if (!forbidden && canAttend && opened) return <AttendForm item={opened} />;
  const back = <Button variant="outline" onPress={goBack}>Volver</Button>;
  return (
    <View className="flex-1 justify-center bg-background p-page">
      {forbidden || !canAttend ? (
        <EmptyState icon="lock" title="No tienes acceso" description={forbidden ?? "Estás mirando como otra persona: aquí no se cambia nada."} action={back} />
      ) : data ? (
        <EmptyState icon="success" title={t("book.sat.empty.attentionTitle")} description="Puede que alguien ya la haya resuelto." action={back} />
      ) : error ? (
        <LoadFailure error={error} onRetry={() => void refetch()} />
      ) : (
        <InfoCardSkeleton rows={4} />
      )}
    </View>
  );
}

function AttendForm({ item }: { item: SatisfactionResponse }) {
  const { access } = useSession();
  const { me } = useLoyaltyAccess();
  const { showContact } = customerPermissions(access);
  const mark = useMarkRecovery();
  const offline = useOfflineBlock("Guardar");
  const isOpen = item.recovery?.status === "open";
  const [message, setMessage] = React.useState(() => draftFor(item, me));
  const [note, setNote] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const submit = async () => {
    if (isSaved) return;
    const status = isOpen ? "contacted" : "resolved";
    const done = t(isOpen ? "book.sat.recovery.savedContacted" : "book.sat.recovery.savedResolved");
    try {
      await mark.mutateAsync({ id: item.id, status, note: note.trim() });
      toast.success(done);
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };
  const copy = async () => {
    try {
      await Clipboard.setStringAsync(message);
      toast.success(t("book.sat.draft.copied"));
    } catch {
      toast.error(t("book.sat.draft.copyFailed"));
    }
  };

  return (
    <FormSheet
      title={item.clientName}
      description={item.comment ? `«${item.comment}»` : t("book.sat.detail.ratingAria", { rating: item.rating })}
      submitLabel={t(isOpen ? "book.sat.recovery.markContacted" : "book.sat.recovery.markResolved")}
      onSubmit={submit}
      dirty={!isSaved && note.trim().length > 0}
      pending={mark.isPending && !isSaved}
      disabled={isSaved || Boolean(offline)}
      submitOnReturn={false}
    >
      {isOpen ? (
        <View className="gap-3">
          <Field label={t("book.sat.draft.label")} description={t("book.sat.recovery.hint")}>
            <Textarea value={message} onChangeText={setMessage} minRows={5} testID="queja-mensaje" />
          </Field>
          {showContact && item.phone ? (
            <Button variant="outline" onPress={() => writeCustomer(item.phone, message)}>
              {t("book.sat.draft.whatsapp")}
            </Button>
          ) : (
            <Text variant="muted">Tu rol no ve su celular: copia el mensaje y pásaselo a quien le escriba.</Text>
          )}
          <Button variant="ghost" onPress={() => void copy()}>
            {t("book.sat.draft.copy")}
          </Button>
        </View>
      ) : null}
      <Field label={t("book.sat.recovery.note")}>
        <Textarea value={note} onChangeText={setNote} maxLength={MAX_NOTE} placeholder={t(isOpen ? "book.sat.recovery.notePlaceholderContact" : "book.sat.recovery.notePlaceholderResolve")} testID="queja-nota" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
