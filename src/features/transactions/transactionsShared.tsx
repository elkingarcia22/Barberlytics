import { useAppT } from "@/app/i18n";
import { Badge } from "@/components/ui/badge";
import { STATUS_STYLE } from "./transactionsStyle";
import { ACCOUNT_STATUS_KEYS, type Account, type AccountStatus } from "./types";

/** El estado de una cuenta, con su color y su icono. */
export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const t = useAppT();
  const { icon: Icon, badge } = STATUS_STYLE[status];
  return (
    <Badge variant={badge}>
      <Icon className="size-3" aria-hidden /> {t(ACCOUNT_STATUS_KEYS[status])}
    </Badge>
  );
}

/** Qué se cobró en una cuenta, línea por línea: el detalle que se abre bajo su fila. */
export function AccountLines({ account, formatMoney }: { account: Account; formatMoney: (value: number) => string }) {
  const t = useAppT();
  return (
    <ul aria-label={t("transactions.detail.lines")} className="max-w-xl divide-y divide-border/60 text-sm">
      {account.lines.map((line, index) => (
        <li key={`${line.name}-${index}`} className="flex items-baseline justify-between gap-4 py-2">
          <span className="min-w-0">
            <span className="font-medium text-text-primary">{line.name}</span>
            <span className="ml-2 text-xs text-text-muted">{line.kind === "service" ? t("transactions.detail.service") : t("transactions.detail.product", { count: line.qty })}</span>
          </span>
          <span className="shrink-0 tabular-nums text-text-primary">{formatMoney(line.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
