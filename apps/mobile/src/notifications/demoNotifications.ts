import type { AppNotification } from "@/features/notifications/notificationModel";

/** Las piezas se enseñan en la doc sin servidor: estos son sus avisos. */
export const DEMO_NOTIFICATIONS: readonly AppNotification[] = [
  { id: "demo-1", kind: "onlineBooking", at: "2026-12-28T15:10:00", href: "/calendario", tone: "info", params: { client: "Mateo Vargas", day: "2026-12-29", time: "15:30" }, read: false },
  { id: "demo-2", kind: "cancelled", at: "2026-12-28T11:40:00", href: "/calendario", tone: "warning", params: { client: "Iván Castro", day: "2026-12-28", time: "18:30" }, read: true },
];
