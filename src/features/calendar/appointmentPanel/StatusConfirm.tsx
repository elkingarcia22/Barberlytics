import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PopoverDescription, PopoverHeader, PopoverTitle } from "@/components/ui/popover";
import { useVoidPayment } from "../queries";
import type { AppointmentModel } from "./useAppointmentModel";
import { toastError } from "@/lib/query";
import { pendingPrepaid } from "../checkoutMath";
import { prepaidHint } from "./prepaidHint";
import type { ModelContext } from "../calendarModel";
import type { PrepaidDecision } from "../types";

/**
 * Confirmar que se cancela la cita o que no asistió, en un popover junto al
 * botón que lo pidió: un modal encima del panel lateral queda mal. Al
 * confirmar se corre la acción; el panel pasa a la vista de la cita cerrada.
 */

export type ClosingAction = "noShow" | "cancel";

/** Lo que pide confirmar en un popover: título, consecuencia, «Volver» y la acción en rojo. */
export function ConfirmContent({ title, hint, confirmLabel, onConfirm, onClose, testId = "panel-confirm" }: { title: string; hint: string; confirmLabel: string; onConfirm: () => void; onClose: () => void; testId?: string }) {
  const t = useAppT();
  return (
    <div className="flex flex-col gap-3" data-testid={testId}>
      <PopoverHeader>
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>{hint}</PopoverDescription>
      </PopoverHeader>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          {t("calendar.cancel.keep")}
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          data-testid={`${testId}-yes`}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}

/** Devolver o no lo pagado por adelantado: dos salidas claras y «Volver», que no hace nada. */
export function PrepaidChoice({ title, hint, refundLabel, keepLabel, onChoose, onClose }: { title: string; hint: string; refundLabel: string; keepLabel: string; onChoose: (decision: PrepaidDecision) => void; onClose: () => void }) {
  const t = useAppT();
  const choose = (decision: PrepaidDecision) => {
    onChoose(decision);
    onClose();
  };
  return (
    <div className="flex flex-col gap-3" data-testid="panel-prepaid-choice">
      <PopoverHeader>
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>{hint}</PopoverDescription>
      </PopoverHeader>
      <div className="flex flex-col gap-2">
        <Button variant="destructive" size="sm" onClick={() => choose("refund")} data-testid="panel-prepaid-refund">
          {refundLabel}
        </Button>
        <Button variant="outline" size="sm" onClick={() => choose("keep")} data-testid="panel-prepaid-keep">
          {keepLabel}
        </Button>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t("calendar.cancel.keep")}
        </Button>
      </div>
    </div>
  );
}

export function StatusConfirmContent({ model, ctx, action, onClose }: { model: AppointmentModel; ctx: ModelContext; action: ClosingAction; onClose: () => void }) {
  const t = useAppT();
  const cancel = action === "cancel";
  const prepaid = cancel ? pendingPrepaid(model.appointment) : 0;
  // Con dinero de por medio, cancelar pregunta qué pasa con él. El barbero cancela y la caja lo decide después.
  if (prepaid > 0 && (ctx.access?.canDecidePrepaid ?? true)) {
    return (
      <PrepaidChoice
        title={t("calendar.cancel.title", { name: model.attendee })}
        hint={prepaidHint(model.appointment, ctx)}
        refundLabel={t("calendar.prepaid.cancelRefund")}
        keepLabel={t("calendar.prepaid.cancelKeep")}
        onChoose={(decision) => model.run("cancel", decision)}
        onClose={onClose}
      />
    );
  }
  return (
    <ConfirmContent
      title={t(cancel ? "calendar.cancel.title" : "calendar.noShow.title", { name: model.attendee })}
      hint={prepaid > 0 ? t("calendar.prepaid.hintBarber", { amount: ctx.formatMoney(prepaid) }) : t(cancel ? "calendar.cancel.hint" : "calendar.noShow.hint")}
      confirmLabel={t(cancel ? "calendar.cancel.confirm" : "calendar.noShow.confirm")}
      onConfirm={() => model.run(action)}
      onClose={onClose}
    />
  );
}

/** Borrar la venta (se cobró por error): pide el motivo y deja la cita sin pago para cobrarla bien. */
export function VoidSaleContent({ model, onClose }: { model: AppointmentModel; onClose: () => void }) {
  const t = useAppT();
  const voidPayment = useVoidPayment();
  const [reason, setReason] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  // El menú que lo abrió devuelve el foco a su botón al cerrarse: el campo lo toma un momento después.
  React.useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="flex flex-col gap-3" data-testid="panel-void">
      <PopoverHeader>
        <PopoverTitle>{t("calendar.void.title")}</PopoverTitle>
        <PopoverDescription>{t("calendar.void.hint")}</PopoverDescription>
      </PopoverHeader>
      <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder={t("calendar.void.reason")} aria-label={t("calendar.void.reason")} ref={inputRef} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          {t("calendar.cancel.keep")}
        </Button>
        <Button
          variant="destructive"
          size="sm"
          disabled={reason.trim().length < 3 || voidPayment.isPending}
          onClick={() =>
            voidPayment.mutate(
              { id: model.appointment.id, reason: reason.trim() },
              {
                onSuccess: () => {
                  toast.success(t("calendar.void.done"), { description: t("calendar.void.doneHint") });
                  onClose();
                },
                onError: toastError,
              }
            )
          }
          data-testid="panel-void-yes"
        >
          {t("calendar.void.action")}
        </Button>
      </div>
    </div>
  );
}
