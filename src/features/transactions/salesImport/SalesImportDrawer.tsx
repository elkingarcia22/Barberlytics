import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Stepper } from "@/components/navigation/Stepper";
import { DrawerShell } from "@/components/overlays";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useBranches } from "@/features/branches";
import { History } from "@/icons/glyphs/History";
import { SalesColumnsStep } from "./SalesColumnsStep";
import { SalesFileStep } from "./SalesFileStep";
import { SalesLoadStep } from "./SalesLoadStep";
import { SalesOptionsStep } from "./SalesOptionsStep";
import { SalesReviewStep } from "./SalesReviewStep";
import type { SalesImport, SalesMappingResult } from "./salesImportApi";
import { SALES_STEPS, type SalesImportStep } from "./salesImportLabels";

export interface SalesImportDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchId: string;
  formatMoney: (value: number) => string;
  /** Lleva la lista a las ventas que acaban de entrar. */
  onShowImported: (from: string, to: string) => void;
}

/**
 * Traer las ventas de otro sistema: se sube el Excel o el CSV, se dice qué columna es cada dato, se decide qué hacer
 * con lo que no coincide, se revisa sin guardar y se carga por tandas. Entran como ventas de antes: se ven en la lista
 * con su marca y cuentan para el nivel del cliente, pero no suman al día ni a la nómina.
 */
export function SalesImportDrawer({ open, onOpenChange, branchId, formatMoney, onShowImported }: SalesImportDrawerProps) {
  const t = useAppT();
  const branch = useBranches().find((item) => item.id === branchId);
  const running = React.useRef(false);
  const change = (next: boolean): void => {
    if (!next && running.current) toast.info(t("transactions.import.stopped"), { description: t("transactions.import.stoppedHint") });
    running.current = false;
    onOpenChange(next);
  };
  const setRunning = React.useCallback((value: boolean) => {
    running.current = value;
  }, []);
  const finish = (item: SalesImport): void => {
    change(false);
    if (item.from && item.to) onShowImported(item.from, item.to);
  };
  return (
    <DrawerShell open={open} onOpenChange={change} size="lg" compactAs="full" title={t("transactions.import.title")} description={t("transactions.import.description", { branch: branch?.name ?? "" })}>
      {open && <ImportBody branchId={branchId} formatMoney={formatMoney} onRunning={setRunning} onClose={finish} />}
    </DrawerShell>
  );
}

interface Progress {
  step: SalesImportStep;
  item: SalesImport | null;
  mapping: SalesMappingResult | null;
}
const START: Progress = { step: "file", item: null, mapping: null };

interface ImportBodyProps {
  branchId: string;
  formatMoney: (value: number) => string;
  onRunning: (running: boolean) => void;
  onClose: (item: SalesImport) => void;
}

function ImportBody({ branchId, formatMoney, onRunning, onClose }: ImportBodyProps) {
  const t = useAppT();
  const [{ step, item, mapping }, setProgress] = React.useState<Progress>(START);
  const go = (next: Partial<Progress>): void => setProgress((current) => ({ ...current, ...next }));
  // Cada paso se lee desde arriba: el cajón conserva el desplazamiento del anterior.
  const top = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    top.current?.scrollIntoView?.({ block: "start" });
  }, [step]);
  const restart = (): void => setProgress(START);
  return (
    <div ref={top} className="scroll-mt-4 space-y-5">
      <Stepper size="sm" steps={SALES_STEPS.map((id) => ({ id, label: t(`transactions.import.step.${id}`) }))} current={SALES_STEPS.indexOf(step)} />
      <Alert data-testid="sales-import-notice">
        <History aria-hidden />
        <AlertTitle>{t("transactions.import.notice")}</AlertTitle>
        <AlertDescription>{t("transactions.import.noticeHint")}</AlertDescription>
      </Alert>
      {step === "file" && <SalesFileStep branchId={branchId} onReady={(ready) => go({ step: "columns", item: ready })} />}
      {step === "columns" && item && <SalesColumnsStep item={item} onBack={restart} onDone={(result) => go({ step: "options", item: result.import, mapping: result })} />}
      {step === "options" && mapping && item && <SalesOptionsStep mapping={{ ...mapping, import: item }} onBack={() => go({ step: "columns" })} onDone={(saved) => go({ step: "review", item: saved })} />}
      {step === "review" && item && <SalesReviewStep item={item} formatMoney={formatMoney} onBack={() => go({ step: "options" })} onRun={() => go({ step: "load" })} />}
      {step === "load" && item && <SalesLoadStep item={item} onRunning={onRunning} onAgain={restart} onClose={onClose} />}
    </div>
  );
}
