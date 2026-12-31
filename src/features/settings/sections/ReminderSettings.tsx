import { useAppT } from "@/app/i18n";
import { NumberField } from "@/components/forms";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons/ThemaIcon";
import { ChannelSwitch } from "./ChannelSwitch";
import { SettingsCard } from "../SettingsFormParts";
import { MAX_REMINDERS, type NotificationSettings } from "../settingsTypes";

const DEFAULT_NEW_REMINDER = 1;
const NO_EXTRAS: ExtraChannels = { email: false, sms: false };
const EXTRAS = ["sms", "email"] as const;

type ExtraChannels = NonNullable<NotificationSettings["reminderChannels"]>[number];

interface ReminderSettingsProps {
  hours: readonly number[];
  channels: readonly ExtraChannels[];
  isWhatsAppOn: boolean;
  onChange: (hours: number[], channels: ExtraChannels[]) => void;
}

/** Cuándo sale cada recordatorio al cliente y por dónde más, aparte de WhatsApp: hasta cinco. */
export function ReminderSettings({ hours, channels, isWhatsAppOn, onChange }: ReminderSettingsProps) {
  const t = useAppT();
  const rows = hours.map((value, index) => ({ value, extras: channels[index] ?? NO_EXTRAS }));
  const save = (next: typeof rows) => onChange(next.map((row) => row.value), next.map((row) => row.extras));
  const update = (index: number, change: Partial<(typeof rows)[number]>) => save(rows.map((row, position) => (position === index ? { ...row, ...change } : row)));
  return (
    <SettingsCard title={t("cfg.notify.reminders.title")} description={t("cfg.notify.reminders.hint")}>
      <div className="space-y-3" data-testid="reminder-hours">
        {!isWhatsAppOn && <Text variant="muted">{t("cfg.notify.reminders.off")}</Text>}
        <ul className="divide-y divide-border/60">
          {rows.map(({ value, extras }, index) => (
            <li key={index} className="flex flex-wrap items-end justify-between gap-3 py-3 first:pt-0">
              <div className="flex items-end gap-2">
                <label className="space-y-1">
                  <span className="block text-ui text-text-secondary">{t("cfg.notify.reminders.item", { n: index + 1 })}</span>
                  <span className="block w-32 max-lg:w-44">
                    <NumberField size="sm" value={value} min={1} max={168} suffix="h" aria-label={t("cfg.notify.reminders.hours")} onValueChange={(next) => update(index, { value: next ?? value })} data-testid={`reminder-hours-${index}`} />
                  </span>
                </label>
                {rows.length > 1 && (
                  <Button type="button" size="icon-sm" variant="ghost" onClick={() => save(rows.filter((_, position) => position !== index))} aria-label={t("cfg.notify.reminders.remove", { n: index + 1 })}>
                    <ThemaIcon className="text-current" name="close" size="sm" decorative />
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-4 max-lg:min-h-11 max-lg:gap-6">
                {EXTRAS.map((channel) => {
                  const label = t(channel === "sms" ? "cfg.notify.channel.sms" : "cfg.notify.channel.email");
                  return <ChannelSwitch key={channel} label={label} ariaLabel={t("cfg.notify.reminders.alsoBy", { n: index + 1, channel: label })} checked={extras[channel]} onCheckedChange={(checked) => update(index, { extras: { ...extras, [channel]: checked } })} />;
                })}
              </div>
            </li>
          ))}
        </ul>
        {rows.length < MAX_REMINDERS && (
          <Button type="button" size="sm" variant="outline" onClick={() => save([...rows, { value: DEFAULT_NEW_REMINDER, extras: NO_EXTRAS }])} data-testid="reminder-add">
            {t("cfg.notify.reminders.add")}
          </Button>
        )}
      </div>
    </SettingsCard>
  );
}
