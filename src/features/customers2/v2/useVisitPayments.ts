import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { ActiveFilter } from "@/components/filters";
import { useAccess } from "@/features/access";
import { paymentMethodSchema } from "@/features/calendar/types";
import { MOVEMENT_METHOD_KEYS, matchesPayment, paymentMovementsOf, type MovementMethod, type PaymentMovement } from "@/features/transactions/customerPayments";
import { useCustomerAccounts } from "@/features/transactions/queries";
import { inPeriod, type VisitFilters } from "../visitStats";

export interface VisitPaymentsState {
  /** Sin «Transacciones · ver» no hay pestaña. */
  canSee: boolean;
  canRefund: boolean;
  query: ReturnType<typeof useCustomerAccounts>;
  /** Los del periodo, el barbero, la sucursal y los servicios elegidos: lo que cuenta la pestaña. */
  scoped: readonly PaymentMovement[];
  /** Además, con la forma de pago y lo buscado. */
  visible: readonly PaymentMovement[];
  hasAny: boolean;
  methods: { options: { value: string; label: string }[]; value: readonly MovementMethod[]; onChange: (next: string[]) => void };
  chips: ActiveFilter[];
  clear: () => void;
}

const isMethod = (value: string): value is MovementMethod => value in MOVEMENT_METHOD_KEYS;

/** Los pagos de la ficha con los filtros del historial. El periodo mira la fecha del movimiento, la misma que se lee. */
export function useVisitPayments(customerId: string, filters: VisitFilters, search: string): VisitPaymentsState {
  const t = useAppT();
  const access = useAccess();
  const canSee = access.can("transactions");
  const query = useCustomerAccounts(customerId, canSee);
  const [methods, setMethods] = React.useState<readonly MovementMethod[]>([]);
  const all = React.useMemo(() => paymentMovementsOf(query.data?.items ?? []), [query.data]);
  const scoped = React.useMemo(
    () =>
      all.filter(
        ({ date, account }) =>
          inPeriod(new Date(date), filters.range) &&
          (!filters.barberId || account.barberId === filters.barberId) &&
          (!filters.branchId || account.branchId === filters.branchId) &&
          (filters.services.length === 0 || account.lines.some((line) => filters.services.includes(line.name)))
      ),
    [all, filters]
  );
  const visible = scoped.filter((item) => (methods.length === 0 || methods.includes(item.method)) && matchesPayment(item, search));
  // Las formas de pago de la caja, siempre; «en línea» y «saldo a favor», solo si tiene alguno.
  const offered: MovementMethod[] = [...paymentMethodSchema.options, ...(["online", "credit"] as const).filter((method) => all.some((item) => item.method === method))];
  return {
    canSee,
    canRefund: access.can("transactions", "edit"),
    query,
    scoped,
    visible,
    hasAny: all.length > 0,
    methods: { options: offered.map((method) => ({ value: method, label: t(MOVEMENT_METHOD_KEYS[method]) })), value: methods, onChange: (next) => setMethods(next.filter(isMethod)) },
    chips: methods.map((method) => ({ id: `method-${method}`, label: t("transactions.column.method"), value: t(MOVEMENT_METHOD_KEYS[method]), onRemove: () => setMethods((current) => current.filter((item) => item !== method)) })),
    clear: () => setMethods([]),
  };
}
