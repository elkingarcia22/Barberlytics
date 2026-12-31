import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CirclePause } from "@/icons/glyphs/CirclePause";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { Lightbulb } from "@/icons/glyphs/Lightbulb";
import { toast } from "sonner";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { EmptyState, LoadingRegion, SkeletonList } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { waitlistWhen, WINDOW_KEYS } from "@/features/calendar/waitlistModel";
import { branchName } from "@/features/customers/customersUtils";
import { followUpCasesOf, type CaseVisit } from "@/features/customers/engine";
import type { CustomerRelationship, useCustomerMessages } from "@/features/customers/relationship";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { contactLogOf, contactTypesOf, filterContacts, NO_CONTACT_FILTERS, type ContactFilters } from "../contactLog";
import { FOLLOW_UP_ACTION_KEYS as ACTION_KEYS, PAUSE_DAYS, pauseUntil } from "../followUpModel";
import type { ClientFollowUp } from "../followUpTypes";
import { usePauseFollowUp, type useClientFollowUpQuery } from "../queries";
import type { BookVisit } from "../types";
import { ContactLogFilters } from "./ContactLogFilters";
import { ContactLogRow } from "./ContactLogRow";
import { EmptyLine, FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";
import { ProfileBlockFrame } from "./ProfileTabbedCard";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const UNTIL: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

/**
 * Lo que le ha funcionado a este cliente: de sus seguimientos ya cerrados con acción, con cuál volvió y con cuál no
 * (reunión con Gilbert: «a este cliente no le funcionan las promociones»). `null` si aún no hay de dónde decirlo.
 */
function useWhatWorkedLine(contacts: ClientFollowUp["contacts"], visits: readonly BookVisit[], now: Date): string | null {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const cases = followUpCasesOf(contacts, visits as readonly CaseVisit[], now).filter((item) => item.action !== null && item.status !== "waiting");
  if (cases.length === 0) return null;
  const actions = [...new Set(cases.map((item) => item.action as NonNullable<(typeof cases)[number]["action"]>))];
  const parts = actions.map((action) => {
    const own = cases.filter((item) => item.action === action);
    return t("book.works.clientItem", { action: t(ACTION_KEYS[action]), returned: formatNumber(own.filter((item) => item.status === "returned").length), closed: formatNumber(own.length) });
  });
  return t("book.works.client", { list: parts.join(" · ") });
}

interface ProfileContactLogProps {
  clientId: string;
  messages: ReturnType<typeof useCustomerMessages>;
  followUp: ReturnType<typeof useClientFollowUpQuery>;
  waitlist: CustomerRelationship["waitlist"];
  visits: readonly BookVisit[];
  now: Date;
}

/**
 * «Lo que se le escribió», del más nuevo al más viejo: los avisos (por dónde, a dónde y si llegaron) y el seguimiento
 * (mensajes y llamadas, con quién lo hizo), con filtros de canal, tipo y fechas. Arriba, si hay una llamada pendiente
 * o está pausado, y «Pausar un mes». Al final, los huecos que está esperando.
 */
export function ProfileContactLog({ clientId, messages, followUp, waitlist, visits, now }: ProfileContactLogProps) {
  const t = useAppT();
  const act = useProfileActions();
  const { formatDate } = useLocale();
  const pause = usePauseFollowUp();
  const [filters, setFilters] = React.useState<ContactFilters>(NO_CONTACT_FILTERS);
  const open = followUp.data?.case ?? null;
  const pausedUntil = open?.pausedUntil ?? null;
  const entries = React.useMemo(() => contactLogOf(messages.data?.items ?? [], followUp.data?.contacts ?? []), [messages.data, followUp.data]);
  const shown = filterContacts(entries, filters);
  const worked = useWhatWorkedLine(followUp.data?.contacts ?? [], visits, now);
  const setPause = (until: string | null) =>
    pause.mutate(
      { clientId, pausedUntil: until },
      {
        onSuccess: () => toast.success(until ? t("book.fu.pause.done") : t("book.fu.pause.resumed")),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  return (
    <ProfileBlockFrame
      embedded
      title={t("book.v2.loyalty.timelineTitle")}
      description={t("book.v2.loyalty.timelineHint")}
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
      <div className="flex flex-col gap-4" data-testid="book-follow-up">
        {open?.status === "calling" && <p className="text-sm font-medium text-status-warning">{t("book.profile.calling")}</p>}
        {pausedUntil && <p className="text-sm text-text-secondary">{t("book.profile.pausedUntil", { date: formatDate(new Date(pausedUntil), UNTIL) })}</p>}
        {worked && (
          <p className="flex items-start gap-2 text-sm text-text-secondary" data-testid="profile-what-worked">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {worked}
          </p>
        )}
        <ContactLogFilters filters={filters} onChange={setFilters} types={contactTypesOf(entries)} now={now} />
        <QueryBoundary query={messages} skeleton="list">
          {() =>
            followUp.isPending ? (
              <LoadingRegion>
                <SkeletonList rows={3} />
              </LoadingRegion>
            ) : entries.length === 0 ? (
              <EmptyLine text={t("book.v2.loyalty.timelineEmpty")} action={<FieldAction kind="add" label={t("book.act.write")} onClick={act.write} testId="profile-messages-write" />} />
            ) : shown.length === 0 ? (
              <EmptyState variant="filtered" title={t("book.emptyFiltered")} />
            ) : (
              <ListItemGroup className="max-h-[28rem] overflow-y-auto overscroll-contain" data-testid="customer-messages">
                {shown.map((entry) => (
                  <ContactLogRow key={entry.id} entry={entry} />
                ))}
              </ListItemGroup>
            )
          }
        </QueryBoundary>
        {waitlist.length > 0 && (
          <section aria-label={t("customers.rel.waitlist")} className="flex flex-col gap-2 border-t border-border/60 pt-4" data-testid="customer-waitlist">
            <h4 className="font-body text-sm font-semibold text-text-primary">{t("customers.rel.waitlist")}</h4>
            <ListItemGroup>
              {waitlist.map((entry) => (
                <ListItem
                  key={entry.id}
                  size="sm"
                  leading={<Hourglass className="size-4 text-text-muted" aria-hidden />}
                  title={`${entry.service} · ${entry.barber ?? t("customers.noPreference")}`}
                  description={`${branchName(entry.branchId)} · ${waitlistWhen(entry.slots, (day) => formatDate(new Date(`${day}T12:00:00`), DAY), (window) => t(WINDOW_KEYS[window]).toLowerCase(), t("calendar.waitlist.or"))}`}
                />
              ))}
            </ListItemGroup>
          </section>
        )}
      </div>
    </ProfileBlockFrame>
  );
}
