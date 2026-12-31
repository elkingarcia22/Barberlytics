import * as React from "react";
import { useNavigate } from "react-router";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { Package } from "@/icons/glyphs/Package";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Scissors } from "@/icons/glyphs/Scissors";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility";
import { STATUS_KEYS } from "@/features/calendar/types";
import { maskPhone } from "@/features/customers/customersUtils";
import { formatDuration } from "@/features/services/servicesUtils";
import { ReceiptLinkActions } from "@/features/receipt/ReceiptLinkActions";
import { RefundDialog } from "./RefundDialog";
import { AccountJourney, AccountPayments } from "./AccountMovements";
import { describeLine } from "./accountSummary";
import { clientLabel } from "./transactionsHome";
import { AccountStatusBadge } from "./transactionsShared";
import { ACCOUNT_STATUS_HINT_KEYS, METHOD_KEYS, ONLINE_METHOD_KEYS, REFUND_TO_KEYS, refundableOf, type Account, type ImportedSale } from "./types";
import { ActionFooter } from "@/components/blocks";

export interface AccountDrawerProps {
  /** La cuenta abierta; `null` cierra el panel. */
  account: Account | null;
  onClose: () => void;
  formatMoney: (value: number) => string;
  /** Quien puede devolver un pago (Transacciones · editar). */
  canRefund?: boolean;
  /** Los atajos a la cita y al cliente. Sin ellos dentro de la ficha del cliente, donde ya se está. */
  showLinks?: boolean;
}

const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
const DATE_TIME: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };

/**
 * El detalle de una cuenta, en un panel: qué se cobró línea por línea, las
 * cuentas —subtotal, impuesto, total, propina, saldo—, cada pago con su
 * estado, el recorrido de la cita y los atajos a la cita y al cliente. Es de solo lectura: cobrar,
 * cancelar o mover una cita se hace en el calendario.
 */
