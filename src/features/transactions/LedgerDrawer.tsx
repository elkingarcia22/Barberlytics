import { Download } from "@/icons/glyphs/Download";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { downloadCsv, toCsv } from "@/lib/csv";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { cn } from "@/lib/utils";
import { DrawerShell } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { LoadingRegion } from "@/components/feedback";
import { LEDGER_KIND_KEYS, methodKey, useLedgerQuery, type Ledger, type LedgerKind } from "./ledger";

export interface LedgerDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: string;
  from: string;
  to: string;
  formatMoney: (value: number) => string;
}

const KIND_BADGE = { charge: "positive", online: "info", tip: "neutral", refund: "negative", sale: "positive", void: "negative" } as const satisfies Record<LedgerKind, "positive" | "info" | "neutral" | "negative">;
const WHEN: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

/**
 * El libro de pagos del periodo: lo que entró y salió por cada medio y cada movimiento con quién lo hizo.
 * Es de solo lectura: aquí nada se edita; una corrección se hace con una devolución desde la cuenta.
 */
export function LedgerDrawer({ open, onOpenChange, branchId, from, to, formatMoney }: LedgerDrawerProps) {
  const compact = useCompactViewport();
  const t = useAppT();
  const { formatDate } = useLocale();
  const query = useLedgerQuery(branchId, from, to, open);
  const methodLabel = (method: string) => {
    const key = methodKey(method);
    return key ? t(key) : method;
  };
  const exportCsv = (data: Ledger) =>
    downloadCsv(
      `libro-de-pagos-${from}-${to}.csv`,
      toCsv(
        [t("transactions.ledger.csv.at"), t("transactions.ledger.csv.kind"), t("transactions.ledger.csv.concept"), t("transactions.ledger.csv.method"), t("transactions.ledger.csv.amount"), t("transactions.ledger.csv.by")],
        data.entries.map((entry) => [entry.at, t(LEDGER_KIND_KEYS[entry.kind]), entry.concept || t("transactions.counterSale"), methodLabel(entry.method), entry.amount, entry.by])
      )
    );

  return (
    <DrawerShell open={open} onOpenChange={onOpenChange} size="lg" compactAs="page" title={t("transactions.ledger.title")} description={t("transactions.ledger.hint")}>
      <QueryBoundary query={query} loading={<LedgerSkeleton />}>
        {(data) => (
          <div className="space-y-5" data-testid="ledger">
            <section aria-label={t("transactions.ledger.totals")} className="space-y-2 rounded-xl bg-surface-subtle p-4">
              <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
                <Total label={t("transactions.ledger.in")} value={formatMoney(data.totals.in)} />
                <Total label={t("transactions.ledger.out")} value={data.totals.out > 0 ? `−${formatMoney(data.totals.out)}` : formatMoney(0)} />
                <Total label={t("transactions.ledger.net")} value={formatMoney(data.totals.net)} strong testId="ledger-net" />
              </dl>
              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(data.totals.byMethod).map(([method, amount]) => (
                  <Badge key={method} variant="neutral">
                    {methodLabel(method)} · {formatMoney(amount)}
                  </Badge>
                ))}
              </div>
            </section>
            <div className="flex items-center justify-between gap-3">
              <Text variant="label">{t("transactions.ledger.count", { count: data.entries.length })}</Text>
              <Button type="button" size="sm" variant="outline" onClick={() => exportCsv(data)} disabled={data.entries.length === 0} data-testid="ledger-export">
                <Download /> {t("transactions.ledger.export")}
              </Button>
            </div>
            {data.entries.length === 0 ? (
              <Text variant="muted">{t("transactions.ledger.empty")}</Text>
            ) : (
              <ul className="divide-y divide-border/60 rounded-xl border border-border/60">
                {data.entries.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3 px-3 py-2.5 text-sm" data-testid="ledger-entry">
                    {!compact && (
                      <Badge variant={KIND_BADGE[entry.kind]} className="mt-0.5 shrink-0">
                        {t(LEDGER_KIND_KEYS[entry.kind])}
                      </Badge>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-text-primary">{entry.concept || t("transactions.counterSale")}</p>
                      <p className="text-xs text-text-muted">
                        {/* En el teléfono el tipo va escrito: como insignia, cada nombre empezaba en un sitio distinto. */}
                        {compact && `${t(LEDGER_KIND_KEYS[entry.kind])} · `}
                        {formatDate(new Date(entry.at), WHEN)} · {methodLabel(entry.method)}
                        {entry.by ? ` · ${entry.by}` : ""}
                      </p>
                    </div>
                    <span className={cn("shrink-0 tabular-nums font-medium", entry.amount < 0 ? "text-status-negative" : "text-text-primary")}>{entry.amount < 0 ? `−${formatMoney(-entry.amount)}` : formatMoney(entry.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </QueryBoundary>
    </DrawerShell>
  );
}

const ENTRY_ROWS = [0, 1, 2, 3, 4, 5];

/** El libro mientras llega: los totales con su nombre, las píldoras por medio de pago y los movimientos. */
function LedgerSkeleton() {
  const t = useAppT();
  const totals = [t("transactions.ledger.in"), t("transactions.ledger.out"), t("transactions.ledger.net")];
  return (
    <LoadingRegion label={t("transactions.ledger.title")} className="flex flex-col gap-5" data-testid="ledger-loading">
      <section aria-label={t("transactions.ledger.totals")} className="space-y-2 rounded-xl bg-surface-subtle p-4">
        <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
          {totals.map((label) => (
            <div key={label} className="flex items-baseline justify-between gap-3 sm:block">
              <dt className="text-text-secondary">{label}</dt>
              <dd>
                <Skeleton className="mt-1 h-4 w-24" />
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2 pt-1">
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-32 rounded-full" />
        </div>
      </section>
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-28 rounded-lg" />
      </div>
      <div className="divide-y divide-border/60 rounded-xl border border-border/60">
        {ENTRY_ROWS.map((row) => (
          <div key={row} className="flex items-start gap-3 px-3 py-2.5">
            <Skeleton className="mt-0.5 h-5 w-16 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className={row % 2 ? "h-3.5 w-2/5" : "h-3.5 w-3/5"} />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-3.5 w-16 shrink-0" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

function Total({ label, value, strong = false, testId }: { label: string; value: string; strong?: boolean; testId?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 sm:block" data-testid={testId}>
      <dt className="text-text-secondary">{label}</dt>
      <dd className={cn("tabular-nums text-text-primary", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}
