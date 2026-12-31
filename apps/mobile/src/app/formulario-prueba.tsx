import * as React from "react";

import { toast } from "~/vaho/feedback";
import { Field, FormSheet, Input, Stepper, Textarea } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation/goBack";

const STEPS = [
  { id: "motivo", label: "Motivo" },
  { id: "monto", label: "Monto" },
];

/** La prueba de FormSheet: un reembolso en dos pasos, con cambios que piden confirmar al cerrar. */
export default function FormSheetTestScreen() {
  const [step, setStep] = React.useState(0);
  const [reason, setReason] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [pending, setPending] = React.useState(false);

  const submit = async () => {
    if (step === 0) {
      setStep(1);
      return;
    }
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setPending(false);
    toast.success("Reembolso registrado");
    goBack();
  };

  return (
    <FormSheet
      title="Reembolso"
      submitLabel={step === 0 ? "Continuar" : "Reembolsar"}
      onSubmit={submit}
      onBack={step > 0 ? () => setStep(0) : undefined}
      dirty={Boolean(reason || amount) && !pending}
      pending={pending}
      disabled={step === 0 ? !reason.trim() : !amount.trim()}
      header={<Stepper steps={STEPS} current={step} />}
    >
      {step === 0 ? (
        <Field label="Por qué se devuelve">
          <Textarea value={reason} onChangeText={setReason} placeholder="El corte no quedó como lo pidió." />
        </Field>
      ) : (
        <Field label="Monto" description="Hasta $45.000, lo que pagó.">
          <Input value={amount} onChangeText={setAmount} inputMode="numeric" placeholder="45000" />
        </Field>
      )}
    </FormSheet>
  );
}
