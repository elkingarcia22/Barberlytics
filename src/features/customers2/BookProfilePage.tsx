import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Ban, CalendarPlus, ExternalLink, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/utility";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { InfoCard, InfoRow, Stat } from "@/features/team/teamShared";
import { CONDITION_HINT_KEYS, expectedIsPast, rhythmLabel } from "./bookModel";
import { BookFollowUpCard } from "./BookFollowUpCard";
import { BookVisits } from "./BookVisits";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "./bookShared";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import type { BookDetail } from "./types";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };

/**
 * La ficha de «Clientes 2» (docs/CLIENTES_REDISENO.md §4.5, fase 1): la cabecera dice de un vistazo la
 * etapa, de quién es la relación, cómo va contra su ritmo y sus restricciones; debajo, su ritmo, su
 * relación visita a visita y cómo viene. El resto (cortes, pagos, fidelidad, mensajes) sigue en la ficha
 * actual mientras esta se termina.
 */
export function BookProfilePage() {
  const t = useAppT();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const query = useBookClientQuery(id);
  return (
    <div className="space-y-4">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("nav.home"), onClick: () => navigate("/metricas") }, { label: t("book.title"), onClick: () => navigate("/clientes-2") }, query.data?.item.name ?? "…"]} />
      </ShellHeaderSlot>
      <QueryBoundary
        query={query}
        loading={
          <div className="space-y-4" data-testid="book-profile-loading">
            <Skeleton className="h-20 w-2/3" />
            <Skeleton className="h-72 w-full" />
          </div>
        }
        error={(error, retry) => (
          <EmptyState
            title={t("book.profile.notFound")}
            description={`${t("book.profile.notFoundHint")} ${describeError(error).description}`}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/clientes-2")}>
                  <ArrowLeft /> {t("book.profile.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        )}
      >
        {(data) => <BookProfile detail={data} />}
      </QueryBoundary>
    </div>
  );
}

function BookProfile({ detail }: { detail: BookDetail }) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const { formatDate, formatNumber } = useLocale();
  const nameOf = useBarberNames(detail.barbers);
  const { item } = detail;
  const { state } = item;
  const blocked = item.restrictions.includes("blocked");
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const expected = state.condition ? new Date(state.condition.expectedAt) : null;
  const barber = nameOf(state.relationship.barberId);
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} size="lg" />
            {item.name}
          </span>
        }
        description={perms.showContact ? `${maskPhone(item.phone)} · ${branchName(item.branchId)}` : branchName(item.branchId)}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/clientes/${item.id}`)}>
              <ExternalLink /> {t("book.action.legacy")}
            </Button>
            <Button size="sm" disabled={blocked} onClick={() => navigate(`/calendario?cliente=${item.id}`)}>
              <CalendarPlus /> {t("book.action.book")}
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-1.5" data-testid="book-profile-chips">
        <StageBadge stage={state.stage} />
        <RelationshipBadge row={item} nameOf={nameOf} />
        {state.condition && <ConditionBadge kind={state.condition.kind} />}
        <StateMarks row={item} nameOf={nameOf} withRestrictions={false} />
        <RestrictionBadges restrictions={item.restrictions} />
      </div>

      {blocked && (
        <Alert variant="destructive">
          <Ban />
          <AlertTitle>{t("customers.profile.blockedTitle")}</AlertTitle>
          <AlertDescription>{t("customers.profile.blockedHint")}</AlertDescription>
        </Alert>
      )}
      {perms.showContact && item.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          <InfoCard title={t("book.peek.rhythm")} description={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")}>
            {expected && state.condition && <InfoRow label={expectedIsPast(state.condition.kind) ? t("book.peek.expectedPast", { date: formatDate(expected, DATE) }) : t("book.peek.expectedFuture", { date: formatDate(expected, DATE) })}>{t(CONDITION_HINT_KEYS[state.condition.kind])}</InfoRow>}
            {lastVisit && <InfoRow label={t("book.peek.last")}>{t("book.peek.lastWith", { date: formatDate(new Date(lastVisit.start), DATE), barber: nameOf(lastVisit.barberId) ?? "—" })}</InfoRow>}
            {state.nextAppointment && <InfoRow label={t("book.peek.next")}>{t("book.peek.lastWith", { date: formatDate(new Date(state.nextAppointment.start), DATE), barber: nameOf(state.nextAppointment.barberId) ?? "—" })}</InfoRow>}
          </InfoCard>

          <InfoCard title={t("book.profile.visits")} description={t("book.profile.visitsHint")}>
            <BookVisits visits={detail.visits} nameOf={nameOf} showMoney={perms.showMoney} formatMoney={formatMoney} />
          </InfoCard>
        </div>

        <div className="flex min-w-0 flex-col gap-stack">
          <InfoCard title={t("book.peek.relationship")} description={state.relationship.kind === "barber" && barber ? t("book.relationship.barberHint", { name: barber }) : t("book.relationship.shopHint")}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t("book.profile.completed")}>{formatNumber(state.completedVisits)}</Stat>
              {perms.showMoney && <Stat label={t("book.column.ltv")}>{formatMoney(item.ltv)}</Stat>}
              <Stat label={t("book.profile.cancellations")}>{formatNumber(state.cancellations)}</Stat>
              <Stat label={t("book.profile.noShows")}>{formatNumber(state.noShows)}</Stat>
              {state.firstVisitAt && <Stat label={t("book.profile.firstVisit")}>{formatDate(new Date(state.firstVisitAt), { month: "short", year: "numeric" })}</Stat>}
            </div>
          </InfoCard>
          <BookFollowUpCard clientId={item.id} />
          <p className="text-xs text-text-muted">{t("book.profile.legacyHint")}</p>
        </div>
      </div>
    </>
  );
}
