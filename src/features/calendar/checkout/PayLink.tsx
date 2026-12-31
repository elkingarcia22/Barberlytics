import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Spinner } from "@/components/feedback/Spinner";
import { PanelBox } from "@/components/panel";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { QueryBoundary, toastError } from "@/lib/query";
import { SendToClient } from "../appointmentPanel/SendToClient";
import type { SendTarget } from "../appointmentPanel/sendTarget";
import type { ModelContext } from "../calendarModel";
import type { PayLinkRef } from "./payLines";
import { useCheckPayLink, usePayLink } from "./payments";

/** El enlace de pago del cobro: mandarlo o copiarlo y, ya compartido, comprobar si el cliente pagó. */

function CopyLink({ url, onCopied }: { url: string; onCopied?: () => void }) {
  const t = useAppT();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      toast.error(t("calendar.checkout.link.copyFailed"));
      return;
    }
    toast.success(t("calendar.checkout.link.copied"));
    onCopied?.();
  };
  return (
    <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => void copy()} data-testid="checkout-link-copy">
      <ThemaIcon name="copy" size="xs" /> {t("calendar.checkout.link.copy")}
    </Button>
  );
}

interface ShareLinkProps {
  appointmentId: string;
  amount: number;
  /** El nombre de pila del cliente, para el mensaje. */
  name: string;
  target: SendTarget | null;
  ctx: ModelContext;
  onShared: (link: PayLinkRef) => void;
}

/** Correo y SMS, como el recibo, o copiarlo para mandarlo por otro lado. Sin contacto, solo se copia. */
export function ShareLink({ appointmentId, amount, name, target, ctx, onShared }: ShareLinkProps) {
  const t = useAppT();
  const query = usePayLink(appointmentId, amount);
  const money = ctx.formatMoney(amount);
  const reachable = target && (target.email || target.phone) ? target : null;
  return (
    <PanelBox data-testid="checkout-link">
      <QueryBoundary query={query} skeleton="list">
        {(link) => (
          <div className="flex flex-col gap-4">
            {!reachable && (
              <Text size="sm" tone="muted">
                {t("calendar.checkout.link.noContact")}
              </Text>
            )}
            <CopyLink url={link.url} onCopied={() => onShared(link)} />
            {reachable && <SendToClient target={reachable} kind="payLink" lead={t("calendar.checkout.link.lead", { amount: money })} body={t("calendar.checkout.link.message", { name, amount: money, url: link.url })} onSent={() => onShared(link)} />}
          </div>
        )}
      </QueryBoundary>
    </PanelBox>
  );
}

/** El enlace ya salió: se comprueba con la pasarela si pagó. */
export function LinkWaiting({ link, text, onPaid }: { link: PayLinkRef; text: string; onPaid: () => void }) {
  const t = useAppT();
  const check = useCheckPayLink();
  const verify = async () => {
    try {
      const { status } = await check.mutateAsync(link.token);
      if (status === "paid") onPaid();
    } catch (error) {
      toastError(error);
    }
  };
  const unpaid = check.data?.status === "pending" && !check.isPending;
  return (
    <div className="flex flex-col gap-3" data-testid="checkout-link-waiting">
      <Alert variant={unpaid ? "warning" : "info"}>
        <ThemaIcon name="clock" />
        <AlertDescription>{unpaid ? t("calendar.checkout.link.unpaid") : text}</AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => void verify()} disabled={check.isPending} data-testid="checkout-link-check">
          {check.isPending ? <Spinner size="sm" /> : <ThemaIcon name="refresh" size="xs" />} {t("calendar.checkout.link.check")}
        </Button>
        <CopyLink url={link.url} />
      </div>
    </div>
  );
}
