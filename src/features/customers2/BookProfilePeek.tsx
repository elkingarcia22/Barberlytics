import { useNavigate } from "react-router";
import { ArrowUpRight, Ban, ChevronLeft, ChevronRight, HeartPulse } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { QueryBoundary } from "@/lib/query";
import { DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead } from "@/components/panel";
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
          // Agendar ya está en «Lo que toca» (con los huecos) y es el botón principal; salir a la ficha entera es secundario.
          <Button variant="outline" onClick={() => navigate(`/clientes/${openId}`)} data-testid="book-peek-open">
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

      {/* Su ritmo, sus visitas y sus cifras en una sola tarjeta, sin cajas dentro: filas separadas por líneas (etiqueta a
          la izquierda, el dato a la derecha) y las cifras en columnas con su línea entre ellas. */}
      <PanelCard testId="book-peek-facts" className="mx-0 border border-border/60 bg-surface bg-none p-card shadow-card sm:mx-0 sm:p-card">
        <PanelCardHead eyebrow={t("book.peek.rhythm")} title={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")} />
        <dl className="divide-y divide-border/60 border-y border-border/60">
          {state.condition && (
            <FactRow label={expectedIsPast(state.condition.kind) ? t("book.peek.expectedPastLabel") : t("book.peek.expectedLabel")} value={formatDate(new Date(state.condition.expectedAt), DATE)} />
          )}
          <FactRow
            label={t("book.peek.last")}
            value={state.lastVisitAt ? formatDate(new Date(state.lastVisitAt), DATE) : t("book.peek.unknown")}
            detail={[lastVisit?.service, lastBarber].filter(Boolean).join(" · ") || undefined}
            leading={lastBarber ? <CustomerAvatar name={lastBarber} avatarUrl={avatarOf(lastVisit?.barberId ?? null)} size="sm" /> : undefined}
          />
          {state.nextAppointment && (
            <FactRow
              label={t("book.peek.next")}
              value={formatDate(new Date(state.nextAppointment.start), DATE)}
              detail={nameOf(state.nextAppointment.barberId) ?? undefined}
              leading={nameOf(state.nextAppointment.barberId) ? <CustomerAvatar name={nameOf(state.nextAppointment.barberId)!} avatarUrl={avatarOf(state.nextAppointment.barberId)} size="sm" /> : undefined}
            />
          )}
          {lastCut && <FactRow label={t("book.peek.lastFormula")} value={formulaLine(lastCut.formula) || lastCut.formula.notes || t("customers.cuts.photosOnly")} wrap />}
        </dl>
        {/* Sus cifras de toda la vida, cortas: la ficha completa trae las gráficas. */}
        <dl className="grid grid-cols-2 gap-y-3 sm:grid-cols-4 sm:divide-x sm:divide-border/60" data-testid="book-peek-numbers">
          <Figure label={t("book.peek.visits")}>{formatNumber(state.completedVisits)}</Figure>
          {perms.showMoney && <Figure label={t("book.peek.ltv")}>{formatMoney(item.ltv)}</Figure>}
          {perms.showMoney && <Figure label={t("book.peek.ticket")}>{avgTicket === null ? "—" : formatMoney(avgTicket)}</Figure>}
          <Figure label={t("book.peek.missed")}>{formatNumber(state.cancellations + state.noShows)}</Figure>
        </dl>
      </PanelCard>

      {/* Lo que toca con él, con los huecos reales para agendarlo ahí mismo. */}
      <ProfileNextAction detail={detail} customer={customer.data} nameOf={nameOf} showMoney={perms.showMoney} formatMoney={formatMoney} barbers={detail.barbers} />
    </div>
  );
}

/** Una fila de dato: la etiqueta a la izquierda y lo que dice a la derecha (con su barbero, si lo hay). */
function FactRow({ label, value, detail, leading, wrap = false }: { label: string; value: string; detail?: string; leading?: React.ReactNode; wrap?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-sm text-text-muted">{label}</dt>
      <dd className="flex min-w-0 items-center justify-end gap-2 text-right">
        {leading}
        <span className="flex min-w-0 flex-col">
          <span className={cn("text-sm font-medium text-text-primary first-letter:uppercase", !wrap && "truncate")}>{value}</span>
          {detail && <span className="truncate text-xs text-text-muted">{detail}</span>}
        </span>
      </dd>
    </div>
  );
}

/** Una cifra en su columna, sin caja: la línea entre columnas la pone la lista. */
function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:px-3 sm:first:pl-0 sm:last:pr-0">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="text-base font-semibold tabular-nums text-text-primary">{children}</dd>
    </div>
  );
}
