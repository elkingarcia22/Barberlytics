import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { QueryBoundary } from "@/lib/query";
import { useReceiptLink } from "./receipt";

/** Los accesos del equipo al recibo público: abrirlo (y guardarlo en PDF) o copiar su enlace. */
export function ReceiptLinkActions({ accountId }: { accountId: string }) {
  const t = useAppT();
  const query = useReceiptLink(accountId);
  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("receipt.copied"));
    } catch {
      toast.error(t("receipt.copyFailed"));
    }
  };
  return (
    <QueryBoundary query={query} skeleton="list">
      {({ url }) => (
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={url} target="_blank" rel="noopener noreferrer" data-testid="receipt-open">
              <ThemaIcon name="download" size="xs" /> {t("receipt.open")}
            </a>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => void copy(url)} data-testid="receipt-copy">
            <ThemaIcon name="copy" size="xs" /> {t("receipt.copy")}
          </Button>
        </div>
      )}
    </QueryBoundary>
  );
}
