import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { UploadProgress, UploadZone } from "@/components/upload";
import { describeError } from "@/lib/api";
import { analyzeSales, SALES_IMPORT_ACCEPT, SALES_IMPORT_MAX_MB, SALES_IMPORT_MAX_ROWS, type SalesImport } from "./salesImportApi";

const READING_KEYS: readonly AppMessageKey[] = ["transactions.import.reading.upload", "transactions.import.reading.rows", "transactions.import.reading.table", "transactions.import.reading.columns", "transactions.import.reading.sales"];
const READING_STEP_MS = 1_800;

/** El primer paso: subir el archivo. */
export function SalesFileStep({ branchId, onReady }: { branchId: string; onReady: (item: SalesImport) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [reading, setReading] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string>();

  const pick = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    setError(undefined);
    setReading(file.name);
    try {
      onReady(await analyzeSales(file, branchId));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
    } finally {
      setReading(null);
    }
  };

  return (
    <div data-testid="sales-import">
      {reading ? (
        <ReadingFile name={reading} />
      ) : (
        <UploadZone accept={SALES_IMPORT_ACCEPT} maxSizeMB={SALES_IMPORT_MAX_MB} onChange={(picked) => void pick(picked[0])} error={error} description={t("transactions.import.limits", { mb: SALES_IMPORT_MAX_MB, rows: formatNumber(SALES_IMPORT_MAX_ROWS) })} />
      )}
    </div>
  );
}

/** Mientras lee: un archivo grande tarda, y cada tanto se dice en qué va. */
function ReadingFile({ name }: { name: string }) {
  const t = useAppT();
  const [step, setStep] = React.useState(0);
  React.useEffect(() => {
    const timer = window.setInterval(() => setStep((current) => Math.min(current + 1, READING_KEYS.length - 1)), READING_STEP_MS);
    return () => window.clearInterval(timer);
  }, []);
  return <UploadProgress status="validating" value={100} showValue={false} label={t(READING_KEYS[step])} description={name} />;
}
