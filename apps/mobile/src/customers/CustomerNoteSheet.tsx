import * as React from "react";

import type { NoteKind } from "@/features/calendar/types";
import { useAddCustomerNote, useHealthConsent } from "~/data/customers";
import { t } from "~/i18n";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Textarea } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { RadioGroup } from "~/vaho/selection";

import { NOTE_KIND_LABEL } from "./customerText";

const KIND_HINT: Readonly<Record<NoteKind, string>> = {
  note: t("customers.note.kindNoteHint"),
  medication: t("customers.note.kindMedicationHint"),
  allergy: t("customers.note.kindAllergyHint"),
};
const KINDS = (Object.keys(NOTE_KIND_LABEL) as NoteKind[]).map((value) => ({ value, label: NOTE_KIND_LABEL[value], description: KIND_HINT[value] }));
const MIN_LENGTH = 3;

/** Una nota nueva: qué tipo es y el texto. Lo de salud pide el permiso del cliente. */
export function CustomerNoteSheet({ id, name }: { id: string; name: string }) {
  const addNote = useAddCustomerNote();
  const consent = useHealthConsent(id);
  const [kind, setKind] = React.useState<NoteKind>("note");
  const [text, setText] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const isHealth = kind !== "note";
  const save = async () => {
    try {
      await addNote.mutateAsync({ id, input: { kind, text: text.trim() } });
      toast.success("Nota guardada", { description: name });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("customers.note.title")}
      description={t("customers.note.hint", { name })}
      submitLabel={t("customers.note.save")}
      onSubmit={save}
      dirty={!isSaved && text !== ""}
      pending={addNote.isPending && !isSaved}
      disabled={text.trim().length < MIN_LENGTH || (isHealth && consent.data !== true)}
    >
      <Field label="Tipo">
        <RadioGroup options={KINDS} value={kind} onValueChange={(value) => setKind(value as NoteKind)} aria-label="Tipo" />
      </Field>
      {isHealth && consent.data === false ? (
        <Alert tone="warning" title="Falta su permiso">
          Para anotar datos de salud, el cliente tiene que aceptarlo antes. Se registra en su ficha, en la web.
        </Alert>
      ) : null}
      {isHealth && consent.isError ? <Alert tone="negative" title="No pudimos revisar su permiso">Cierra esta hoja y vuelve a abrirla.</Alert> : null}
      <Field label="Nota" required>
        <Textarea value={text} onChangeText={setText} testID="cliente-nota" />
      </Field>
    </FormSheet>
  );
}
