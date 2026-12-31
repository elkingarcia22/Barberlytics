import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { LoadingRegion, SkeletonForm } from "@/components/feedback";
import { Field } from "@/components/forms";
import { ConfirmDialog } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SettingsCard } from "@/features/settings/SettingsFormParts";
import { CalendarSync } from "@/icons/glyphs/CalendarSync";
import { Copy } from "@/icons/glyphs/Copy";
import { describeError } from "@/lib/api";
import { copyText } from "@/lib/copyText";
import { appleCalendarUrl, googleCalendarUrl, useCalendarFeed, useCalendarFeedActions } from "./accountApi";

/** La agenda propia en Google, Apple u Outlook, por un enlace secreto que se puede apagar. */
export function CalendarFeedCard() {
  const t = useAppT();
  const feed = useCalendarFeed();
  const { connect, disconnect } = useCalendarFeedActions();
  const [asking, setAsking] = React.useState(false);
  const url = feed.data?.url ?? null;
  const fail = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });

  const copy = async (value: string) => {
    if (await copyText(value)) toast.success(t("account.feed.copied"));
    else toast.error(t("account.feed.copyFailed"));
  };

  return (
    <SettingsCard
      title={t("account.feed.title")}
      description={t("account.feed.hint")}
      actions={
        feed.data && !url ? (
          <Button type="button" size="sm" disabled={connect.isPending} onClick={() => connect.mutate(undefined, { onError: fail })} data-testid="feed-connect">
            <CalendarSync />
            {t("account.feed.connect")}
          </Button>
        ) : undefined
      }
    >
      {feed.isPending && (
        <LoadingRegion>
          <SkeletonForm fields={1} />
        </LoadingRegion>
      )}
      {feed.isError && <Text tone="negative">{describeError(feed.error).description}</Text>}
      {url && (
        <>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={googleCalendarUrl(url)} target="_blank" rel="noopener noreferrer">
                {t("account.feed.google")}
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={appleCalendarUrl(url)}>{t("account.feed.apple")}</a>
            </Button>
          </div>
          <Field label={t("account.feed.url")} description={t("account.feed.secret")}>
            <Input readOnly value={url} onFocus={(event) => event.target.select()} data-testid="feed-url" />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => void copy(url)}>
              <Copy />
              {t("account.feed.copy")}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setAsking(true)} data-testid="feed-disconnect">
              {t("account.feed.disconnect")}
            </Button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        variant="destructive"
        title={t("account.feed.disconnectTitle")}
        description={t("account.feed.disconnectHint")}
        confirmLabel={t("account.feed.disconnect")}
        cancelLabel={t("account.cancel")}
        onConfirm={() => disconnect.mutate(undefined, { onSuccess: () => toast.success(t("account.feed.disconnected")), onError: fail })}
      />
    </SettingsCard>
  );
}
