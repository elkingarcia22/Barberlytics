import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { Copy } from "@/icons/glyphs/Copy";
import { copyText } from "@/lib/copyText";
import { errorReport } from "@/lib/errorReport";

/** «Copiar informe»: el detalle técnico al portapapeles, para mandárselo a soporte. */
export function CopyReportButton({ error }: { error?: unknown }) {
  const t = useAppT();
  const copy = async () => {
    if (await copyText(errorReport(error))) toast.success(t("pages.error.copied"));
    else toast.error(t("pages.error.copyFailed"));
  };
  return (
    <Button type="button" variant="ghost" size="sm" onClick={() => void copy()} data-testid="copy-report">
      <Copy />
      {t("pages.error.copy")}
    </Button>
  );
}
