import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { UploadProgress } from "@/components/upload";
import { FileDown } from "@/icons/glyphs/FileDown";
import { Undo2 } from "@/icons/glyphs/Undo2";
import { describeError } from "@/lib/api";
import { useUndoImport, type CustomerImport } from "../importApi";
import { ImportFigures } from "./ImportFigures";
import { leftOut } from "./importLabels";
import { useImportFiles } from "./useImportFiles";
import { useImportRun } from "./useImportRun";

interface ImportLoadStepProps {
  item: CustomerImport;
  /** Empieza sola: viene de «Importar». Al retomar espera a que se toque «Continuar». */
  autoStart: boolean;
  onRunning: (running: boolean) => void;
  onAgain: () => void;
  onClose: () => void;
}

/** La carga y su resultado: avanza por tandas, se puede parar y seguir, y al final se baja lo que no entró. */
export function ImportLoadStep({ item: initial, autoStart, onRunning, onAgain, onClose }: ImportLoadStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const files = useImportFiles();
  const undo = useUndoImport();
  const { item, running, error, run, cancel } = useImportRun(initial);
  const finished = item.status === "finished";
  const percent = item.total === 0 ? 0 : Math.floor((item.processed / item.total) * 100);

  const start = React.useRef({ run, autoStart });
  React.useEffect(() => {
    // En el siguiente turno: en desarrollo React monta dos veces y la primera se descarta.
    const timer = window.setTimeout(() => start.current.autoStart && start.current.run(), 0);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(() => onRunning(running), [running, onRunning]);

  const revert = (): void =>
    undo.mutate(item.id, {
      onSuccess: (result) => {
        toast.success(t("customers.import.undone", { count: result.removed }), { description: result.kept > 0 ? t("customers.import.undoneKept", { count: result.kept }) : undefined });
        onClose();
      },
      onError: (failure) => toast.error(describeError(failure).title, { description: describeError(failure).description }),
    });

  const status = finished ? "success" : error ? "error" : running ? "uploading" : "idle";
  const label = finished ? t("customers.import.done", { count: item.inserted, clients: formatNumber(item.inserted) }) : running ? t("customers.import.loading") : t("customers.import.paused");
  return (
    <div className="space-y-5" data-testid={finished ? "customer-import-done" : "customer-import-progress"}>
      <UploadProgress status={status} value={percent} label={label} error={error ?? undefined} description={`${item.fileName} · ${t("customers.import.progress", { done: formatNumber(item.processed), total: formatNumber(item.total) })}`} />
      <ImportFigures counts={item} />
      {!finished && <Text variant="muted">{t(running ? "customers.import.keepOpen" : "customers.import.pausedHint")}</Text>}
      {error && !running && (
        <Alert variant="warning">
          <AlertDescription>{t("customers.import.interrupted")}</AlertDescription>
        </Alert>
      )}
      {!running && (leftOut(item) > 0 || item.inserted > 0) && (
        <div className="flex flex-wrap gap-2">
          {leftOut(item) > 0 && (
            <Button variant="outline" size="sm" onClick={() => files.report(item.id)} disabled={files.downloading} data-testid="customer-import-report">
              <FileDown /> {t("customers.import.report")}
            </Button>
          )}
          {item.inserted > 0 && (
            <Button variant="outline" size="sm" onClick={revert} disabled={undo.isPending} data-testid="customer-import-undo">
              <Undo2 /> {t("customers.import.undo")}
            </Button>
          )}
        </div>
      )}
      <PanelFooter>
        <div className="flex justify-end gap-2">
          {running && (
            <Button variant="outline" onClick={cancel} data-testid="customer-import-cancel">
              {t("customers.import.stop")}
            </Button>
          )}
          {!running && (
            <Button variant="outline" onClick={onAgain} disabled={undo.isPending}>
              {t("customers.import.again")}
            </Button>
          )}
          {!running && (
            <Button onClick={finished ? onClose : run} disabled={undo.isPending} data-testid={finished ? "customer-import-close" : "customer-import-continue"}>
              {t(finished ? "customers.import.toList" : "customers.import.resume")}
            </Button>
          )}
        </div>
      </PanelFooter>
    </div>
  );
}
