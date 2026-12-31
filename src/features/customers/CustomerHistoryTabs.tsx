import { Package } from "@/icons/glyphs/Package";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { TableShell } from "@/components/data-display/TableShell";
import { EmptyState } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { IconTile } from "@/components/utility";
import { APPOINTMENT_STATUS_BADGE } from "./customersUtils";
import { APPOINTMENT_SOURCE_KEYS, APPOINTMENT_STATUS_KEYS, PAYMENT_METHOD_KEYS, type CustomerDetail } from "./types";

/**
 * Las pestañas de historial de la ficha: citas, pagos y
 * productos. Son tablas cortas y fijas dentro de la ficha, así que basta
 * `TableShell` con una `Table`.
 */

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" };

interface TabProps {
  customer: CustomerDetail;
  formatMoney: (value: number) => string;
}

interface AppointmentsTabProps extends TabProps {
  /** Sin cifras de dinero (recepción) no hay columna de importe. */
  showMoney?: boolean;
  /** Para un barbero: su ficha de equipo. Ve fecha, servicio y estado de todas, pero el importe solo de las suyas. */
  ownAmountsOf?: string | null;
}

export function CustomerAppointmentsTab({ customer, formatMoney, showMoney = true, ownAmountsOf = null }: AppointmentsTabProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const amountOf = (item: CustomerDetail["appointments"][number]) => (item.total > 0 && (ownAmountsOf === null || item.barberId === ownAmountsOf) ? formatMoney(item.total) : "—");
  if (customer.appointments.length === 0) return <EmptyState title={t("customers.appointments.emptyTitle")} description={t("customers.appointments.emptyHint")} />;
  return (
    <TableShell title={t("customers.appointments.title")} description={t("customers.appointments.hint")}>
      <Table data-testid="customer-appointments">
        <TableHeader>
          <TableRow>
            <TableHead>{t("customers.appointments.date")}</TableHead>
            <TableHead>{t("customers.appointments.service")}</TableHead>
            <TableHead>{t("customers.appointments.barber")}</TableHead>
            <TableHead>{t("customers.appointments.source")}</TableHead>
            <TableHead>{t("customers.appointments.status")}</TableHead>
            {showMoney && <TableHead className="text-right">{t("customers.appointments.total")}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {customer.appointments.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="whitespace-nowrap tabular-nums text-text-secondary">{formatDate(new Date(item.start), DATE_OPTIONS)}</TableCell>
              <TableCell className="font-medium text-text-primary">{item.service}</TableCell>
              <TableCell className="text-text-secondary">
                {item.barber ?? "—"}
                {item.requestedBarber && item.barber && <span className="ml-2 text-ui text-text-muted">{t("customers.appointments.requested")}</span>}
              </TableCell>
              <TableCell className="text-text-secondary">{t(APPOINTMENT_SOURCE_KEYS[item.source])}</TableCell>
              <TableCell>
                <StatusBadge status={APPOINTMENT_STATUS_BADGE[item.status]} label={t(APPOINTMENT_STATUS_KEYS[item.status])} />
              </TableCell>
              {showMoney && <TableCell className="text-right tabular-nums">{amountOf(item)}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableShell>
  );
}

export function CustomerPaymentsTab({ customer, formatMoney }: TabProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  if (customer.payments.length === 0) return <EmptyState title={t("customers.payments.emptyTitle")} description={t("customers.payments.emptyHint")} />;
  const paid = customer.payments.filter((item) => item.status === "paid").reduce((sum, item) => sum + item.amount, 0);
  return (
    <TableShell title={t("customers.payments.title")} description={t("customers.payments.hint", { total: formatMoney(paid) })}>
      <Table data-testid="customer-payments">
        <TableHeader>
          <TableRow>
            <TableHead>{t("customers.appointments.date")}</TableHead>
            <TableHead>{t("customers.payments.status")}</TableHead>
            <TableHead>{t("customers.payments.method")}</TableHead>
            <TableHead>{t("customers.payments.reference")}</TableHead>
            <TableHead className="text-right">{t("customers.payments.amount")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customer.payments.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="whitespace-nowrap tabular-nums text-text-secondary">{formatDate(new Date(item.date), DATE_OPTIONS)}</TableCell>
              <TableCell>
                <Badge variant={item.status === "paid" ? "positive" : "warning"}>{t(item.status === "paid" ? "customers.payments.paid" : "customers.payments.refunded")}</Badge>
              </TableCell>
              <TableCell className="text-text-secondary">{t(PAYMENT_METHOD_KEYS[item.method])}</TableCell>
              <TableCell className="font-mono text-ui text-text-muted">{item.reference}</TableCell>
              <TableCell className="text-right font-medium tabular-nums text-text-primary">{formatMoney(item.amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableShell>
  );
}

export function CustomerProductsTab({ customer, formatMoney, showMoney = true }: TabProps & { showMoney?: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  if (customer.products.length === 0) return <EmptyState icon="templates" title={t("customers.products.emptyTitle")} description={t("customers.products.emptyHint")} />;
  return (
    <ListItemGroup plain data-testid="customer-products">
      {customer.products.map((item) => (
        <ListItem
          key={item.id}
          leading={<IconTile icon={<Package />} tone="neutral" src={item.imageUrl} />}
          title={item.name}
          description={`${t("customers.products.units", { count: item.units })} · ${t("customers.products.lastBought", { date: formatDate(new Date(item.lastBoughtAt), DATE_OPTIONS) })}`}
          meta={showMoney ? <span className="font-medium tabular-nums text-text-primary">{formatMoney(item.total)}</span> : undefined}
        />
      ))}
    </ListItemGroup>
  );
}
