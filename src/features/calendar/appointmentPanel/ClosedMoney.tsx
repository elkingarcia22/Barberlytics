import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelBox, PanelQuestion } from "@/components/panel";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ONLINE_METHOD_KEYS, REFUND_TO_KEYS } from "@/features/transactions/types";
import { toastError } from "@/lib/query";
import type { ModelContext } from "../calendarModel";
import { pendingPrepaid } from "../checkoutMath";
import { useUpdateAppointment } from "../queries";
import type { Appointment, PrepaidDecision } from "../types";
import { Fact } from "./ClientPage";
import { prepaidHint } from "./prepaidHint";
import { PrepaidChoice } from "./StatusConfirm";

const WHEN: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

/**
 * El dinero de una cita que no se atendió: lo que se pagó por adelantado (con
 * qué, su referencia y cuándo) y qué se decidió con ello. Si al cancelar quedó
 * sin decidir (la canceló un barbero), la caja lo decide aquí. Sin pago, nada.
 */
export function ClosedMoney({ appointment, ctx }: { appointment: Appointment; ctx: ModelContext }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { online, refunds = [], depositRequest, prepaidKept } = appointment;
  const paid = online ? online.paid + online.tip : 0;
  if (paid <= 0 && refunds.length === 0) return null;
  const canDecide = appointment.status === "cancelled" && pendingPrepaid(appointment) > 0 && (ctx.access?.canDecidePrepaid ?? true);
  // El anticipo guarda cuándo se pagó; lo de la reserva en línea se paga al reservar.
  const paidAt = depositRequest?.status === "paid" && depositRequest.paidAt ? depositRequest.paidAt : appointment.createdAt;
  const methodKey = online ? ONLINE_METHOD_KEYS[online.method] : undefined;
  return (
    <PanelQuestion title={t("calendar.panel.closedMoney.title")}>
      <PanelBox className="gap-0 px-4 py-2" data-testid="panel-closed-money">
        {online && paid > 0 && (
          <>
            <Fact label={t("calendar.panel.closedMoney.paid")} value={ctx.formatMoney(paid)} />
            {methodKey && <Fact label={t("calendar.panel.closedMoney.method")} value={t(methodKey)} />}
            <Fact label={t("calendar.panel.closedMoney.reference")} value={online.reservation} verbatim />
            <Fact label={t("calendar.panel.closedMoney.date")} value={formatDate(new Date(paidAt), WHEN)} />
          </>
        )}
        {refunds.map((refund) => (
          <div key={refund.id} className="flex flex-col">
            <Fact label={t("calendar.panel.closedMoney.refunded")} value={ctx.formatMoney(refund.amount)} />
            <Text size="ui" tone="muted" className="pb-1.5">
              {`${t(REFUND_TO_KEYS[refund.to])} · ${formatDate(new Date(refund.at), WHEN)}`}
            </Text>
          </div>
        ))}
        {prepaidKept && (
          <div className="flex flex-col">
            <Fact label={t("calendar.panel.closedMoney.kept")} value={ctx.formatMoney(prepaidKept.amount)} />
            <Text size="ui" tone="muted" className="pb-1.5">
              {`${prepaidKept.by} · ${formatDate(new Date(prepaidKept.at), WHEN)}`}
            </Text>
          </div>
        )}
        {refunds.length === 0 && !prepaidKept && (
          <Text size="sm" tone="muted" className="py-1.5">
            {t("calendar.panel.closedMoney.none")}
          </Text>
        )}
        {canDecide && <DecidePrepaid appointment={appointment} ctx={ctx} />}
      </PanelBox>
    </PanelQuestion>
  );
}

/** Resolver después lo que quedó sin decidir al cancelar. */
function DecidePrepaid({ appointment, ctx }: { appointment: Appointment; ctx: ModelContext }) {
  const t = useAppT();
  const update = useUpdateAppointment();
  const [open, setOpen] = React.useState(false);
  const decide = (prepaid: PrepaidDecision) => {
    const amount = ctx.formatMoney(pendingPrepaid(appointment));
    update.mutate(
      { id: appointment.id, patch: { prepaid } },
      { onSuccess: () => toast.success(t(prepaid === "refund" ? "calendar.prepaid.refunded" : "calendar.prepaid.kept", { amount })), onError: toastError }
    );
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="my-1.5" disabled={update.isPending} data-testid="panel-prepaid-decide">
          {t("calendar.prepaid.decide")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <PrepaidChoice title={t("calendar.prepaid.title")} hint={prepaidHint(appointment, ctx)} refundLabel={t("calendar.prepaid.refund")} keepLabel={t("calendar.prepaid.keep")} onChoose={decide} onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
