import * as React from "react";

import { useAbsences, useDecideAbsence } from "~/data/agendaViews";
import { t } from "~/i18n";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";

import { agendaNotice } from "./agendaNotice";

const MIN_REASON = 3;

/** Rechazar una ausencia pide el porqué: es lo que lee quien la pidió. */
export function RejectAbsenceSheet({ id }: { id: string }) {
  const { data } = useAbsences();
  const decide = useDecideAbsence();
  const offline = useOfflineBlock("Rechazar una ausencia");
  const absence = data?.find((item) => item.id === id);
  const [reason, setReason] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const reject = async () => {
    const description = absence?.memberName;
    try {
      await decide.mutateAsync({ id, decision: "reject", reason: reason.trim() });
      agendaNotice(t("calendar.timeOff.rejected"), { description });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title="Rechazar la ausencia"
      description={absence?.memberName}
      submitLabel={t("calendar.timeOff.reject")}
      tone="danger"
      onSubmit={reject}
      dirty={!isSaved && Boolean(reason)}
      pending={decide.isPending && !isSaved}
      disabled={reason.trim().length < MIN_REASON || Boolean(offline)}
    >
      <Field label={t("calendar.timeOff.rejectReason")} description="Lo lee quien la pidió.">
        <Input value={reason} onChangeText={setReason} autoFocus testID="ausencia-motivo" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
