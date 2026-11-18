import { useNavigate } from "react-router";
import { CalendarPlus, HeartPulse, History, Repeat, ShieldAlert, UserCheck } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DrawerSection, SidePanelShell } from "@/components/overlays";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { branchName, maskPhone } from "@/features/customers/customersUtils";
import { expectedIsPast, rhythmLabel } from "./bookModel";
import { BookVisits } from "./BookVisits";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "./bookShared";
import { useBookClientQuery } from "./queries";
import type { BookRow } from "./types";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const RECENT = 5;

interface BookPeekProps {
  row: BookRow | null;
  onClose: () => void;
  nameOf: (id: string | null) => string | null;
  showContact: boolean;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/**
 * El vistazo de un cliente desde la lista: los cuatro datos, su ritmo con cuándo lo esperamos, con quién
 * viene y el siguiente paso. Se abre al lado y empuja la lista, así se repasan varios sin perder el sitio.
 */
export function BookPeek({ row, onClose, nameOf, showContact, showMoney, formatMoney }: BookPeekProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const blocked = row?.restrictions.includes("blocked") ?? false;
  return (
    <SidePanelShell
      open={row !== null}
      onOpenChange={(open) => !open && onClose()}
      title={row?.name ?? ""}
      description={row ? [showContact ? maskPhone(row.phone) : null, branchName(row.branchId)].filter(Boolean).join(" · ") : undefined}
      leading={row ? <CustomerAvatar name={row.name} avatarUrl={row.avatarUrl} /> : undefined}
      actions={
        row ? (
          <>
            <Button variant="outline" onClick={() => navigate(`/clientes-2/${row.id}`)}>
              {t("book.action.open")}
            </Button>
            <Button disabled={blocked} onClick={() => navigate(`/calendario?cliente=${row.id}`)}>
              <CalendarPlus /> {t("book.action.book")}
            </Button>
          </>
        ) : undefined
      }
    >
      {row && <PeekBody row={row} nameOf={nameOf} showContact={showContact} showMoney={showMoney} formatMoney={formatMoney} />}
    </SidePanelShell>
  );
}

function PeekBody({ row, nameOf, showContact, showMoney, formatMoney }: Omit<BookPeekProps, "row" | "onClose"> & { row: BookRow }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const detail = useBookClientQuery(row.id);
  const { state } = row;
  const expected = state.condition ? new Date(state.condition.expectedAt) : null;
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const recent = (detail.data?.visits ?? []).filter((visit) => visit.status === "completed").slice(0, RECENT);
  const barber = nameOf(state.relationship.barberId);
  return (
    <div className="flex flex-col gap-stack" data-testid="book-peek">
      <div className="flex flex-wrap items-center gap-1.5">
        <StageBadge stage={state.stage} />
        <RelationshipBadge row={row} nameOf={nameOf} />
        {state.condition && <ConditionBadge kind={state.condition.kind} />}
        <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
      </div>

      {showContact && row.medicalNotes > 0 && (
        <Alert variant="warning">
          <HeartPulse />
          <AlertDescription>{t("book.peek.health")}</AlertDescription>
        </Alert>
      )}

      <DrawerSection icon={Repeat} tone="brand" title={t("book.peek.rhythm")} hint={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")}>
        <dl className="grid gap-2 text-sm">
          {expected && state.condition && (
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">{expectedIsPast(state.condition.kind) ? t("book.peek.expectedPast", { date: formatDate(expected, DATE) }) : t("book.peek.expectedFuture", { date: formatDate(expected, DATE) })}</dt>
            </div>
          )}
          {state.lastVisitAt && (
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">{t("book.peek.last")}</dt>
              <dd className="text-right text-text-primary">{formatDate(new Date(state.lastVisitAt), DATE)}</dd>
            </div>
          )}
          {state.nextAppointment && (
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">{t("book.peek.next")}</dt>
              <dd className="text-right font-medium text-text-primary">{t("book.peek.lastWith", { date: formatDate(new Date(state.nextAppointment.start), DATE), barber: nameOf(state.nextAppointment.barberId) ?? "—" })}</dd>
            </div>
          )}
        </dl>
      </DrawerSection>

      <DrawerSection icon={UserCheck} tone="positive" title={t("book.peek.relationship")} hint={state.relationship.kind === "barber" && barber ? t("book.relationship.barberHint", { name: barber }) : t("book.relationship.shopHint")}>
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
            <History className="size-3.5" aria-hidden /> {t("book.peek.recent")}
          </p>
          {detail.isPending ? <Skeleton className="h-24 w-full rounded-xl" /> : <BookVisits visits={recent} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />}
        </div>
      </DrawerSection>

      {row.restrictions.length > 0 && (
        <DrawerSection icon={ShieldAlert} tone="neutral" title={t("book.peek.restrictions")} hint={t("book.peek.restrictionsHint")}>
          <div className="flex flex-wrap gap-1.5">
            <RestrictionBadges restrictions={row.restrictions} />
          </div>
        </DrawerSection>
      )}
    </div>
  );
}
