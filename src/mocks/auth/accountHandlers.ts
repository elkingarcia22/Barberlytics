import { delay, http, HttpResponse } from "msw";
import { appointmentsOn } from "../calendar/handlers";
import { accountById, db, type MockTeamRole } from "../db";
import { mockLatency } from "../latency";
import { forbidden, isManager, sessionOf, unauthorized } from "../session";
import { liveUser, ownProfiles } from "../team/payoutSchedule";
import type { MockAccountState } from "./accountState";
import { companiesOf } from "./companies";

/** Lo de cada cuenta: idioma, agenda en otro calendario, avisos del navegador, perfil, empresa y contraseña de recepción. */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);
const LANGUAGES = ["es", "en", "fr"];
const DEVICE_ID = /^[\w-]{8,64}$/;
/** Sin letras ni números que se confunden al dictarla (0 y O, 1 y l). */
const PASSWORD_ALPHABET = "abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRTUVWXY234679";
const PASSWORD_LENGTH = 12;
const FEED_DAYS = 14;

const problem = (status: number, code: string, message: string) => HttpResponse.json({ code, message }, { status });
const bodyOf = async (request: Request): Promise<Record<string, unknown>> => ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

export function patchAccount(accountId: string, patch: MockAccountState): void {
  db.accounts = { ...db.accounts, byId: { ...db.accounts.byId, [accountId]: { ...db.accounts.byId[accountId], ...patch } } };
  db.persist();
}

function randomText(length: number, alphabet: string): string {
  const values = crypto.getRandomValues(new Uint32Array(length));
  return [...values].map((value) => alphabet[value % alphabet.length]).join("");
}

const feedUrl = (token: string): string => `https://calendario.barberlytics.example/${token}.ics`;
const feedOf = (accountId: string) => {
  const token = db.accounts.byId[accountId]?.calendarToken;
  return { connected: Boolean(token), url: token ? feedUrl(token) : null };
};

/** Quien atiende en una silla: el barbero, o quien administra y además es barbero. */
const attends = (accountId: string): boolean => {
  const memberId = accountById(accountId)?.user.memberId;
  const member = db.team.members.find((item) => item.id === memberId);
  return Boolean(member && (member.role === "barbero-comision" || member.role === "barbero-renta" || member.isAlsoBarber));
};

const stamp = (iso: string): string => iso.slice(0, 19).replace(/[-:]/g, "");
/** Suma minutos a una hora de la sucursal, sin pasar por la zona de este equipo. */
const plusMinutes = (iso: string, minutes: number): string => new Date(Date.parse(`${iso.slice(0, 19)}Z`) + minutes * 60_000).toISOString();

/** La agenda en iCalendar: hoy y las dos semanas que siguen, sin el celular de nadie. */
export function calendarFile(accountId: string, now = new Date()): string {
  const account = accountById(accountId);
  const member = db.team.members.find((item) => item.id === account?.user.memberId);
  const days = Array.from({ length: FEED_DAYS }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + index);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
  const events = (member?.branchIds ?? [])
    .flatMap((branchId) => days.flatMap((day) => appointmentsOn(branchId, day)))
    .filter((item) => item.barberId === member?.id && item.status !== "cancelled")
    .map((item) => {
      const client = db.calendar.clients.find((entry) => entry.id === item.clientId)?.name ?? "";
      return ["BEGIN:VEVENT", `UID:${item.id}@barberlytics`, `DTSTART:${stamp(item.start)}`, `DTEND:${stamp(plusMinutes(item.start, item.durationMin))}`, `SUMMARY:${client.replace(/([,;\\])/g, "\\$1")}`, "END:VEVENT"].join("\r\n");
    });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Barberlytics//Agenda//ES", ...events, "END:VCALENDAR"].join("\r\n");
}

/** Dueño o administrador sobre una ficha de recepción; si no, la respuesta que corresponde. */
function receptionAccess(request: Request, memberId: unknown) {
  const session = sessionOf(request);
  if (!session) return { denied: unauthorized() } as const;
  if (!isManager(session)) return { denied: forbidden("La contraseña de recepción la maneja el dueño o el administrador.") } as const;
  const member = db.team.members.find((item) => item.id === memberId);
  if (!member) return { denied: problem(404, "not_found", "Esa persona ya no está en el equipo.") } as const;
  if (member.role !== "recepcion") return { denied: problem(422, "validation_error", "Solo recepción puede entrar con contraseña.") } as const;
  return { session, member } as const;
}

