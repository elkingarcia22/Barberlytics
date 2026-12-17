import { CircleDollarSign } from "@/icons/glyphs/CircleDollarSign";
import { UserX } from "@/icons/glyphs/UserX";
import { XCircle } from "@/icons/glyphs/XCircle";
import { useNavigate } from "react-router";
import { AttentionCenter } from "@/components/feedback";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import type { AppointmentStatus, MetricsBusiness } from "../types";

interface MetricsAlertsProps {
  data: MetricsBusiness;
}

const ALERTS: readonly {
  status: AppointmentStatus;
  labelKey: AppMessageKey;
  hintKey: AppMessageKey;
  icon: typeof UserX;
  tone: "brand" | "negative";
}[] = [
  { status: "pendingCollection", labelKey: "metrics.alert.pending", hintKey: "metrics.alert.pendingHint", icon: CircleDollarSign, tone: "brand" },
  { status: "cancelled", labelKey: "metrics.alert.cancelled", hintKey: "metrics.alert.cancelledHint", icon: XCircle, tone: "negative" },
  { status: "noShow", labelKey: "metrics.alert.noShow", hintKey: "metrics.alert.noShowHint", icon: UserX, tone: "negative" },
];

/**
 * Lo que del periodo pide una mano: cobros abiertos, cancelaciones y
 * no-shows. Cada aviso abre esas cuentas en Transacciones, filtradas por su
 * estado y por el mismo periodo; producción las dejaba como una cifra muda
 * en la leyenda de un anillo.
 */
export function MetricsAlerts({ data }: MetricsAlertsProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const countOf = (status: AppointmentStatus) => data.appointments.byStatus.find((row) => row.id === status)?.count ?? 0;

  // Las cuentas de ese periodo en Transacciones, filtradas: por cobrar, o canceladas o sin presentarse.
  const open = (status: AppointmentStatus) => {
    const params = new URLSearchParams({ fecha: data.period.from });
    if (data.period.granularity !== "day") params.set("periodo", data.period.granularity);
    if (status === "pendingCollection") params.set("estado", "open");
    else params.set("estadoCita", status === "noShow" ? "no_show" : "cancelled");
    navigate(`/transacciones?${params.toString()}`);
  };

  return (
    <AttentionCenter
      label={t("metrics.alert.aria")}
      calmTitle={t("metrics.alert.calmTitle")}
      calmDetail={t("metrics.alert.calmDetail")}
      topics={ALERTS.map((alert) => ({
        id: alert.status,
        icon: alert.icon,
        label: t(alert.labelKey),
        hint: t(alert.hintKey),
        count: countOf(alert.status),
        tone: alert.tone,
        // Sus casos viven en Transacciones, ya filtradas por el estado y el periodo.
        onOpen: () => open(alert.status),
      }))}
      data-testid="metrics-attention"
    />
  );
}
