import { router } from "expo-router";

import type { Access } from "@/features/access/access";
import { openAppointment, openTimeOff, showInAgenda } from "~/agenda/agendaRoutes";
import { openCustomer } from "~/customers/customerRoutes";
import { WEB_URL } from "~/data/webUrl";
import { openMetrics } from "~/metrics/metricsRoutes";
import { openWeb } from "~/more/openWeb";
import { openRegister } from "~/register/registerRoutes";

/** El aviso trae la dirección de la web: aquí, la pantalla de la app que enseña lo mismo. `null` si la app no la tiene. */
export function notificationTarget(href: string, access: Access): (() => void) | null {
  const [path = "", search = ""] = href.split("?");
  const query = new Map(search.split("&").map((pair) => pair.split("=") as [string, string]));
  const [, root, id] = path.split("/");
  const date = query.get("fecha");
  const appointment = query.get("cita");
  if (root === "calendario") {
    if (appointment && date) return () => openAppointment(appointment, date);
    return date ? () => showInAgenda(date) : () => router.navigate("/agenda");
  }
  if (root === "clientes" && id) return () => openCustomer(access, id, { withAnchor: true });
  if (path === "/usuarios/ausencias") return openTimeOff;
  if (root === "transacciones") return () => openRegister(access.role);
  if (root === "metricas") return openMetrics;
  if (root === "mi-pago") return () => router.navigate("/pago");
  return null;
}

/** La bandeja es una hoja: se cierra antes de abrir la pantalla. Lo que solo está en la web se abre encima, en el navegador. */
export function openNotification(href: string, title: string, access: Access): void {
  const open = notificationTarget(href, access);
  if (!open) return void openWeb(WEB_URL, href, title);
  if (router.canDismiss()) router.dismissAll();
  open();
}
