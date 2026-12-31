import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { importReport, importTemplate } from "../importApi";

function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Bajar la plantilla y el Excel con lo que no entró, en el idioma de quien lo pide. */
export function useImportFiles(): { downloading: boolean; template: () => void; report: (id: string) => void } {
  const t = useAppT();
  const { locale } = useLocale();
  const [downloading, setDownloading] = React.useState(false);
  const save = async (load: () => Promise<Blob>, fileName: string): Promise<void> => {
    setDownloading(true);
    try {
      saveBlob(await load(), fileName);
    } catch (error: unknown) {
      const { title, description } = describeError(error);
      toast.error(title, { description });
    } finally {
      setDownloading(false);
    }
  };
  return {
    downloading,
    template: () => void save(() => importTemplate(locale), t("customers.import.templateFile")),
    report: (id) => void save(() => importReport(id, locale), t("customers.import.reportFile")),
  };
}
