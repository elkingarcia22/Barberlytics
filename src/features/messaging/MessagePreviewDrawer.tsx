import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { FormDrawer } from "@/components/blocks";
import { Field } from "@/components/forms";
import { SegmentedControl } from "@/components/selection";
import { Text } from "@/components/typography";
import { useActiveBranchId } from "@/features/branches";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { branchSchema } from "@/features/settings/settingsTypes";
import { toastError } from "@/lib/query";
import { clientMessage, type MessageLanguage } from "./clientMessages";
import { useSendTest, useSmsBalance, type TestChannel } from "./messagingApi";

export interface PreviewedEvent {
  event: string;
  label: string;
}

const TEST_WAIT_S = 30;
const LANGUAGES = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
] as const;
const SAMPLE_WHEN: Readonly<Record<MessageLanguage, string>> = { es: "el viernes a las 3:00 p. m.", en: "Friday at 3:00 PM" };
const SAMPLE_SERVICE: Readonly<Record<MessageLanguage, string>> = { es: "corte", en: "haircut" };

/** Lo que recibe el cliente en ese aviso, en los dos idiomas y por cada canal, y una prueba para quien lo mira. */
export function MessagePreviewDrawer({ event, onClose }: { event: PreviewedEvent | null; onClose: () => void }) {
  const t = useAppT();
  const branchId = useActiveBranchId();
  const branch = useSettingsList("branches", branchSchema).data?.items.find((item) => item.id === branchId);
  const [picked, setPicked] = React.useState<MessageLanguage | null>(null);
  const [channel, setChannel] = React.useState<TestChannel>("sms");
  const [wait, setWait] = React.useState(0);
  const balance = useSmsBalance(event !== null).data;
  const test = useSendTest();
  const language = picked ?? (branch?.language === "en" ? "en" : "es");
  const noSms = channel === "sms" && balance !== undefined && !balance.unlimited && balance.available === 0;
  const message = event && clientMessage(event.event, channel, language, { client: "Andrés", service: SAMPLE_SERVICE[language], barber: "Mateo", when: SAMPLE_WHEN[language], branch: branch?.name ?? "" });

  React.useEffect(() => {
    if (wait === 0) return;
    const timer = window.setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const send = () => {
    if (!event) return;
    test.mutate(
      { event: event.event, channel, language },
      {
        onSuccess: ({ to }) => {
          setWait(TEST_WAIT_S);
          toast.success(t("messaging.preview.sent", { to }), { description: t("messaging.preview.simulated") });
        },
        onError: (error) => toastError(error),
      }
    );
  };
  return (
    <FormDrawer
      open={event !== null}
      onClose={onClose}
      title={event?.label ?? ""}
      description={t("messaging.preview.hint")}
      submitLabel={wait > 0 ? t("messaging.preview.wait", { seconds: wait }) : t("messaging.preview.test")}
      disabled={wait > 0 || noSms}
      pending={test.isPending}
      onSubmit={send}
      testId="message-preview"
      submitTestId="message-test"
    >
      <div className="space-y-5">
        <Field label={t("messaging.preview.language")}>
          <SegmentedControl fullWidth options={[...LANGUAGES]} value={language} onChange={(value) => setPicked(value === "en" ? "en" : "es")} />
        </Field>
        <Field label={t("messaging.preview.channel")}>
          <SegmentedControl
            fullWidth
            options={[
              { value: "sms", label: t("cfg.notify.channel.sms") },
              { value: "email", label: t("cfg.notify.channel.email") },
            ]}
            value={channel}
            onChange={(value) => setChannel(value === "email" ? "email" : "sms")}
          />
        </Field>
        {message && (
          <div className="space-y-2 rounded-xl bg-surface-subtle p-4" lang={language} data-testid="message-body">
            {channel === "email" && (
              <p className="text-sm font-semibold text-text-primary">
                <span className="sr-only">{t("messaging.preview.subject")}: </span>
                {message.subject}
              </p>
            )}
            <p className="whitespace-pre-line text-sm text-text-primary">{message.body}</p>
          </div>
        )}
        {noSms && <Text variant="caption">{t("messaging.preview.noSms")}</Text>}
      </div>
    </FormDrawer>
  );
}
