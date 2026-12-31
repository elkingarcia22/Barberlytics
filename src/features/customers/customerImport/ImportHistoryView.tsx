import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { RowActionsMenu } from "@/components/data-display";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { describeError } from "@/lib/api";
import { branchName } from "../customersUtils";
import { useImportHistory, useUndoImport, type CustomerImport } from "../importApi";
import { ImportFigures } from "./ImportFigures";
import { COUNT_KEYS, COUNT_ORDER, leftOut, STATUS_KEYS } from "./importLabels";
import { useImportFiles } from "./useImportFiles";

const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };

const STATE_KEYS = { undone: "customers.import.status.undone", running: STATUS_KEYS.running } as const;

/** Todas las importaciones de la empresa: quién, cuándo, en qué sucursal y qué pasó con cada fila. */
export function ImportHistoryView({ onResume }: { onResume: (item: CustomerImport) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const history = useImportHistory();
  const undo = useUndoImport();
  const [asking, setAsking] = React.useState<CustomerImport | null>(null);
  return (
    <div className="space-y-3" data-testid="customer-import-history">
      <QueryBoundary query={history} skeleton="list">
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState icon="upload" title={t("customers.import.historyEmpty")} description={t("customers.import.historyEmptyHint")} />
          ) : (
            <>
              <Text variant="muted">{t("customers.import.historyTotal", { count: data.totals.imports, imports: formatNumber(data.totals.imports) })}</Text>
              {/* Con una sola, el total repetiría la fila. */}
              {data.totals.imports > 1 && <ImportFigures counts={data.totals} />}
              <ListItemGroup>
                {data.items.map((item) => (
                  <HistoryRow key={item.id} item={item} onResume={onResume} onUndo={() => setAsking(item)} />
                ))}
              </ListItemGroup>
            </>
          )
        }
      </QueryBoundary>
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        variant="destructive"
        title={t("customers.import.undoTitle")}
        description={t("customers.import.undoHint")}
        confirmLabel={t("customers.import.undoShort")}
        loading={undo.isPending}
        onConfirm={() =>
          asking &&
          undo.mutate(asking.id, {
            onSuccess: (result) => {
              toast.success(t("customers.import.undone", { count: result.removed }), { description: result.kept > 0 ? t("customers.import.undoneKept", { count: result.kept }) : undefined });
              setAsking(null);
            },
            onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
          })
        }
      />
    </div>
  );
}

function HistoryRow({ item, onResume, onUndo }: { item: CustomerImport; onResume: (item: CustomerImport) => void; onUndo: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const files = useImportFiles();
  const counts = COUNT_ORDER.filter((key) => key === "inserted" || item[key] > 0).map((key) => `${t(COUNT_KEYS[key])}: ${formatNumber(item[key])}`);
  const origin = [branchName(item.branchId), item.by, formatDate(new Date(item.createdAt), DAY_TIME)].join(" · ");
  const state = item.undone ? "undone" : item.status === "running" ? "running" : "finished";
  const actions = [
    item.status === "running" && { id: "resume", label: t("customers.import.resume"), onSelect: () => onResume(item) },
    leftOut(item) > 0 && { id: "report", label: t("customers.import.report"), onSelect: () => files.report(item.id) },
    item.inserted > 0 && !item.undone && { id: "undo", label: t("customers.import.undoShort"), tone: "danger" as const, onSelect: onUndo },
  ].filter((action) => action !== false);
  return (
    <ListItem
      title={item.fileName}
      description={
        <span className="block whitespace-normal">
          <span className="block">{counts.join(" · ")}</span>
          <span className="block">{origin}</span>
        </span>
      }
      // Terminar es lo normal: solo se marca la que quedó a medias o se deshizo.
      badge={state === "finished" ? undefined : <Badge variant={state === "undone" ? "neutral" : "warning"}>{t(STATE_KEYS[state])}</Badge>}
      actions={<RowActionsMenu rowLabel={item.fileName} actions={actions} />}
    />
  );
}