export function AccountDrawer({ account, onClose, formatMoney, canRefund = false, showLinks = true }: AccountDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const [refunding, setRefunding] = React.useState(false);
  // Se devuelve una cuenta de cita ya cobrada mientras quede algo por devolver.
  const refundable = account !== null && canRefund && account.appointmentId !== null && account.method !== null && refundableOf(account) > 0;

  return (
    <DrawerShell
      open={account !== null}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      compactAs="page"
      title={account?.invoice ? t("transactions.detail.titleInvoice", { invoice: account.invoice }) : t("transactions.detail.title")}
      description={account ? formatDate(new Date(account.date), account.imported?.dayOnly ? DAY : DATE_TIME) : undefined}
      actions={
        account && (
          <ActionFooter
            actions={[
              ...(showLinks && account.appointmentId ? [{ id: "appointment", label: t("transactions.detail.seeAppointment"), icon: <CalendarDays />, testId: "account-see-appointment", onSelect: () => navigate(`/calendario?fecha=${account.date.slice(0, 10)}&cita=${account.appointmentId}`) }] : []),
              ...(showLinks && account.client ? [{ id: "client", label: t("transactions.detail.seeClient"), icon: <UserRound />, onSelect: () => navigate(`/clientes/${account.client?.id}`) }] : []),
              ...(refundable ? [{ id: "refund", label: t("transactions.refund.action"), icon: <RotateCcw />, testId: "account-refund", onSelect: () => setRefunding(true) }] : []),
            ]}
          />
        )
      }
    >
      {account && (
        <div className="space-y-5" data-testid="account-detail">
          <div className="rounded-xl bg-surface-subtle p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Text variant="caption">{t("transactions.column.total")}</Text>
                <p className="text-2xl font-semibold tabular-nums text-text-primary">{formatMoney(account.total)}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5">
                {account.imported && <Badge variant="neutral">{t("transactions.imported.badge")}</Badge>}
                <AccountStatusBadge status={account.status} />
              </div>
            </div>
            <Text variant="muted" className="mt-2">
              {t(account.imported ? "transactions.imported.hint" : ACCOUNT_STATUS_HINT_KEYS[account.status])}
            </Text>
          </div>

          <section aria-label={t("transactions.detail.lines")}>
            <Text variant="label" className="mb-2">
              {t("transactions.detail.lines")}
            </Text>
            <ul className="space-y-2">
              {account.lines.map((line, index) => (
                <li key={`${line.name}-${index}`} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                  <IconTile icon={line.kind === "service" ? <Scissors /> : <Package />} tone="neutral" size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-text-primary">{line.name}</span>
                    <span className="block text-ui text-text-muted">{describeLine(line, t)}</span>
                  </span>
                  <span className="text-sm font-medium tabular-nums text-text-primary">{formatMoney(line.amount)}</span>
                </li>
              ))}
            </ul>
          </section>

          <dl className="space-y-2 border-t border-border/60 pt-4 text-sm">
            <Row label={t("transactions.detail.subtotal")} value={formatMoney(account.subtotal)} />
            {(account.discount ?? 0) > 0 && <Row label={t("transactions.detail.discount")} value={`−${formatMoney(account.discount ?? 0)}`} tone="positive" />}
            <Row label={t("transactions.detail.tax")} value={formatMoney(account.tax)} />
            {(account.surcharge ?? 0) > 0 && <Row label={account.surchargeName || t("transactions.detail.surcharge")} value={formatMoney(account.surcharge ?? 0)} testId="account-surcharge" />}
            <Row label={t("transactions.column.total")} value={formatMoney(account.total)} strong />
            {(account.prepaid ?? 0) > 0 && (
              <Row
                label={t("transactions.detail.prepaid", { method: account.onlineMethod && ONLINE_METHOD_KEYS[account.onlineMethod] ? t(ONLINE_METHOD_KEYS[account.onlineMethod]) : "" })}
                value={formatMoney(account.prepaid ?? 0)}
                tone="positive"
                testId="account-prepaid"
              />
            )}
            {account.tip > 0 && <Row label={t("transactions.column.tip")} value={formatMoney(account.tip)} />}
            {(account.status === "paid" || (account.status === "refunded" && account.collected > 0)) && <Row label={t("transactions.column.collected")} value={formatMoney(account.collected)} tone="positive" />}
            {account.refunded > 0 && <Row label={t("transactions.detail.refunded")} value={`−${formatMoney(account.refunded)}`} tone="warning" testId="account-refunded" />}
            {account.status === "open" && <Row label={t("transactions.detail.balance")} value={formatMoney(account.balance)} tone="warning" strong />}
          </dl>

          <dl className="grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-2">
            <Fact label={t("transactions.column.client")} value={account.client ? `${account.client.name} · ${maskPhone(account.client.phone)}` : clientLabel(account, t)} />
            <Fact label={t("transactions.column.attended")} value={account.barber ?? "—"} />
            {account.appointmentStatus && <Fact label={t("transactions.column.appointment")} value={`${t(STATUS_KEYS[account.appointmentStatus])}${account.durationMin ? ` · ${formatDuration(account.durationMin)}` : ""}`} />}
            <Fact
              label={t("transactions.column.method")}
              value={
                account.method
                  ? account.split
                    ? t("transactions.detail.split", { cash: formatMoney(account.split.cash), card: formatMoney(account.split.card) })
                    : t(METHOD_KEYS[account.method])
                  : (account.imported?.methodInFile ?? "—")
              }
            />
            {account.imported ? (
              <ImportedFacts imported={account.imported} formatMoney={formatMoney} />
            ) : (
              <>
                <Fact label={t("transactions.detail.openedBy")} value={account.openedBy ?? "—"} />
                <Fact label={t("transactions.detail.chargedBy")} value={account.chargedBy ?? "—"} />
              </>
            )}
            {account.paidAt && !account.imported && <Fact label={t("transactions.detail.paidAt")} value={formatDate(new Date(account.paidAt), DATE_TIME)} />}
            <Fact label={t("transactions.detail.reference")} value={<span className="break-all font-mono text-xs">{account.reference}</span>} />
          </dl>

          {(account.payments ?? []).length > 0 && <AccountPayments payments={account.payments ?? []} formatMoney={formatMoney} />}

          {(account.refunds ?? []).length > 0 && (
            <section aria-label={t("transactions.refund.list")} className="space-y-2 border-t border-border/60 pt-4">
              <Text variant="label">{t("transactions.refund.list")}</Text>
              <ul className="space-y-2">
                {(account.refunds ?? []).map((item) => (
                  <li key={item.at} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="block text-text-primary">{item.reason}</span>
                      <span className="block text-ui text-text-muted">
                        {t(REFUND_TO_KEYS[item.to])} · {item.givenBy && item.givenBy.name !== item.by ? t("transactions.refund.registeredBy", { giver: item.givenBy.name, by: item.by }) : item.by} · {formatDate(new Date(item.at), DATE_TIME)}
                      </span>
                      {item.reference && <span className="block text-ui tabular-nums text-text-muted">{item.reference}</span>}
                    </span>
                    <span className="tabular-nums text-status-warning">−{formatMoney(item.amount)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(account.steps ?? []).length > 0 && <AccountJourney account={account} />}

          {/* El recibo del cliente: solo de lo que ya se cobró, aunque después se haya devuelto. */}
          {account.method !== null && !account.imported && (
            <section aria-label={t("receipt.section")} className="space-y-2 border-t border-border/60 pt-4" data-testid="account-receipt">
              <Text variant="label">{t("receipt.section")}</Text>
              <ReceiptLinkActions accountId={account.id} />
            </section>
          )}
        </div>
      )}
      {account && refundable && <RefundDialog key={account.id} account={account} open={refunding} onOpenChange={setRefunding} formatMoney={formatMoney} />}
    </DrawerShell>
  );
}

const ROW_TONE = { default: "text-text-primary", positive: "text-status-positive", warning: "text-status-warning" } as const;

function Row({ label, value, strong = false, tone = "default", testId }: { label: string; value: string; strong?: boolean; tone?: keyof typeof ROW_TONE; testId?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3" data-testid={testId}>
      <dt className={strong ? "font-semibold text-text-primary" : "text-text-secondary"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "font-semibold" : ""} ${ROW_TONE[tone]}`}>{value}</dd>
    </div>
  );
}

/** Lo que decía el otro sistema: la ganancia y los nombres que aquí no existen. */
function ImportedFacts({ imported, formatMoney }: { imported: ImportedSale; formatMoney: (value: number) => string }) {
  const t = useAppT();
  return (
    <>
      {imported.barberEarning !== null && <Fact label={t("transactions.imported.barberEarning")} value={formatMoney(imported.barberEarning)} />}
      {imported.barberInFile && <Fact label={t("transactions.imported.barberInFile")} value={imported.barberInFile} />}
      {imported.serviceInFile && <Fact label={t("transactions.imported.serviceInFile")} value={imported.serviceInFile} />}
    </>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-ui text-text-muted">{label}</dt>
      <dd className="text-sm text-text-primary">{value}</dd>
    </div>
  );
}
