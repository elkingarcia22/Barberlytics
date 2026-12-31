import { delay, http, HttpResponse, type DefaultBodyType } from "msw";
import { db } from "../db";
import { allows, forbidden, isBarber, sessionOf, unauthorized } from "../session";
import { mockLatency } from "../latency";
import { isClosedStatus } from "./seed";

/**
 * Lo que rodea al cobro en la caja (docs/API_CONTRACT.md, «Calendario»): si cada datáfono está en línea, lo que
 * contesta el datáfono al pasar la tarjeta y el enlace de pago con su comprobación.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
/** Lo que tarda el cliente en acercar la tarjeta. No es red: no se recorta en desarrollo, solo en las pruebas. */
const TERMINAL_MS = (import.meta as { env?: { MODE?: string } }).env?.MODE === "test" ? 50 : 2500;
/** En la demo el «Puesto 2» está apagado: así se ve cómo sale uno que no puede cobrar. */
const OFFLINE_DEVICE = "dev_puesto2";
/** En la demo el datáfono rechaza los cobros que terminan en 13 centavos. */
const DECLINED_CENTS = 13;

const asRecord = (body: unknown): Record<string, unknown> => (body && typeof body === "object" ? (body as Record<string, unknown>) : {});
const error = (status: number, code: string, message: string, extra: Record<string, unknown> = {}) => HttpResponse.json({ code, message, ...extra }, { status });

/** En línea: registrado, con su clave y encendido. */
const isOnline = (id: string): boolean => id !== OFFLINE_DEVICE && db.settings.lists.devices.some((device) => device.id === id && device.hasAuthKey === true);

/** Los datáfonos por los que pasa un cobro (el suyo y los de sus partes). */
function devicesOf(input: Record<string, unknown>): string[] {
  const parts = Array.isArray(input.parts) ? input.parts.map((part) => asRecord(part).deviceId) : [];
  return [input.deviceId, ...parts].filter((id): id is string => typeof id === "string" && id.length > 0);
}

/** La espera del datáfono, si alguno de los cobros pasa por uno. */
export async function waitForTerminal(inputs: readonly Record<string, unknown>[]): Promise<void> {
  if (inputs.some((input) => devicesOf(input).length > 0)) await delay(TERMINAL_MS);
}

/** La rechaza el datáfono (no que esté apagado): ese intento queda en la cuenta. */
export const isCardDeclined = (input: Record<string, unknown>, cardAmount: number): boolean => devicesOf(input).length > 0 && devicesOf(input).every(isOnline) && Math.round(cardAmount * 100) % 100 === DECLINED_CENTS;

/** Lo que contesta el datáfono: apagado, rechazada o nada si pasó. `cardAmount` es lo que va con tarjeta. */
export function terminalProblem(input: Record<string, unknown>, cardAmount: number): Response | null {
  const devices = devicesOf(input);
  if (devices.length === 0) return null;
  if (devices.some((id) => !isOnline(id))) return error(422, "validation", "Ese datáfono está fuera de línea. Elige otro.", { details: { reason: "device_offline" } });
  if (isCardDeclined(input, cardAmount)) return error(422, "validation", "El datáfono rechazó la tarjeta. No se cobró nada.", { details: { reason: "card_declined" } });
  return null;
}

interface MockPaymentLink {
  token: string;
  appointmentId: string;
  amount: number;
  checks: number;
}

const links = new Map<string, MockPaymentLink>();
const viewOf = ({ token, amount }: MockPaymentLink) => ({ token, amount, url: `https://pagar.barberlytics.com/${token}` });

export const paymentHandlers = [
  http.get(`${BASE}/devices/status`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!sessionOf(request)) return unauthorized();
    return HttpResponse.json({ items: db.settings.lists.devices.map((device) => ({ id: device.id, online: isOnline(device.id) })) });
  }),

  // El mismo monto de la misma cita devuelve el mismo enlace: pedirlo dos veces no deja dos cobros abiertos.
  http.post(`${BASE}/appointments/:id/payment-link`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!allows(session, "appointments", "edit")) return forbidden("Tu rol no cambia citas.");
    const appointment = db.calendar.appointments.find((item) => item.id === params.id);
    if (!appointment) return error(404, "not_found", "Esa cita no existe.");
    if (isBarber(session) && appointment.barberId !== session.memberId) return forbidden("Solo cobras tus citas.");
    if (isClosedStatus(appointment.status)) return error(409, "conflict", "Esta cita ya está cerrada.");
    const amount = Math.round(Number(asRecord((await request.json().catch(() => ({}))) as DefaultBodyType).amount) * 100) / 100;
    if (!(amount > 0)) return error(422, "validation", "Di cuánto se cobra con el enlace.", { fields: { amount: ["Escribe un monto mayor que cero."] } });
    const known = [...links.values()].find((item) => item.appointmentId === appointment.id && item.amount === amount && item.checks < 2);
    const link = known ?? { token: `pay_${Math.random().toString(36).slice(2, 12)}`, appointmentId: appointment.id, amount, checks: 0 };
    links.set(link.token, link);
    return HttpResponse.json(viewOf(link), { status: known ? 200 : 201 });
  }),

  // En la demo nadie paga de verdad: la primera vez dice que falta y la segunda, que ya pagó.
  http.get(`${BASE}/payment-links/:token`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!sessionOf(request)) return unauthorized();
    const link = links.get(String(params.token));
    if (!link) return error(404, "not_found", "Ese enlace de pago no existe.");
    const checked = { ...link, checks: link.checks + 1 };
    links.set(link.token, checked);
    return HttpResponse.json({ ...viewOf(checked), status: checked.checks >= 2 ? "paid" : "pending" });
  }),
];
