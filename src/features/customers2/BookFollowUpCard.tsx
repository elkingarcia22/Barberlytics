import { CirclePause, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoCard } from "@/features/team/teamShared";
import { OUTCOME_KEYS, PAUSE_DAYS, pauseUntil } from "./followUpModel";
import { useClientFollowUpQuery, usePauseFollowUp } from "./queries";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const UNTIL: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

/**
 * El seguimiento de un cliente en su ficha: si tiene una llamada pendiente o está pausado, y lo que se le
 * escribió y cómo fueron las llamadas, con quién lo hizo. Es la prueba de que no se le escribe dos veces.
 */
export function BookFollowUpCard({ clientId }: { clientId: string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const query = useClientFollowUpQuery(clientId);
  const pause = usePauseFollowUp();
  const open = query.data?.case ?? null;
  // El servidor solo la devuelve si no ha vencido.
  const pausedUntil = open?.pausedUntil ?? null;
  const contacts = query.data?.contacts ?? [];
  const setPause = (until: string | null) =>
    pause.mutate(
      { clientId, pausedUntil: until },
      {
        onSuccess: () => toast.success(until ? t("book.fu.pause.done") : t("book.fu.pause.resumed")),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  return (
    <InfoCard
      title={t("book.profile.followUp")}
      description={t("book.profile.followUpHint")}
      actions={
        pausedUntil ? (
          <Button size="sm" variant="outline" disabled={pause.isPending} onClick={() => setPause(null)}>
            {t("book.fu.pause.resume")}
          </Button>
        ) : (
          <Button size="sm" variant="ghost" disabled={pause.isPending} onClick={() => setPause(pauseUntil(PAUSE_DAYS.month))}>
            <CirclePause /> {t("book.fu.pause.month")}
          </Button>
        )
      }
    >
      {query.isPending ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : (
        <div className="flex flex-col gap-3" data-testid="book-follow-up">
          {open?.status === "calling" && <p className="text-sm font-medium text-status-warning">{t("book.profile.calling")}</p>}
          {pausedUntil && <p className="text-sm text-text-secondary">{t("book.profile.pausedUntil", { date: formatDate(new Date(pausedUntil), UNTIL) })}</p>}
          {contacts.length === 0 ? (
            open?.status !== "calling" && <p className="text-sm text-text-muted">{t("book.profile.followUpEmpty")}</p>
          ) : (
            <ListItemGroup>
              {contacts.map((contact) => (
                <ListItem
                  key={contact.id}
                  leading={contact.channel === "call" ? <Phone className="size-4 text-text-muted" aria-hidden /> : <MessageCircle className="size-4 text-text-muted" aria-hidden />}
                  title={`${formatDate(new Date(contact.at), DATE)} · ${t(OUTCOME_KEYS[contact.outcome])}`}
                  description={[contact.by, contact.body].filter(Boolean).join(" · ")}
                />
              ))}
            </ListItemGroup>
          )}
        </div>
      )}
    </InfoCard>
  );
}
