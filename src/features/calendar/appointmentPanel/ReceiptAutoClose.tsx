import * as React from "react";
import { useAppT } from "@/app/i18n";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

/** Cuánto se queda a la vista el recibo recién cobrado. */
export const AUTO_CLOSE_SECONDS = 30;

export interface ReceiptAutoCloseProps {
  onClose: () => void;
  /** Dejarlo abierto: la cuenta no vuelve a empezar. */
  onKeep: () => void;
}

/**
 * Recién cobrada, el recibo se cierra solo para dejar libre la agenda: la barra dice cuánto falta y «Dejar abierto» lo
 * detiene. Solo existe mientras se ve el recibo: al ir a otra página del panel desaparece y al volver empieza de nuevo.
 */
export function ReceiptAutoClose({ onClose, onKeep }: ReceiptAutoCloseProps) {
  const t = useAppT();
  const [left, setLeft] = React.useState(AUTO_CLOSE_SECONDS);
  const close = React.useEffectEvent(onClose);

  React.useEffect(() => {
    const until = Date.now() + AUTO_CLOSE_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(next);
      if (next > 0) return;
      window.clearInterval(timer);
      close();
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-1.5" data-testid="receipt-auto-close">
      <div className="flex items-center justify-between gap-3">
        <Text size="sm" tone="secondary" tabular>
          {t("calendar.receipt.autoClose", { seconds: left })}
        </Text>
        <Button type="button" variant="ghost" size="sm" onClick={onKeep}>
          {t("calendar.receipt.keepOpen")}
        </Button>
      </div>
      <Progress aria-hidden value={(left / AUTO_CLOSE_SECONDS) * 100} className="h-1" />
    </div>
  );
}
