import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { SettingsCard, SwitchRow } from "@/features/settings/SettingsFormParts";
import { describeError } from "@/lib/api";
import { noticeSupport, turnOffNotices, turnOnNotices, useBrowserNotices } from "./browserNotices";

/** Encender los avisos en este navegador; si no se puede, dice por qué. */
export function BrowserNoticesCard({ userId }: { userId: string }) {
  const t = useAppT();
  const isOn = useBrowserNotices(userId);
  const [isBusy, setIsBusy] = React.useState(false);
  const support = noticeSupport();
  const reason = support === "unsupported" ? t("account.push.unsupported") : support === "blocked" ? t("account.push.blocked") : undefined;

  const toggle = async (next: boolean) => {
    setIsBusy(true);
    try {
      if (!next) {
        await turnOffNotices(userId);
        toast.success(t("account.push.off"));
      } else if (await turnOnNotices(userId)) toast.success(t("account.push.on"));
      else toast.warning(t("account.push.blocked"));
    } catch (error) {
      toast.error(describeError(error).title, { description: describeError(error).description });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <SettingsCard title={t("account.push.title")} description={t("account.push.hint")}>
      <SwitchRow label={t("account.push.switch")} hint={reason} checked={isOn} disabled={isBusy || support !== "ready"} onCheckedChange={(next) => void toggle(next)} testId="push-switch" />
    </SettingsCard>
  );
}
