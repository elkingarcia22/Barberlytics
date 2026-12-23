import { parseISO } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { dayText } from "~/agenda/agendaText";
import { useNow } from "~/agenda/useNow";
import { useMyPay, useSendDispute } from "~/data/payroll";
import { t } from "~/i18n";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { Select } from "~/vaho/selection";

import { usePayAccess } from "./usePayAccess";

const WHOLE = "periodo";
/** Lo que pide el servidor para que quien revisa entienda el reclamo. */
const MIN_MESSAGE = 10;
const MAX_MESSAGE = 500;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** «Esto no cuadra»: le llega a quien hace la nómina, con la cita si es de una. */
export function DisputeSheet() {
  const { desde = "", hasta = "" } = useLocalSearchParams<{ desde?: string; hasta?: string }>();
  const { forbidden, canReport } = usePayAccess();
  const isValid = DAY_KEY.test(desde) && DAY_KEY.test(hasta);
  if (!forbidden && canReport && isValid) return <DisputeForm from={desde} to={hasta} />;
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState icon="lock" title={isValid ? "No tienes acceso" : "Falta el periodo"} description={isValid ? (forbidden ?? "Solo cada barbero avisa sobre su propio pago.") : "Ábrelo desde Mi pago, en el ciclo que no cuadra."} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
    </View>
  );
}

function DisputeForm({ from, to }: { from: string; to: string }) {
  const now = useNow();
  const pay = useMyPay({ from, to });
  const send = useSendDispute();
  const offline = useOfflineBlock("Avisar");
  const [about, setAbout] = React.useState(WHOLE);
  const [message, setMessage] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const lines = [...(pay.data?.members[0]?.lines ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const options = [{ value: WHOLE, label: t("payroll.dispute.wholePeriod") }, ...lines.map((line) => ({ value: line.appointmentId, label: `${line.client}, ${dayText(parseISO(line.date), now)}`, description: line.service }))];
  const isValid = message.trim().length >= MIN_MESSAGE;

  const submit = async () => {
    if (isSaved || !isValid) return;
    try {
      await send.mutateAsync({ from, to, appointmentId: about === WHOLE ? null : about, message: message.trim() });
      toast.success(t("payroll.dispute.sent"));
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("payroll.dispute.title")}
      description="Le llega a quien hace la nómina. La respuesta aparece en tu pago."
      submitLabel={t("payroll.dispute.send")}
      onSubmit={submit}
      dirty={!isSaved && message.trim().length > 0}
      pending={send.isPending && !isSaved}
      disabled={isSaved || !isValid || Boolean(offline)}
    >
      <Field label="¿Sobre qué es?">
        <Select options={options} value={about} onValueChange={setAbout} inSheet />
      </Field>
      <Field label={t("payroll.dispute.message")} description={t("payroll.dispute.messageHint")} required>
        <Textarea value={message} onChangeText={setMessage} maxLength={MAX_MESSAGE} testID="reclamo-mensaje" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
