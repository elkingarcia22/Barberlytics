import * as React from "react";
import { FlaskConical, MessageCircle, Phone, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { FollowUpsResponse, QueueItem } from "./followUpTypes";
import { CALL_WHY_KEYS, callWhyOf, messageKeyOf, tidyText } from "./followUpModel";
import { DRAFT_TOKENS, draftGroupsOf, requestDraft } from "./followUpDraft";
import { REASON_HINT_KEYS } from "./bookModel";
import { usePreviewOf } from "./useFollowUpPreview";
import { useApproveBatch } from "./queries";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

interface FollowUpReviewDrawerProps {
  items: readonly QueueItem[] | null;
  data: FollowUpsResponse;
  nameOf: (id: string | null) => string | null;
  onClose: () => void;
  onApproved: () => void;
}


/**
 * Revisar la tanda antes de aprobarla: el dueño lee cada mensaje que va a salir, ve quién queda como
 * llamada (y por qué) y que uno de cada cinco se aparta para medir. Nada sale sin este paso.
 */
export function FollowUpReviewDrawer({ items, data, nameOf, onClose, onApproved }: FollowUpReviewDrawerProps) {
  const t = useAppT();
  const { formatDate, locale } = useLocale();
  const approve = useApproveBatch();
  // Los borradores son de esta tanda: si se abre otra, se empieza con la plantilla.
  const [drafted, setDrafted] = React.useState<{ batch: readonly QueueItem[] | null; texts: Readonly<Record<string, string>> }>({ batch: null, texts: {} });
  const drafts = drafted.batch === items ? drafted.texts : {};
  const setDrafts = (texts: Readonly<Record<string, string>>) => setDrafted({ batch: items, texts });
  const [drafting, setDrafting] = React.useState(false);
  const previewOf = usePreviewOf(data, nameOf, drafts);
  const chosen = items ?? [];
  const messages = chosen.filter((item) => item.channel === "message");
  const calls = chosen.filter((item) => item.channel === "call");
  const hasDrafts = Object.keys(drafts).length > 0;

  /* Una plantilla por motivo, firma y hueco; el ejemplo es la plantilla de hoy con los marcadores puestos. */
  const draft = async () => {
    setDrafting(true);
    const groups = draftGroupsOf(data.rules, messages);
    const results = await Promise.all(
      groups.map(async (group) => {
        const example = t(messageKeyOf(group.sender, group.reason), { name: DRAFT_TOKENS.name, barber: DRAFT_TOKENS.barber, shop: DRAFT_TOKENS.shop, day: group.offer ? DRAFT_TOKENS.day : "" });
        const text = await requestDraft({ locale: locale === "en" ? "en" : "es", group, hint: t(REASON_HINT_KEYS[group.reason]), example });
        return [group.key, text] as const;
      })
    );
    setDrafting(false);
    const ok = results.filter((entry): entry is readonly [string, string] => entry[1] !== null);
    if (ok.length === 0) return toast.info(t("book.fu.draft.unavailable"), { description: t("book.fu.draft.unavailableHint") });
    if (ok.length < results.length) toast.info(t("book.fu.draft.partial"), { description: t("book.fu.draft.partialHint") });
    setDrafts(Object.fromEntries(ok));
  };

  const submit = () =>
    approve.mutate(
      chosen.map((item) => ({ clientId: item.clientId, body: item.channel === "message" ? previewOf(item) : "" })),
      {
        onSuccess: (result) => {
          toast.success(t("book.fu.review.done"), { description: t("book.fu.review.doneHint", { sent: result.sent, calls: result.calls, heldOut: result.heldOut }) });
          onApproved();
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  return (
    <DrawerShell
      open={items !== null}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      title={t("book.fu.review.title")}
      description={t("book.fu.review.description")}
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={submit} disabled={chosen.length === 0 || approve.isPending} data-testid="follow-up-approve">
            {t("book.fu.review.send", { messages: messages.length, calls: calls.length })}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-stack" data-testid="follow-up-review">
        {!data.window.allowed && (
          <Alert variant="info">
            <AlertDescription>{tidyText(t("book.fu.review.window", { date: formatDate(new Date(data.window.nextAt), WHEN) }))}</AlertDescription>
          </Alert>
        )}
        {messages.length > 0 && (
          <DrawerSection
            icon={MessageCircle}
            tone="brand"
            title={t("book.fu.review.messages")}
            hint={t("book.fu.review.messagesHint")}
            badge={String(messages.length)}
            action={
              <span className="flex flex-wrap gap-1.5">
                {hasDrafts && (
                  <Button size="xs" variant="ghost" onClick={() => setDrafts({})} data-testid="follow-up-draft-reset">
                    <RotateCcw /> {t("book.fu.draft.reset")}
                  </Button>
                )}
                <Button size="xs" variant="outline" onClick={() => void draft()} disabled={drafting} data-testid="follow-up-draft">
                  <Sparkles /> {t(hasDrafts ? "book.fu.draft.again" : "book.fu.draft.ai")}
                </Button>
              </span>
            }
          >
            {hasDrafts && (
              <p className="mb-3 flex items-start gap-1.5 text-xs text-text-muted" data-testid="follow-up-draft-badge">
                <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {t("book.fu.draft.badge")}
              </p>
            )}
            <ul className="flex flex-col gap-3">
              {messages.map((item) => (
                <li key={item.clientId} className="flex gap-3">
                  <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                    <p className="mt-1 rounded-xl bg-surface-subtle px-3 py-2 text-sm text-text-secondary">{previewOf(item)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </DrawerSection>
        )}
        {calls.length > 0 && (
          <DrawerSection icon={Phone} tone="warning" title={t("book.fu.review.calls")} hint={t("book.fu.review.callsHint")} badge={String(calls.length)}>
            <ListItemGroup>
              {calls.map((item) => {
                const why = callWhyOf(item);
                return <ListItem key={item.clientId} leading={<CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="sm" />} title={item.name} description={why ? t(CALL_WHY_KEYS[why], { count: why === "misses" ? item.misses : item.attempts }) : undefined} meta={nameOf(item.assignee.barberId) ?? t("book.fu.assignee.desk")} />;
              })}
            </ListItemGroup>
          </DrawerSection>
        )}
        {data.rules.holdout && (
          <Alert>
            <FlaskConical />
            <AlertDescription>{t("book.fu.review.holdout")}</AlertDescription>
          </Alert>
        )}
      </div>
    </DrawerShell>
  );
}
