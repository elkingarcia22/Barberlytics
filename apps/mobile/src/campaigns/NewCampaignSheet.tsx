import * as React from "react";
import { View } from "react-native";

import { notBookedOf } from "@/features/marketing/campaignsModel";
import type { CampaignDraft } from "@/features/marketing/campaignTypes";
import { isApiError } from "@/lib/api/errors";
import { useNow } from "~/agenda/useNow";
import { dayAndTime } from "~/customers/customerText";
import { useCampaignDetail, useCampaignPreview, useCreateCampaign } from "~/data/campaigns";
import { useCustomers } from "~/data/customers";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { FormSheet, Stepper } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { confirm } from "~/vaho/overlays";

import { MessageStep, MIN_BODY, MIN_NAME, TOKENS } from "./MessageStep";
import { RecipientsStep } from "./RecipientsStep";
import { DEFAULT_TIME, scheduleOf, SendStep, type Schedule } from "./SendStep";

const STEPS = ["who", "message", "send"] as const;
const LAST = STEPS.length - 1;
/** Lo que el servidor marca en el mensaje devuelve a ese paso; lo demás se dice en el envío. */
const MESSAGE_FIELDS = ["name", "body", "couponCode"] as const;

const PAST_TIME = "Esa hora ya pasó: elige una más tarde.";

const firstErrors = (error: unknown): Readonly<Record<string, string>> => {
  const fields = isApiError(error) ? error.fieldErrors : undefined;
  return Object.fromEntries(Object.entries(fields ?? {}).map(([key, messages]) => [key, messages[0] ?? ""]));
};

/** Una campaña nueva. Con `from`, llegan elegidos los que no reservaron en esa. */
export function NewCampaignSheet({ from }: { from?: string }) {
  const customers = useCustomers();
  const source = useCampaignDetail(from ?? "");
  const isReady = Boolean(customers.data && (!from || source.data));
  if (isReady) return <CampaignForm initialSelected={source.data ? notBookedOf(source.data) : []} />;
  const error = customers.error ?? source.error;
  return (
    <View className="flex-1 bg-background p-page">
      {error ? <LoadFailure error={error} onRetry={() => void Promise.all([customers.refetch(), ...(from ? [source.refetch()] : [])])} /> : <InfoCardSkeleton rows={5} />}
    </View>
  );
}

