import { router } from "expo-router";

import type { AppointmentStatus } from "@/features/metrics/types";

/** Los temas de Métricas: cada uno, su pantalla. */
export const METRICS_TOPICS = { customers: "clientes", barbers: "barberos", marketing: "marketing", insights: "sugerencias" } as const;
export type MetricsTopic = keyof typeof METRICS_TOPICS;

export const topicFrom = (slug: string | undefined): MetricsTopic | null => (Object.keys(METRICS_TOPICS) as MetricsTopic[]).find((topic) => METRICS_TOPICS[topic] === slug) ?? null;

/** `withAnchor`: al llegar desde otra pestaña, «Atrás» lleva a «Más». */
export const openMetrics = (): void => router.navigate("/mas/metricas", { withAnchor: true });
export const openTopic = (topic: MetricsTopic): void => router.push({ pathname: "/mas/metricas/[tema]", params: { tema: METRICS_TOPICS[topic] } });

/** Los avisos de Métricas y cómo se llaman en la dirección de su lista. */
export const ALERT_STATUSES = { pendingCollection: "por-cobrar", noShow: "inasistencias", cancelled: "canceladas" } as const satisfies Partial<Record<AppointmentStatus, string>>;
export type AlertStatus = keyof typeof ALERT_STATUSES;

export const alertFrom = (slug: string | undefined): AlertStatus => (Object.keys(ALERT_STATUSES) as AlertStatus[]).find((status) => ALERT_STATUSES[status] === slug) ?? "pendingCollection";
/** Las citas del periodo que se está mirando, ya filtradas. */
export const openPeriodAppointments = (status: AlertStatus): void => router.push({ pathname: "/mas/metricas/citas", params: { estado: ALERT_STATUSES[status] } });
