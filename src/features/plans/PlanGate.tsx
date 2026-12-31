import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ModalShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { usePlanState } from "./plansApi";

export interface PlanGateProps {
  isOwner: boolean;
  onLogout: () => void;
}

/**
 * Con el plan vencido (o sin pagar todavía) la plataforma no se usa: el dueño va a renovarlo y los demás saben a quién
 * pedírselo. No se cierra tocando fuera.
 */
export function PlanGate({ isOwner, onLogout }: PlanGateProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const state = usePlanState().data;
  if (state?.status !== "expired" && state?.status !== "unpaid") return null;
  const isUnpaid = state.status === "unpaid";
  return (
    <ModalShell
      open
      onOpenChange={() => undefined}
      size="sm"
      title={t(isUnpaid ? "plan.gate.unpaid" : "plan.gate.expired")}
      description={t(isOwner ? (isUnpaid ? "plan.gate.unpaidHint" : "plan.gate.expiredHint") : "plan.gate.askOwner")}
      actions={
        <>
          <Button variant="outline" onClick={onLogout}>
            {t("plan.gate.logout")}
          </Button>
          {isOwner && (
            <Button onClick={() => navigate("/planes")} data-testid="plan-renew">
              {t(isUnpaid ? "plan.gate.pay" : "plan.gate.renew")}
            </Button>
          )}
        </>
      }
    >
      <Text variant="muted" data-testid="plan-gate">
        {t("plan.gate.safe")}
      </Text>
    </ModalShell>
  );
}