/** En tres pasos: a quiénes, qué se les dice y cuándo sale, con la cuenta de a cuántos les llega antes de mandar. */
function CampaignForm({ initialSelected }: { initialSelected: readonly string[] }) {
  const rows = useCustomers().data?.items ?? [];
  const create = useCreateCampaign();
  const now = useNow();
  const offline = useOfflineBlock("Mandar la campaña");
  const [step, setStep] = React.useState(0);
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set(initialSelected));
  const [message, setMessage] = React.useState(() => ({ name: t("campaigns.build.peopleName"), body: t("campaigns.defaultBody", TOKENS), couponCode: null as string | null }));
  const [schedule, setSchedule] = React.useState<Schedule>({ when: "now", day: null, time: DEFAULT_TIME });
  const [includeFollowUp, setIncludeFollowUp] = React.useState(false);
  const [errors, setErrors] = React.useState<Readonly<Record<string, string>>>({});
  const [isTouched, setTouched] = React.useState(false);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const clientIds = rows.filter((row) => selected.has(row.id)).map((row) => row.id);
  const draft: CampaignDraft = { clientIds, body: message.body.trim(), couponCode: message.couponCode, includeFollowUp };
  const preview = useCampaignPreview(draft, step === LAST && clientIds.length > 0 && !isSaved);
  const previewErrors = firstErrors(preview.error);
  const eligible = preview.data?.eligible ?? 0;
  const isChecking = preview.isFetching;
  const sendAt = schedule.when === "later" ? scheduleOf(schedule) : null;
  const isMessageReady = message.name.trim().length >= MIN_NAME && message.body.trim().length >= MIN_BODY;
  const isPast = sendAt !== null && sendAt <= now;

  const touch = <A extends unknown[]>(run: (...args: A) => void) => (...args: A) => {
    setTouched(true);
    setErrors({});
    run(...args);
  };

  // `now` va al minuto; con una hora pasada el servidor la mandaría ya mismo, así que al enviar se mira el reloj.
  const stopIfPast = (): boolean => {
    if (!sendAt || sendAt.getTime() > Date.now()) return false;
    setErrors({ scheduleAt: PAST_TIME });
    return true;
  };

  const send = async () => {
    if (stopIfPast()) return;
    const starts = sendAt ? dayAndTime(sendAt.toISOString()) : preview.data?.firstSendAt ? dayAndTime(preview.data.firstSendAt) : null;
    const accepted = await confirm({
      title: eligible === 1 ? "¿Mandar la campaña a 1 cliente?" : `¿Mandar la campaña a ${eligible} clientes?`,
      message: starts ? `Empieza a salir por WhatsApp el ${starts}. Hasta entonces puedes cancelarla.` : "Sale por WhatsApp en la próxima franja permitida. Lo que ya salió no se puede retirar.",
      confirmLabel: t("campaigns.send", { count: eligible }),
      cancelLabel: "Seguir revisando",
    });
    if (!accepted || stopIfPast()) return;
    const input = { ...draft, name: message.name.trim(), scheduleAt: sendAt?.toISOString() ?? null };
    try {
      const campaign = await create.mutateAsync(input);
      toast.success(t("campaigns.sent", { count: campaign.recipients }), { description: campaign.name });
      setSaved(true);
    } catch (error) {
      const fields = firstErrors(error);
      setErrors(fields);
      if (Object.keys(fields).length === 0) toastError(error);
      if (MESSAGE_FIELDS.some((field) => fields[field])) setStep(1);
      throw error;
    }
  };
  const submit = async () => {
    if (isSaved) return;
    if (step === LAST) await send();
    else setStep(step + 1);
  };

  const byStep = [
    { label: clientIds.length === 0 ? t("campaigns.who.pickSomeone") : t("campaigns.who.next", { count: clientIds.length }), disabled: clientIds.length === 0 },
    { label: t("campaigns.step.toSend"), disabled: !isMessageReady },
    {
      label: isChecking ? t("campaigns.sendChecking") : preview.data && eligible === 0 ? t("campaigns.sendNobodyEligible") : t("campaigns.send", { count: eligible }),
      disabled: isChecking || eligible === 0 || Boolean(offline) || (schedule.when === "later" && (sendAt === null || isPast)),
    },
  ][step];

  return (
    <FormSheet
      title={t("campaigns.new")}
      submitLabel={byStep?.label ?? ""}
      onSubmit={submit}
      onBack={step > 0 ? () => setStep(step - 1) : undefined}
      dirty={!isSaved && isTouched}
      pending={create.isPending && !isSaved}
      disabled={isSaved || byStep?.disabled}
      submitOnReturn={false}
      header={<Stepper current={step} steps={STEPS.map((id) => ({ id, label: t(`campaigns.step.${id}`) }))} />}
    >
      {step === 0 ? <RecipientsStep selected={selected} onSelected={touch(setSelected)} /> : null}
      {step === 1 ? <MessageStep value={message} onChange={touch(setMessage)} errors={{ ...previewErrors, ...errors }} isReady={isMessageReady} /> : null}
      {step === LAST ? (
        <>
          {offline ? <Alert tone="warning" title={offline} /> : null}
          <SendStep
            schedule={schedule}
            onSchedule={touch(setSchedule)}
            includeFollowUp={includeFollowUp}
            onIncludeFollowUp={touch(setIncludeFollowUp)}
            scheduleError={isPast ? PAST_TIME : errors.scheduleAt}
            audienceError={errors.audience ?? previewErrors.audience}
            preview={preview.data}
            previewError={preview.error}
            onRetry={() => void preview.refetch()}
          />
        </>
      ) : null}
    </FormSheet>
  );
}
