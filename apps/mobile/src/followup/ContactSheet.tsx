import * as React from "react";
import { View } from "react-native";

import type { AppMessageKey } from "@/app/i18n/types";
import { CALL_OUTCOMES } from "@/features/customers2/followUpModel";
import { REPLIES, withSuggestion } from "@/features/customers2/followUpResultsModel";
import type { CallOutcome } from "@/features/customers2/followUpTypes";
import { newAppointment } from "~/agenda/agendaRoutes";
import { useFollowUpResults, useFollowUps, useLogContact } from "~/data/followUps";
import { t } from "~/i18n";
import { Chip } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { RadioGroup } from "~/vaho/selection";

import { outcomeText, type ContactChannel } from "./followUpText";

const MAX_NOTE = 280;
const SUGGESTIONS = ["a", "b", "c"] as const;
/** Dijo que viene o pidió otra hora: lo que falta es la cita. */
const NEEDS_APPOINTMENT: ReadonlySet<CallOutcome> = new Set(["booked", "later"]);

/** Cómo fue la llamada o qué contestó al mensaje, con lo que dijo en sus palabras. */
export function ContactSheet({ id, channel }: { id: string; channel: ContactChannel }) {
  const queue = useFollowUps().data?.items;
  const cases = useFollowUpResults().data?.cases;
  const name = (queue?.find((item) => item.clientId === id) ?? cases?.find((item) => item.clientId === id))?.name;
  const save = useLogContact();
  const offline = useOfflineBlock("Anotar");
  const [outcome, setOutcome] = React.useState<CallOutcome | null>(null);
  const [note, setNote] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const isCall = channel === "call";
  const options = (isCall ? CALL_OUTCOMES : REPLIES).map((value) => ({ value, label: outcomeText(value, channel), description: t(`book.reply.hint.${value}` as AppMessageKey) }));

  const submit = async () => {
    if (!outcome || isSaved) return;
    const contact = { clientId: id, outcome, channel, note: note.trim() || undefined };
    const done = t(isCall ? "book.fu.call.done" : "book.fu.reply.done");
    const details = {
      description: [name, outcomeText(outcome, channel)].filter(Boolean).join(" · "),
      action: NEEDS_APPOINTMENT.has(outcome) ? { label: "Agendar", onClick: () => newAppointment({ clientId: id }) } : undefined,
    };
    try {
      await save.mutateAsync(contact);
      toast.success(done, details);
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t(isCall ? "book.fu.action.call" : "book.res.action.reply")}
      description={name ? (isCall ? `Cómo fue la llamada con ${name}.` : t("book.reply.forOne", { name })) : undefined}
      submitLabel={t("book.reply.submit")}
      onSubmit={submit}
      dirty={!isSaved && (outcome !== null || note !== "")}
      pending={save.isPending && !isSaved}
      disabled={isSaved || outcome === null || Boolean(offline)}
      submitOnReturn={false}
    >
      <Field label={isCall ? "Cómo fue" : t("book.reply.outcomes")}>
        <RadioGroup options={options} value={outcome ?? ""} onValueChange={(value) => setOutcome(value as CallOutcome)} aria-label={isCall ? "Cómo fue" : t("book.reply.outcomes")} />
      </Field>
      <Field label={t("book.reply.note")}>
        <Textarea value={note} onChangeText={setNote} maxLength={MAX_NOTE} placeholder={t("book.reply.notePlaceholder")} testID="seguimiento-nota" />
      </Field>
      {outcome ? (
        <View className="flex-row flex-wrap gap-2" accessibilityLabel={t("book.reply.suggestions")}>
          {SUGGESTIONS.map((suggestion) => {
            const text = t(`book.reply.s.${outcome}.${suggestion}` as AppMessageKey);
            return (
              <Chip key={suggestion} selected={note.toLowerCase().includes(text.toLowerCase())} onPress={() => setNote((current) => withSuggestion(current, text).slice(0, MAX_NOTE))}>
                {text}
              </Chip>
            );
          })}
        </View>
      ) : null}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
