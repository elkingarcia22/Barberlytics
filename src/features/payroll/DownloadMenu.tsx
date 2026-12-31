import { Download } from "@/icons/glyphs/Download";
import { FileSpreadsheet } from "@/icons/glyphs/FileSpreadsheet";
import { FileText } from "@/icons/glyphs/FileText";
import { Table2 } from "@/icons/glyphs/Table2";
import { useAppT } from "@/app/i18n";
import { downloadCsv, toCsv } from "@/lib/csv";
import { toastError } from "@/lib/query";
import { downloadXlsx } from "@/lib/xlsx";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ExportSheet } from "./payrollExport";

export interface DownloadMenuProps {
  /** Se arma al elegir el formato, con lo que hay en pantalla en ese momento. */
  sheet: () => ExportSheet;
  /** Abre la hoja para imprimir o guardar en PDF; sin él, no se ofrece PDF. */
  onPdf?: () => void;
  disabled?: boolean;
  testId: string;
}

/** «Descargar»: Excel, CSV y, si la hay, la hoja para guardar en PDF. */
export function DownloadMenu({ sheet, onPdf, disabled = false, testId }: DownloadMenuProps) {
  const t = useAppT();
  const saveCsv = () => {
    const { filename, header, rows } = sheet();
    downloadCsv(`${filename}.csv`, toCsv(header, rows));
  };
  const saveExcel = () => {
    const { filename, title, header, rows } = sheet();
    downloadXlsx(`${filename}.xlsx`, title, header, rows).catch((error: unknown) => toastError(error));
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled} data-testid={testId}>
          <Download /> {t("payroll.download")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={saveExcel} data-testid={`${testId}-xlsx`}>
          <FileSpreadsheet className="size-4" /> {t("payroll.download.excel")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={saveCsv} data-testid={`${testId}-csv`}>
          <Table2 className="size-4" /> {t("payroll.download.csv")}
        </DropdownMenuItem>
        {onPdf && (
          <DropdownMenuItem onSelect={onPdf} data-testid={`${testId}-pdf`}>
            <FileText className="size-4" /> {t("payroll.download.pdf")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
