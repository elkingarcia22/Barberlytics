import { startOfDay } from "date-fns";
import { View } from "react-native";

import type { CampaignPreview } from "@/features/marketing/campaignTypes";
import { DataLine } from "~/customers/DataLine";
import { dayAndTime } from "~/customers/customerText";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { BarList } from "~/vaho/charts";
import { DatePicker, TimePicker } from "~/vaho/date";
import { Alert } from "~/vaho/feedback";
import { Field } from "~/vaho/forms";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { SegmentedControl, Switch } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { costText, excludedLines } from "./campaignText";

/** Entre qué horas se puede programar; el servidor la corre al horario legal de la sucursal. */
const SEND_HOURS = { min: "07:00", max: "21:00" } as const;
export const DEFAULT_TIME = "10:00";

export interface Schedule {
  when: "now" | "later";
  day: Date | null;
  time: string;
}

/** El día y la hora elegidos como un instante, en la hora del teléfono. */
export function scheduleOf({ day, time }: Schedule): Date | null {
  if (!day) return null;
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
}

interface SendStepProps {
  schedule: Schedule;
  onSchedule: (next: Schedule) => void;
  includeFollowUp: boolean;
  onIncludeFollowUp: (next: boolean) => void;
  scheduleError?: string;
  audienceError?: string;
  preview?: CampaignPreview;
  previewError: unknown;
  onRetry: () => void;
}

/** Cuándo sale y, antes de mandarla, a cuántos les llega, cómo la leen y lo que cuesta. */
export function SendStep({ schedule, onSchedule, includeFollowUp, onIncludeFollowUp, scheduleError, audienceError, preview, previewError, onRetry }: SendStepProps) {
  return (
    <>
      <Field label={t("campaigns.when")}>
        <SegmentedControl
          value={schedule.when}
          onValueChange={(when) => onSchedule({ ...schedule, when: when as Schedule["when"] })}
          options={[
            { value: "now", label: t("campaigns.whenNow") },
            { value: "later", label: t("campaigns.whenLater") },
          ]}
        />
      </Field>
      {schedule.when === "later" ? (
        <>
          <DatePicker label={t("campaigns.scheduleDay")} error={scheduleError} description={t("campaigns.scheduleHint")} value={schedule.day} onValueChange={(day) => onSchedule({ ...schedule, day: day ?? null })} minDate={startOfDay(new Date())} required />
          <TimePicker label={t("campaigns.scheduleTime")} value={schedule.time} onValueChange={(time) => onSchedule({ ...schedule, time })} min={SEND_HOURS.min} max={SEND_HOURS.max} required />
        </>
      ) : null}
      <Switch checked={includeFollowUp} onCheckedChange={onIncludeFollowUp} label={t("campaigns.includeFollowUp")} description={t("campaigns.includeFollowUpHint")} />
      {audienceError ? <Alert tone="negative" title={audienceError} /> : null}
      {preview ? <PreviewCard data={preview} /> : previewError ? audienceError ? null : <LoadFailure error={previewError} onRetry={onRetry} /> : <InfoCardSkeleton rows={4} />}
    </>
  );
}

function PreviewCard({ data }: { data: CampaignPreview }) {
  const excluded = excludedLines(data.excluded);
  return (
    <InfoCard title="Lo que va a pasar" description={data.firstSendAt ? t("campaigns.firstSend", { when: dayAndTime(data.firstSendAt).replace(/\.$/, "") }) : undefined} testID="campana-vista-previa">
      <View>
        <DataLine label={t("campaigns.eligible")} value={`${data.eligible} de ${data.audience} elegidos`} />
        <DataLine label={t("campaigns.cost")} value={costText(data.cost.amount, data.cost.currency)} detail={t("campaigns.costNote")} />
      </View>
      {excluded.length > 0 ? (
        <View className="gap-2">
          <Text variant="muted">A quiénes no les llega</Text>
          <BarList tone="neutral" items={excluded.map(({ id, label, count }) => ({ id, label, value: count }))} />
        </View>
      ) : null}
      {data.sample ? (
        <View className="gap-1">
          <Text variant="muted">{t("campaigns.sampleFor", { name: data.sample.name })}</Text>
          <Text>{data.sample.text}</Text>
        </View>
      ) : null}
    </InfoCard>
  );
}
