import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { RowActionsMenu } from "@/components/data-display";
import { ConfirmDialog } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { UploadProgress, UploadZone } from "@/components/upload";
import { FileDown } from "@/icons/glyphs/FileDown";
import { describeError } from "@/lib/api";
import { analyzeImport, IMPORT_ACCEPT, IMPORT_MAX_MB, IMPORT_MAX_ROWS, useDiscardImport, useResumableImports, type CustomerImport } from "../importApi";
import { STATUS_KEYS } from "./importLabels";
import { useImportFiles } from "./useImportFiles";

const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

interface ImportFileStepProps {
  branchId: string;
  onReady: (item: CustomerImport) => void;
  onResume: (item: CustomerImport) => void;
}

/** El primer paso: subir el archivo, bajar la plantilla o seguir con una importación que quedó a medias. */
export function ImportFileStep({ branchId, onReady, onResume }: ImportFileStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const files = useImportFiles();
  const [reading, setReading] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string>();

  const pick = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    setError(undefined);
    setReading(file.name);
    try {
      onReady(await analyzeImport(file, branchId));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
    } finally {
      setReading(null);
    }
  };

  return (
    <div className="space-y-5" data-testid="customer-import">
      <PendingImports onResume={onResume} />
      {reading ? (
        <UploadProgress status="validating" value={100} showValue={false} label={t("customers.import.reading")} description={reading} />
      ) : (
        <UploadZone accept={IMPORT_ACCEPT} maxSizeMB={IMPORT_MAX_MB} onChange={(picked) => void pick(picked[0])} error={error} description={t("customers.import.limits", { mb: IMPORT_MAX_MB, rows: formatNumber(IMPORT_MAX_ROWS) })} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Text variant="muted">{t("customers.import.templateHint")}</Text>
        <Button variant="outline" size="sm" onClick={files.template} disabled={files.downloading} data-testid="customer-import-template">
          <FileDown /> {t("customers.import.template")}
        </Button>
      </div>
    </div>
  );
}

function PendingImports({ onResume }: { onResume: (item: CustomerImport) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const pending = useResumableImports();
  const discard = useDiscardImport();
  const [asking, setAsking] = React.useState<CustomerImport | null>(null);
  const items = pending.data?.items ?? [];
  if (items.length === 0) return null;
  return (
    <section aria-label={t("customers.import.pending")} className="space-y-2" data-testid="customer-import-pending">
      <Text variant="label">{t("customers.import.pending")}</Text>
      <ListItemGroup>
        {items.map((item) => (
          <ListItem
            key={item.id}
            size="sm"
            title={item.fileName}
            description={[
              formatDate(new Date(item.createdAt), DAY_TIME),
              item.status === "running" ? t("customers.import.progress", { done: formatNumber(item.processed), total: formatNumber(item.total) }) : t(STATUS_KEYS[item.status]),
            ].join(" · ")}
            actions={
              <RowActionsMenu
                rowLabel={item.fileName}
                actions={[
                  { id: "resume", label: t("customers.import.resume"), onSelect: () => onResume(item) },
                  // La que ya guardó clientes no se descarta: se sigue o se deshace desde el historial.
                  ...(item.status === "running" ? [] : [{ id: "discard", label: t("customers.import.discard"), tone: "danger" as const, onSelect: () => setAsking(item) }]),
                ]}
              />
            }
          />
        ))}
      </ListItemGroup>
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        variant="destructive"
        title={t("customers.import.discardTitle")}
        description={t("customers.import.discardHint", { name: asking?.fileName ?? "" })}
        confirmLabel={t("customers.import.discard")}
        loading={discard.isPending}
        onConfirm={() =>
          asking &&
          discard.mutate(asking.id, {
            onSuccess: () => setAsking(null),
            onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
          })
        }
      />
    </section>
  );
}
