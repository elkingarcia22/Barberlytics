import { useNavigate } from "react-router";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { Ban } from "@/icons/glyphs/Ban";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { HeartPulse } from "@/icons/glyphs/HeartPulse";
import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { DrawerShell } from "@/components/overlays";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { daysToBirthday } from "@/features/customers/groupFilter";
import { useCustomerQuery } from "@/features/customers/queries";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { ConditionBadge, RelationshipBadge, StageBadge, StateMarks } from "./bookShared";
import { useBarberNames } from "./bookStyle";
import { useBookClientQuery, useOpenMomentsQuery } from "./queries";
import type { BookDetail } from "./types";
import { PeekLensCard } from "./PeekLensCard";
import { peekLensOf } from "./peekLens";
import { useClientBrief } from "./useClientBrief";
import { ProfileNextAction } from "./v2/ProfileNextAction";
import { useSatisfactionLine } from "./satisfaction/useSatisfactionLine";
import { useAccess } from "@/features/access";

export interface BookProfilePeekProps {
  /** Los clientes en el orden de la lista (con sus filtros y su orden): las flechas los recorren. */
  ids: readonly string[];
  /** El cliente abierto, o `null` con el cajón cerrado. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

/**
 * El vistazo de un cliente desde la lista, en un cajón normal (no a pantalla completa): quién es y cómo está, lo que
 * manda de él según su momento (sus faltas, cómo llegó, su próxima cita, su primera visita, cuánto lleva tarde, lo que
 * se va, su cumpleaños o su ritmo), sus cifras y lo que toca con él (con los huecos para agendarlo). La ficha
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
      compactAs="page"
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
        skeleton="panel"
      >
        {(data) => <PeekBody key={data.item.id} detail={data} />}
      </QueryBoundary>
    </DrawerShell>
  );
}

/** Van pegadas: con dedo crecen de verdad, porque una zona invisible taparía la de al lado. */
function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="icon-sm" variant="ghost" className="pointer-coarse:size-11" aria-label={label} disabled={disabled} onClick={onClick}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Lo importante, de arriba abajo: cómo está, avisos, lo que manda de él hoy (según su momento, `peekLens.ts`) con sus
 * cifras, y lo que toca. La estructura no cambia; lo que cuenta, sí.
 */
function PeekBody({ detail }: { detail: BookDetail }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const formatMoney = useMoney();
  const nameOf = useBarberNames(detail.barbers);
  const customer = useCustomerQuery(detail.item.id);
  const { item } = detail;
  const brief = { detail, customer: customer.data, nameOf, showMoney: perms.showMoney, formatMoney };
  const { next, now } = useClientBrief(brief);
  const lens = peekLensOf({ action: next.id, completedVisits: item.state.completedVisits, showMoney: perms.showMoney });
  const blocked = item.restrictions.includes("blocked");
  const satisfaction = useSatisfactionLine(item.id);
  const access = useAccess();
  const moments = useOpenMomentsQuery(access.role === "owner" || access.role === "admin");
  const moment = moments.data?.items.find((entry) => entry.clientId === item.id)?.reason ?? null;

  return (
    <div className="flex flex-col gap-stack" data-testid="book-peek">
      <div className="flex flex-wrap items-center gap-1.5">
        <StageBadge stage={item.state.stage} />
        <RelationshipBadge row={item} nameOf={nameOf} />
        {item.state.condition && <ConditionBadge kind={item.state.condition.kind} />}
        <StateMarks row={item} nameOf={nameOf} withRestrictions={false} />
      </div>

      {blocked && (
        <Alert variant="destructive">
          <Ban />
          <AlertTitle>{t("customers.profile.blockedTitle")}</AlertTitle>
          <AlertDescription>{t("customers.profile.blockedHint")}</AlertDescription>
        </Alert>
      )}
      {perms.showContact && perms.canSeeNotes && item.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      <PeekLensCard lens={lens} detail={detail} customer={customer.data} nameOf={nameOf} birthdayInDays={daysToBirthday(customer.data?.birthDate ?? null, now)} now={now} formatMoney={formatMoney} satisfaction={satisfaction} moment={moment} />

      {/* Lo que toca con él, con los huecos reales para agendarlo ahí mismo. */}
      <ProfileNextAction {...brief} barbers={detail.barbers} />
    </div>
  );
}
