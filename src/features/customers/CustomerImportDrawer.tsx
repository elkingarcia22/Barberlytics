import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Stepper } from "@/components/navigation/Stepper";
import { ThemaTabs } from "@/components/navigation";
import { DrawerShell } from "@/components/overlays";
import { ImportColumnsStep, ImportCountryStep } from "./customerImport/ImportColumnsStep";
import { ImportFileStep } from "./customerImport/ImportFileStep";
import { ImportHistoryView } from "./customerImport/ImportHistoryView";
import { ImportLoadStep } from "./customerImport/ImportLoadStep";
import { ImportReviewStep } from "./customerImport/ImportReviewStep";
import { STEP_INDEX, stepOfStatus, type ImportStep } from "./customerImport/importLabels";
import type { CustomerImport, ImportMappingResult } from "./importApi";

export interface CustomerImportDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: string;
}

/**
 * Traer los clientes de otro software sin pedírselos a soporte: se sube el Excel o el CSV, se revisa qué columna es
 * cada dato (se adivina sola), se ve qué no entra y por qué, y se importa por tandas. Cada paso queda guardado: se
 * puede cerrar y seguir después. Lo importado se puede deshacer.
 */
export function CustomerImportDrawer({ open, onOpenChange, branchId }: CustomerImportDrawerProps) {
  const t = useAppT();
  const running = React.useRef(false);
  const change = (next: boolean): void => {
    if (!next && running.current) toast.info(t("customers.import.paused"), { description: t("customers.import.pausedHint") });
    running.current = false;
    onOpenChange(next);
  };
  const setRunning = React.useCallback((value: boolean) => {
    running.current = value;
  }, []);
  return (
    <DrawerShell open={open} onOpenChange={change} size="lg" compactAs="full" title={t("customers.import.title")} description={t("customers.import.description")}>
      {open && <ImportBody branchId={branchId} onRunning={setRunning} onClose={() => change(false)} />}
    </DrawerShell>
  );
}

interface Progress {
  step: ImportStep;
  item: CustomerImport | null;
  mapping: ImportMappingResult | null;
  /** Se tocó «Importar»: la carga empieza sola. Al retomar, no. */
  autoStart: boolean;
}
const START: Progress = { step: "file", item: null, mapping: null, autoStart: false };

function ImportBody({ branchId, onRunning, onClose }: { branchId: string; onRunning: (running: boolean) => void; onClose: () => void }) {
  const t = useAppT();
  const [view, setView] = React.useState<"import" | "history">("import");
  const [progress, setProgress] = React.useState<Progress>(START);
  const { step, item, mapping, autoStart } = progress;
  const go = (next: Partial<Progress>): void => setProgress((current) => ({ ...current, ...next }));
  const resume = (pending: CustomerImport): void => {
    setView("import");
    setProgress({ ...START, step: stepOfStatus(pending.status), item: pending });
  };
  const steps = [
    { id: "file", label: t("customers.import.step.file") },
    { id: "columns", label: t("customers.import.step.columns") },
    { id: "review", label: t("customers.import.step.review") },
    { id: "load", label: t("customers.import.step.load") },
  ];

  return (
    <div className="space-y-5">
      {step === "file" && (
        <ThemaTabs
          className="mb-0"
          activeTabId={view}
          onTabChange={(id) => setView(id === "history" ? "history" : "import")}
          tabs={[
            { id: "import", label: t("customers.import.tab.import") },
            { id: "history", label: t("customers.import.tab.history") },
          ]}
        />
      )}
      {view === "history" ? (
        <ImportHistoryView onResume={resume} />
      ) : (
        <>
          <Stepper size="sm" steps={steps} current={STEP_INDEX[step]} />
          {step === "file" && <ImportFileStep branchId={branchId} onReady={(ready) => go({ step: "columns", item: ready })} onResume={resume} />}
          {step === "columns" && item && (
            <ImportColumnsStep
              item={item}
              onBack={() => setProgress(START)}
              onDone={(result) => go({ step: result.phones.withoutPrefix > 0 ? "country" : "review", item: result.import, mapping: result })}
            />
          )}
          {step === "country" && item && mapping && (
            <ImportCountryStep item={item} phones={mapping.phones} suggestedPrefix={mapping.suggestedPrefix} onBack={() => go({ step: "columns" })} onDone={(saved) => go({ step: "review", item: saved })} />
          )}
          {step === "review" && item && <ImportReviewStep item={item} onBack={() => go({ step: "columns" })} onRun={() => go({ step: "load", autoStart: true })} />}
          {step === "load" && item && <ImportLoadStep item={item} autoStart={autoStart} onRunning={onRunning} onAgain={() => setProgress(START)} onClose={onClose} />}
        </>
      )}
    </div>
  );
}
