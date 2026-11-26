import { useNavigate } from "react-router";
import { ArrowUpRight, Ban, ChevronLeft, ChevronRight, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead, PanelField } from "@/components/panel";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { formulaLine } from "@/features/customers/loyalty";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { Stat } from "@/features/team/teamShared";
import { expectedIsPast, rhythmLabel } from "./bookModel";
import { ConditionBadge, RelationshipBadge, StageBadge, StateMarks } from "./bookShared";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery } from "./queries";
import type { BookDetail } from "./types";
import { ProfileNextAction } from "./v2/ProfileNextAction";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

export interface BookProfilePeekProps {
  /** Los clientes en el orden de la lista (con sus filtros y su orden): las flechas los recorren. */
  ids: readonly string[];
  /** El cliente abierto, o `null` con el cajón cerrado. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

/**
 * El vistazo de un cliente desde la lista, en un cajón normal (no a pantalla completa): quién es y cómo está, su ritmo y
 * sus visitas, su última fórmula, sus cifras y lo que toca con él (con los huecos para agendarlo). La ficha
 * entera vive en `/clientes/:id` y se abre desde el pie. Las flechas pasan al cliente anterior o siguiente de la lista.
 */
export function BookProfilePeek({ ids, openId, onOpenChange }: BookProfilePeekProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const perms = useCustomerPermissions();
  const query = useBookClientQuery(openId ?? "");
  const item = query.data?.item;
  const index = openId ? ids.indexOf(openId) : -1;
  const go = (step: number) => {
    const next = ids[index + step];
    if (next) onOpenChange(next);
  };

  return (
    <DrawerShell
      open={openId !== null}
      onOpenChange={(open) => !open && onOpenChange(null)}
      size="lg"
      title={item?.name ?? t("book.profile.loading")}
      description={item ? (perms.showContact ? `${maskPhone(item.phone)} · ${branchName(item.branchId)}` : branchName(item.branchId)) : undefined}
      leading={item ? <CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} /> : undefined}
      headerActions={
        ids.length > 1 && (
          <>
            <StepButton label={t("book.profile.prev")} disabled={index <= 0} onClick={() => go(-1)}>
              <ChevronLeft />
            </StepButton>
            <StepButton label={t("book.profile.next")} disabled={index === -1 || index >= ids.length - 1} onClick={() => go(1)}>
              <ChevronRight />
            </StepButton>
          </>
        )
      }
      actions={
        openId && (
          // Agendar ya está en «Lo que toca» (con los huecos); aquí solo se sale a la ficha entera.
          <Button onClick={() => navigate(`/clientes/${openId}`)} data-testid="book-peek-open">
            {t("book.peek.openFull")} <ArrowUpRight />
          </Button>
        )
      }
    >
      <QueryBoundary
        query={query}
        loading={
          <div className="flex flex-col gap-stack">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => <PeekBody key={data.item.id} detail={data} />}
      </QueryBoundary>
    </DrawerShell>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label={label} disabled={disabled} onClick={onClick}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Lo importante, de arriba abajo: cómo está, avisos, su ritmo y sus visitas (con su última fórmula), sus cifras y lo que toca. */
function PeekBody({ detail }: { detail: BookDetail }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const customer = useCustomerQuery(detail.item.id);
  const { item } = detail;
  const { state } = item;
  const blocked = item.restrictions.includes("blocked");
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");
  const lastBarber = lastVisit ? nameOf(lastVisit.barberId) : null;
  const lastCut = customer.data?.lastCut ?? null;
  const avgTicket = state.completedVisits === 0 ? null : Math.round(item.ltv / state.completedVisits);
  const avatarOf = (id: string | null) => detail.barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;

  return (
    <div className="flex flex-col gap-stack" data-testid="book-peek">
      <div className="flex flex-wrap items-center gap-1.5">
        <StageBadge stage={state.stage} />
        <RelationshipBadge row={item} nameOf={nameOf} />
        {state.condition && <ConditionBadge kind={state.condition.kind} />}
        <StateMarks row={item} nameOf={nameOf} withRestrictions={false} />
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

      {/* Su ritmo y sus visitas como los campos del panel de la cita: lo que se mira antes de llamarlo o agendarlo. */}
      <PanelCard testId="book-peek-facts" className="mx-0 border border-border/60 bg-surface bg-none p-card shadow-card sm:mx-0 sm:p-card">
        <PanelCardHead eyebrow={t("book.peek.rhythm")} title={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")} />
        <div className="grid gap-2 sm:grid-cols-2">
          {state.condition && (
            <PanelField
              eyebrow={expectedIsPast(state.condition.kind) ? t("book.peek.expectedPastLabel") : t("book.peek.expectedLabel")}
              value={formatDate(new Date(state.condition.expectedAt), DATE)}
              icon="calendar"
            />
          )}
          <PanelField
            eyebrow={t("book.peek.last")}
            value={state.lastVisitAt ? formatDate(new Date(state.lastVisitAt), DATE) : t("book.peek.unknown")}
            detail={[lastVisit?.service, lastBarber].filter(Boolean).join(" · ") || undefined}
            leading={lastBarber ? <CustomerAvatar name={lastBarber} avatarUrl={avatarOf(lastVisit?.barberId ?? null)} /> : undefined}
            icon="clock"
          />
          {state.nextAppointment && (
            <PanelField
              eyebrow={t("book.peek.next")}
              value={formatDate(new Date(state.nextAppointment.start), DATE)}
              detail={nameOf(state.nextAppointment.barberId) ?? undefined}
              leading={nameOf(state.nextAppointment.barberId) ? <CustomerAvatar name={nameOf(state.nextAppointment.barberId)!} avatarUrl={avatarOf(state.nextAppointment.barberId)} /> : undefined}
              icon="calendar"
            />
          )}
          {/* La fórmula es larga: a lo ancho, para que se lea entera. */}
          {lastCut && (
            <div className="sm:col-span-2">
              <PanelField eyebrow={t("book.peek.lastFormula")} value={formulaLine(lastCut.formula) || lastCut.formula.notes || t("customers.cuts.photosOnly")} imageUrl={lastCut.photos[0]} icon="scissors" />
            </div>
          )}
        </div>
      </PanelCard>

      {/* Sus cifras de toda la vida, cortas: la ficha completa trae las gráficas. */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="book-peek-numbers">
        <Stat label={t("book.peek.visits")}>{formatNumber(state.completedVisits)}</Stat>
        {perms.showMoney && <Stat label={t("book.peek.ltv")}>{formatMoney(item.ltv)}</Stat>}
        {perms.showMoney && <Stat label={t("book.peek.ticket")}>{avgTicket === null ? "—" : formatMoney(avgTicket)}</Stat>}
        <Stat label={t("book.peek.missed")}>{formatNumber(state.cancellations + state.noShows)}</Stat>
      </div>

      {/* Lo que toca con él, con los huecos reales para agendarlo ahí mismo. */}
      <ProfileNextAction detail={detail} customer={customer.data} nameOf={nameOf} showMoney={perms.showMoney} formatMoney={formatMoney} barbers={detail.barbers} />
    </div>
  );
}
