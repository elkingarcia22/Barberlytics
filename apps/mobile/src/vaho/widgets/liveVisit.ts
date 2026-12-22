import type { LiveActivityFactory } from "expo-widgets";
import { Platform } from "react-native";

import { dismissNotice, notify } from "~/vaho/device/notifications";
import { tolerant } from "~/vaho/device/tolerant";

import { visitNotice, visitProps, type LiveVisit, type VisitActivityProps } from "./visitModel";

/**
 * live-activity (ola I, solo móvil): la cita en curso, a la vista sin abrir la app. Empieza cuando el
 * barbero toca «Empezar servicio», nunca sola. En iOS, pantalla bloqueada e isla; en Android, un aviso fijo.
 */
const load = tolerant<LiveActivityFactory<VisitActivityProps> | null>(() => (require("./visitActivity") as { default: LiveActivityFactory<VisitActivityProps> | null }).default);

const NOTICE_ID = "cita-en-curso";
const HREF = "/agenda";
/** «Listo para cobrar» se queda este rato y se va solo. */
const DONE_MS = 15 * 60_000;

/** Hay una a la vez: la app pudo cerrarse con una abierta, y empezar otra cierra la anterior. */
export async function startLiveVisit(visit: LiveVisit, accent: string): Promise<boolean> {
  if (Platform.OS === "android") return (await notify({ topic: "agenda", id: NOTICE_ID, ...visitNotice(visit), href: HREF, sticky: true })) !== null;
  try {
    const factory = load();
    if (!factory) return false;
    await Promise.all(factory.getInstances().map((activity) => activity.end("immediate")));
    factory.start(visitProps(visit, accent), `vaho://${HREF}`, visit.endsAt);
    return true;
  } catch {
    return false; // La persona las tiene apagadas en los ajustes: la cita sigue igual en la app.
  }
}

/** Cambió la hora de salida o la cita que sigue. */
export async function updateLiveVisit(visit: LiveVisit, accent: string): Promise<void> {
  if (Platform.OS === "android") {
    await notify({ topic: "agenda", id: NOTICE_ID, ...visitNotice(visit), href: HREF, sticky: true });
    return;
  }
  await Promise.all((load()?.getInstances() ?? []).map((activity) => activity.update(visitProps(visit, accent), visit.endsAt))).catch(() => undefined);
}

/** Terminó el servicio: queda «Listo para cobrar» un cuarto de hora. Ya cobrada, se quita enseguida. */
export async function endLiveVisit(visit: LiveVisit, accent: string, { paid = false }: { paid?: boolean } = {}): Promise<void> {
  if (Platform.OS === "android") {
    if (paid) await dismissNotice(NOTICE_ID);
    else await notify({ topic: "agenda", id: NOTICE_ID, ...visitNotice(visit, true), href: HREF });
    return;
  }
  const policy = paid ? "immediate" : { after: new Date(Date.now() + DONE_MS) };
  await Promise.all((load()?.getInstances() ?? []).map((activity) => activity.end(policy, visitProps(visit, accent, true)))).catch(() => undefined);
}
