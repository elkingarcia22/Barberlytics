import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Chip } from "@/components/ai-interaction";
import { Field } from "@/components/forms";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { describeError } from "@/lib/api";
import { useReportConduct } from "@/features/calendar/queries";
import { CONDUCT_REASON_KEYS, conductReasonSchema, type ConductReason } from "@/features/calendar/types";

/**
 * Reportar la actitud desde la ficha, sin cita: los mismos motivos y reglas que al cerrar una cita en el calendario
 * (al menos uno; con «Otro», contar qué pasó) y un solo «Guardar». Queda en su historial y avisa en sus próximas citas.
 */
export function ConductReportDrawer({ open, onOpenChange, clientId, firstName }: { open: boolean; onOpenChange: (open: boolean) => void; clientId: string; firstName: string }) {
  const t = useAppT();
  const report = useReportConduct();
  const [reasons, setReasons] = React.useState<readonly ConductReason[]>([]);
  const [text, setText] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const needsText = reasons.includes("other");
  const reasonsError = tried && reasons.length === 0 ? t("calendar.conduct.pickOne") : undefined;
  const textError = tried && needsText && text.trim().length < 3 ? t("calendar.conduct.textRequired") : undefined;
  const toggle = (reason: ConductReason) => setReasons((current) => (current.includes(reason) ? current.filter((item) => item !== reason) : [...current, reason]));
  const close = () => {
    onOpenChange(false);
    setReasons([]);
    setText("");
    setTried(false);
  };
  const submit = () => {
    setTried(true);
    if (reasons.length === 0 || (needsText && text.trim().length < 3)) return;
    report.mutate(
      { clientId, input: { reasons: [...reasons], text: text.trim(), appointmentId: null } },
      {
        onSuccess: () => {
          toast.success(t("calendar.conduct.saved", { name: firstName }));
          close();
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );
  };

  return (
    <DrawerShell
      open={open}
      onOpenChange={(next) => !next && close()}
      size="md"
      title={t("calendar.conduct.report")}
      description={t("calendar.conduct.lead")}
      actions={
        <>
          <Button variant="outline" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button disabled={report.isPending} onClick={submit} data-testid="profile-conduct-save">
            {t("calendar.conduct.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5" data-testid="profile-conduct-report">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("calendar.conduct.reasons")}</legend>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("calendar.conduct.reasons")}>
            {conductReasonSchema.options.map((reason) => {
              const selected = reasons.includes(reason);
              return <Chip key={reason} label={t(CONDUCT_REASON_KEYS[reason])} selected={selected} tone={selected ? "negative" : "default"} onClick={() => toggle(reason)} />;
            })}
          </div>
          {reasonsError && (
            <Text size="xs" tone="negative" role="alert">
              {reasonsError}
            </Text>
          )}
        </fieldset>
        <Field label={needsText ? t("calendar.conduct.text") : t("calendar.conduct.textOptional")} required={needsText} error={textError}>
          <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={3} placeholder={t("calendar.conduct.textPlaceholder")} />
        </Field>
      </div>
    </DrawerShell>
  );
}
