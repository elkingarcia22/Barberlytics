import type { SessionStatus } from "~/session/SessionProvider";

/**
 * Dónde se ve Clipper. Todavía contesta y «aplica» un motor de ejemplo, así que solo sale en las piezas de la doc:
 * en una sesión de verdad diría «Aplicado» sin haber cambiado nada. Cuando `AgentProvider` hable con el servidor,
 * esto pasa a `true` para quien haya entrado y la pestaña vuelve al centro. Ese día vuelve también el micrófono, que hoy
 * la app instalada no pide: los pasos están en `docs/movil/PUBLICAR.md`.
 */
export const isClipperReady = (status: SessionStatus): boolean => status === "demo";
