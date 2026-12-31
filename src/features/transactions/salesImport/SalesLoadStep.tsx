import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { UploadProgress } from "@/components/upload";
import { useChunkRun } from "@/lib/import/useChunkRun";
import { importSalesChunk, startSalesImport, useRefreshSales, type SalesImport } from "./salesImportApi";
import { SalesFigures } from "./SalesFigures";

interface SalesLoadStepProps {
  item: SalesImport;
  onRunning: (running: boolean) => void;
  onAgain: () => void;
  /** Cierra y, si entró algo, lleva la lista a esas fechas. */
  onClose: (item: SalesImport) => void;
}

/** La carga y su resumen. Si una tanda falla se queda aquí, con «Continuar»: no da por importado lo que no entró. */
export function SalesLoadStep({ item: initial, onRunning, onAgain, onClose }: SalesLoadStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const refresh = useRefreshSales();
  const { item, running, error, run, cancel } = useChunkRun(initial, { start: startSalesImport, chunk: importSalesChunk, onSettled: refresh });
  const isFinished = item.status === "finished";
  const percent = item.total === 0 ? 0 : Math.floor((item.processed / item.total) * 100);

  const start = React.useRef(run);
  React.useEffect(() => {
    // En el siguiente turno: en desarrollo React monta dos veces y la primera se descarta.
    const timer = window.setTimeout(() => start.current(), 0);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(() => onRunning(running), [running, onRunning]);

  const status = isFinished ? "success" : error ? "error" : running ? "uploading" : "idle";
  const label = isFinished ? t("transactions.import.done", { count: item.inserted, sales: formatNumber(item.inserted) }) : t(running ? "transactions.import.loading" : "transactions.import.paused");
  return (
    <div className="space-y-5" data-testid={isFinished ? "sales-import-done" : "sales-import-progress"}>
      <UploadProgress status={status} value={percent} label={label} error={error ?? undefined} description={`${item.fileName} · ${t("transactions.import.progress", { done: formatNumber(item.processed), total: formatNumber(item.total) })}`} />
      <SalesFigures
        figures={[
          { id: "inserted", value: item.inserted },
          { id: "newClients", value: item.newClients },
          { id: "duplicated", value: item.duplicated },
          { id: "invalid", value: item.invalid + item.skipped },
          ...(item.failed > 0 ? [{ id: "failed" as const, value: item.failed }] : []),
        ]}
      />
      {!isFinished && <Text variant="muted">{t(running ? "transactions.import.keepOpen" : "transactions.import.pausedHint")}</Text>}
      {error && !running && (
        <Alert variant="warning">
          <AlertDescription>{t("transactions.import.interrupted")}</AlertDescription>
        </Alert>
      )}
      <PanelFooter>
        <div className="flex justify-end gap-2">
          {running && (
            <Button variant="outline" onClick={cancel} data-testid="sales-import-cancel">
              {t("transactions.import.stop")}
            </Button>
          )}
          {isFinished && (
            <Button variant="outline" onClick={onAgain}>
              {t("transactions.import.again")}
            </Button>
          )}
          {!running && (
            <Button onClick={isFinished ? () => onClose(item) : run} data-testid={isFinished ? "sales-import-close" : "sales-import-continue"}>
              {t(isFinished ? "transactions.import.toList" : "transactions.import.resume")}
            </Button>
          )}
        </div>
      </PanelFooter>
    </div>
  );
}