function passwordStatus(memberId: string) {
  const saved = db.accounts.passwords[memberId];
  return { enabled: Boolean(saved), updatedAt: saved?.updatedAt ?? null, updatedBy: saved?.updatedBy ?? null };
}

export const accountHandlers = [
  http.put(`${BASE}/me/language`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const { language } = await bodyOf(request);
    if (typeof language !== "string" || !LANGUAGES.includes(language)) return problem(422, "validation_error", "Ese idioma no existe.");
    patchAccount(session.account.id, { language });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${BASE}/me/calendar-feed`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!attends(session.account.id)) return forbidden("Solo quien atiende tiene agenda propia.");
    return HttpResponse.json(feedOf(session.account.id));
  }),

  // Volver a crearlo cambia el enlace: el anterior deja de servir.
  http.post(`${BASE}/me/calendar-feed`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!attends(session.account.id)) return forbidden("Solo quien atiende tiene agenda propia.");
    patchAccount(session.account.id, { calendarToken: randomText(32, PASSWORD_ALPHABET) });
    return HttpResponse.json(feedOf(session.account.id), { status: 201 });
  }),

  http.delete(`${BASE}/me/calendar-feed`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    patchAccount(session.account.id, { calendarToken: undefined });
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE}/me/push-devices`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const { id } = await bodyOf(request);
    if (typeof id !== "string" || !DEVICE_ID.test(id)) return problem(422, "validation_error", "Falta el equipo.");
    const devices = db.accounts.byId[session.account.id]?.pushDevices ?? [];
    patchAccount(session.account.id, { pushDevices: [...devices.filter((item) => item !== id), id] });
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete(`${BASE}/me/push-devices/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const devices = db.accounts.byId[session.account.id]?.pushDevices ?? [];
    patchAccount(session.account.id, { pushDevices: devices.filter((item) => item !== params.id) });
    return new HttpResponse(null, { status: 204 });
  }),

  // Cambiar entre los perfiles propios (dueño que también atiende): no es «ver como», trabaja con ese rol.
  http.post(`${BASE}/me/profile`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const { role } = await bodyOf(request);
    if (!ownProfiles(session.account).includes(role as MockTeamRole)) return forbidden("Ese perfil no es tuyo.");
    patchAccount(session.account.id, { profile: role as MockTeamRole });
    return HttpResponse.json(liveUser(session.account));
  }),

  http.delete(`${BASE}/me/import-offer`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    patchAccount(session.account.id, { importOfferClosed: true });
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE}/me/company`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const { companyId } = await bodyOf(request);
    const company = companiesOf(session.account.id, session.teamRole).find((item) => item.id === companyId);
    if (!company) return problem(404, "not_found", "No trabajas en esa empresa.");
    patchAccount(session.account.id, { companyId: company.id });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${BASE}/team/members/:id/password`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = receptionAccess(request, params.id);
    return access.denied ?? HttpResponse.json(passwordStatus(access.member.id));
  }),

  // La contraseña sale una sola vez, en esta respuesta; generar otra anula la anterior.
  http.post(`${BASE}/team/members/:id/password`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = receptionAccess(request, params.id);
    if (access.denied) return access.denied;
    const value = randomText(PASSWORD_LENGTH, PASSWORD_ALPHABET);
    db.accounts = { ...db.accounts, passwords: { ...db.accounts.passwords, [access.member.id]: { value, updatedAt: new Date().toISOString(), updatedBy: access.session.account.user.name } } };
    db.persist();
    return HttpResponse.json({ ...passwordStatus(access.member.id), password: value }, { status: 201 });
  }),

  http.delete(`${BASE}/team/members/:id/password`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = receptionAccess(request, params.id);
    if (access.denied) return access.denied;
    db.accounts = { ...db.accounts, passwords: Object.fromEntries(Object.entries(db.accounts.passwords).filter(([id]) => id !== access.member.id)) };
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),
];
