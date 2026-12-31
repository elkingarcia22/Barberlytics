import { unpaidBefore } from "../transactions/handlers";
import { payablesOf } from "../expenses/payables";
import { delay, http, HttpResponse } from "msw";
import { AUDIENCE_OF_ROLE, eventOfNotification } from "@/features/settings/sections/notificationCatalog";
import { accountById, db } from "../db";
import { isManager, sessionOf } from "../session";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey, type MockAppointment } from "../calendar/seed";
import { cycleSettings, cycleWindow } from "../payroll/compute";
import { periodPayroll } from "../payroll/handlers";
import { stockLevel, stockStatus } from "../inventory/stock";
import { mockLatency } from "../latency";
import { ownProfiles } from "../team/payoutSchedule";

/**
 * La bandeja de avisos (docs/API_CONTRACT.md, «Avisos»). No hay tabla de avisos: salen de lo que ya
 * pasó en el sistema —una reserva en línea, una cancelación, un WhatsApp que no salió, una caja que
 * no cuadró— y cada rol ve solo los suyos. Lo leído se guarda por cuenta.
 *
 * El contrato aún no recibe el rol del equipo en la sesión: la app manda `role` y `memberId` (el
 * mismo criterio que usa para sus pantallas). El backend real lo sacará de la sesión.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);
const DAY_MS = 86_400_000;
const RECENT_DAYS = 7;
const MAX_ITEMS = 30;
/** Diferencia de caja a partir de la cual se avisa. */
const REGISTER_THRESHOLD = 1;
const LOW_RATING = 3;
/** Cuántos días atrás se avisan las cuentas sin cobrar y cuántos adelante los pagos por vencer. */
const UNPAID_NOTICE_DAYS = 14;
const PAYABLE_NOTICE_DAYS = 3;

type Role = "owner" | "admin" | "recepcion" | "barbero-comision" | "barbero-renta";
const ROLES: readonly Role[] = ["owner", "admin", "recepcion", "barbero-comision", "barbero-renta"];
const MANAGERS: readonly Role[] = ["owner", "admin"];
const FRONT: readonly Role[] = ["owner", "admin", "recepcion"];

export type NotificationKind = "onlineBooking" | "cancelled" | "noShow" | "whatsappFailed" | "whatsappReply" | "clientArrived" | "lowStock" | "outOfStock" | "registerDifference" | "registerOpen" | "payrollDue" | "payrollPaid" | "lowReview" | "absenceRequested" | "absenceDecided" | "waitlistJoined" | "rescheduled" | "newDevice" | "accessLocked" | "payrollApproved" | "payAdjustment" | "rentDue" | "payDispute" | "payDisputeAnswered" | "shiftRequested" | "shiftSwapAsked" | "shiftDecided" | "unpaidAccounts" | "payableDue" | "scheduleChanged";

export interface MockNotification {
  id: string;
  kind: NotificationKind;
  at: string;
  href: string;
  tone: "info" | "warning" | "negative" | "positive";
  /** Los datos para escribir el aviso en el idioma de quien lo lee. */
  params: Record<string, string | number>;
  /** Para quién es: roles y, si es de un barbero en particular, su ficha. */
  roles: readonly Role[];
  memberId?: string | null;
  /** Un aviso de la propia cuenta (seguridad): solo lo ve ella, sea cual sea su rol. */
  accountId?: string;
}

function requireAuth(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const accountId = token ? db.sessions.get(token) : undefined;
  return accountById(accountId) ?? null;
}

const clientName = (id: string) => db.calendar.clients.find((item) => item.id === id)?.name ?? "";
const timeOf = (iso: string) => iso.slice(11, 16);
const recent = (iso: string, now: Date) => now.getTime() - new Date(iso).getTime() <= RECENT_DAYS * DAY_MS && new Date(iso).getTime() <= now.getTime();
const lastEvent = (item: MockAppointment, event: string) => [...item.history].reverse().find((entry) => entry.event === event);

function appointmentEvents(branchId: string, now: Date): MockNotification[] {
  const items: MockNotification[] = [];
  // La agenda se genera por día al pedirla: se genera la misma ventana siempre para que la bandeja no cambie sola.
  for (let offset = -RECENT_DAYS; offset <= RECENT_DAYS; offset += 1) appointmentsOn(branchId, dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)));
  for (const item of db.calendar.appointments.filter((appointment) => appointment.branchId === branchId)) {
    const base = { client: clientName(item.clientId), day: item.start.slice(0, 10), time: timeOf(item.start) };
    const href = `/calendario?fecha=${item.start.slice(0, 10)}&cita=${item.id}`;
    if (item.source === "online" && recent(item.createdAt, now)) items.push({ id: `online:${item.id}`, kind: "onlineBooking", at: item.createdAt, href, tone: "info", params: base, roles: FRONT, memberId: item.barberId });
    const cancelled = item.status === "cancelled" ? lastEvent(item, "status:cancelled") : undefined;
    if (cancelled && recent(cancelled.at, now)) items.push({ id: `cancel:${item.id}`, kind: "cancelled", at: cancelled.at, href, tone: "warning", params: { ...base, by: cancelled.actor }, roles: FRONT, memberId: item.barberId });
    const noShow = item.status === "no_show" ? lastEvent(item, "status:no_show") : undefined;
    if (noShow && recent(noShow.at, now)) items.push({ id: `noshow:${item.id}`, kind: "noShow", at: noShow.at, href, tone: "warning", params: base, roles: FRONT, memberId: item.barberId });
    // La movieron de hora o de barbero: a recepción y al barbero (lo que movió el propio barbero ya lo sabe él).
    const moved = [...item.history].reverse().find((entry) => entry.event.startsWith("moved:"));
    if (moved && item.status === "scheduled" && recent(moved.at, now)) items.push({ id: `moved:${item.id}:${moved.id}`, kind: "rescheduled", at: moved.at, href, tone: "info", params: { ...base, by: moved.actor }, roles: [...FRONT, "barbero-comision", "barbero-renta"], memberId: item.barberId });
    // Marcó «Ya llegué» en el kiosco: a su barbero y a recepción (lo que marca recepción ya lo sabe recepción).
    const arrival = lastEvent(item, "status:arrived");
    if (arrival?.actor.startsWith("Kiosco") && recent(arrival.at, now)) items.push({ id: `arrived:${item.id}`, kind: "clientArrived", at: arrival.at, href, tone: "positive", params: base, roles: [...FRONT, "barbero-comision", "barbero-renta"], memberId: item.barberId });
  }
  for (const message of (db.booking.outbox ?? []).filter((entry) => entry.status === "failed")) {
    const appointment = db.calendar.appointments.find((entry) => entry.id === message.appointmentId);
    if (appointment && appointment.branchId !== branchId) continue;
    items.push({
      id: `wa:${message.id}`,
      kind: "whatsappFailed",
      at: message.sentAt ?? message.sendAt,
      href: appointment ? `/calendario?fecha=${appointment.start.slice(0, 10)}&cita=${appointment.id}` : `/clientes/${message.clientId}`,
      tone: "negative",
      // Con el celular y el mensaje: el aviso ofrece «Llamar» y «Reintentar».
      params: { client: clientName(message.clientId), error: message.error ?? "", phone: message.to ?? "", messageId: message.id },
      roles: FRONT,
    });
  }
  // Alguien se apuntó a la lista de espera (desde la reserva o recepción): a recepción, para ofrecerle un hueco.
  for (const entry of db.calendar.waitlist.filter((item) => item.branchId === branchId && recent(item.createdAt, now))) {
    const service = db.services.items.find((item) => item.id === entry.serviceId)?.name ?? "";
    const slot = entry.slots[0];
    items.push({
      id: `waitlist:${entry.id}`,
      kind: "waitlistJoined",
      at: entry.createdAt,
      href: slot ? `/calendario?fecha=${slot.date}` : "/calendario",
      tone: "info",
      params: { client: clientName(entry.clientId), service, day: slot?.date ?? "", window: slot?.window ?? "any" },
      roles: FRONT,
      memberId: entry.barberId,
    });
  }
  // Lo que respondieron por WhatsApp y recepción tiene que resolver (confirmar y BAJA ya se aplicaron solos).
  for (const reply of (db.booking.inbound ?? []).filter((entry) => (entry.intent === "reschedule" || entry.intent === "cancel" || entry.intent === "other") && recent(entry.at, now))) {
    const appointment = reply.appointmentId ? db.calendar.appointments.find((entry) => entry.id === reply.appointmentId) : undefined;
    if (appointment && appointment.branchId !== branchId) continue;
    items.push({
      id: `reply:${reply.id}`,
      kind: "whatsappReply",
      at: reply.at,
      href: appointment ? `/calendario?fecha=${appointment.start.slice(0, 10)}&cita=${appointment.id}` : reply.clientId ? `/clientes/${reply.clientId}` : "/calendario",
      tone: reply.intent === "other" ? "info" : "warning",
      params: { client: reply.clientId ? clientName(reply.clientId) : `+${reply.from}`, text: reply.text },
      roles: FRONT,
      memberId: appointment?.barberId ?? null,
    });
  }
  return items;
}

function stockEvents(branchId: string, now: Date): MockNotification[] {
  return db.products.items
    .filter((item) => item.sellable && item.activeBranchIds.includes(branchId))
    .flatMap((product) => {
      const level = stockLevel(branchId, product.id);
      const status = stockStatus(level);
      if (status === "ok") return [];
      return [{ id: `stock:${branchId}:${product.id}:${status}:${level.onHand}`, kind: status === "out" ? "outOfStock" : "lowStock", at: now.toISOString(), href: "/productos?vista=existencias", tone: status === "out" ? "negative" : "warning", params: { product: product.name, count: level.onHand }, roles: MANAGERS } satisfies MockNotification];
    });
}

function registerEvents(branchId: string, now: Date): MockNotification[] {
  const items: MockNotification[] = (db.register?.closures ?? [])
    .filter((closure) => closure.branchId === branchId && Math.abs(closure.difference) >= REGISTER_THRESHOLD && recent(closure.closedAt, now))
    .map((closure) => ({ id: `register:${closure.id}`, kind: "registerDifference", at: closure.closedAt, href: "/transacciones", tone: "negative", params: { day: closure.date, amount: closure.difference, by: closure.closedBy }, roles: MANAGERS }));
  // La caja de ayer que tuvo cobros y nadie cerró.
  const yesterday = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const charged = appointmentsOn(branchId, yesterday).some((item) => item.status === "paid");
  const closed = (db.register?.closures ?? []).some((closure) => closure.branchId === branchId && closure.date === yesterday && closure.final !== false);
  if (charged && !closed) items.push({ id: `register-open:${branchId}:${yesterday}`, kind: "registerOpen", at: `${yesterday}T21:00:00`, href: "/transacciones", tone: "warning", params: { day: yesterday }, roles: FRONT });
  return items;
}

function payrollEvents(branchId: string, now: Date): MockNotification[] {
  const items: MockNotification[] = [];
  // El ciclo que ya terminó y nadie aprobó.
  const current = cycleWindow(now, cycleSettings(branchId));
  const previous = cycleWindow(new Date(current.from.getTime() - DAY_MS), cycleSettings(branchId));
  const from = dateKey(previous.from);
  const to = dateKey(previous.to);
  if (!db.payroll.runs.some((run) => run.branchId === branchId && run.from === from && run.to === to)) items.push({ id: `payroll-due:${branchId}:${from}`, kind: "payrollDue", at: `${dateKey(current.from)}T08:00:00`, href: `/nomina`, tone: "info", params: { from, to }, roles: MANAGERS });
  // A cada barbero, que ya le pagaron.
  for (const run of db.payroll.runs.filter((item) => item.branchId === branchId && item.status === "paid" && item.paidAt && recent(item.paidAt, now))) {
    for (const member of run.members as { memberId: string; net?: number }[]) {
      items.push({ id: `paid:${run.id}:${member.memberId}`, kind: "payrollPaid", at: run.paidAt as string, href: "/mi-pago", tone: "positive", params: { from: run.from, to: run.to, amount: member.net ?? 0, method: run.method ?? "" }, roles: ["barbero-comision", "barbero-renta"], memberId: member.memberId });
    }
  }
  return [...items, ...barberMoneyEvents(branchId, now)];
}

/** Días antes del cierre del ciclo en que se avisa al de renta que va debiendo. */
const RENT_DUE_DAYS = 2;
const BARBERS: readonly Role[] = ["barbero-comision", "barbero-renta"];

/** Los avisos de dinero del barbero (aprobado, ajuste, renta por vencer, respuesta a su reclamo) y los reclamos a gerencia. */
function barberMoneyEvents(branchId: string, now: Date): MockNotification[] {
  const items: MockNotification[] = [];
  for (const run of db.payroll.runs.filter((item) => item.branchId === branchId && recent(item.approvedAt, now))) {
    for (const member of run.members as { memberId: string; net?: number }[]) {
      items.push({ id: `approved:${run.id}:${member.memberId}`, kind: "payrollApproved", at: run.approvedAt, href: `/mi-pago?fecha=${run.from}`, tone: "info", params: { from: run.from, to: run.to, amount: member.net ?? 0 }, roles: BARBERS, memberId: member.memberId });
    }
  }
  for (const item of db.payroll.adjustments.filter((entry) => entry.branchId === branchId && recent(entry.createdAt, now))) {
    items.push({ id: `adjustment:${item.id}`, kind: "payAdjustment", at: item.createdAt, href: `/mi-pago?fecha=${item.from}`, tone: item.kind === "bonus" ? "positive" : "info", params: { note: item.note, amount: item.amount, sign: item.kind === "bonus" ? "+" : "−", from: item.from, to: item.to }, roles: BARBERS, memberId: item.memberId });
  }
  // El de renta que va debiendo cuando el ciclo está por cerrar.
  const window = cycleWindow(now, cycleSettings(branchId));
  const from = dateKey(window.from);
  const to = dateKey(window.to);
  const warnFrom = dateKey(new Date(window.to.getTime() - RENT_DUE_DAYS * DAY_MS));
  if (dateKey(now) >= warnFrom && db.team.members.some((member) => member.payments)) {
    for (const member of periodPayroll(branchId, from, to)?.members ?? []) {
      const balance = typeof member.balance === "number" ? member.balance : 0;
      if (member.payout === "rent" && balance < 0) items.push({ id: `rent-due:${member.memberId}:${from}`, kind: "rentDue", at: `${warnFrom}T08:00:00`, href: "/mi-pago", tone: "warning", params: { amount: balance, to }, roles: ["barbero-renta"], memberId: member.memberId });
    }
  }
  for (const dispute of (db.payroll.disputes ?? []).filter((item) => item.branchId === branchId)) {
    if (dispute.status === "open" && recent(dispute.createdAt, now)) items.push({ id: `dispute:${dispute.id}`, kind: "payDispute", at: dispute.createdAt, href: `/nomina?fecha=${dispute.from}&miembro=${dispute.memberId}`, tone: "warning", params: { name: dispute.memberName, message: dispute.message.slice(0, 120) }, roles: MANAGERS });
    if (dispute.status === "answered" && dispute.answeredAt && recent(dispute.answeredAt, now)) items.push({ id: `dispute-answer:${dispute.id}`, kind: "payDisputeAnswered", at: dispute.answeredAt, href: `/mi-pago?fecha=${dispute.from}`, tone: "info", params: { by: dispute.answeredBy ?? "", answer: (dispute.answer ?? "").slice(0, 120) }, roles: BARBERS, memberId: dispute.memberId });
  }
  return items;
}

/** Los turnos: a gerencia lo que hay que aprobar, al compañero el cambio que le ofrecen, a quien pidió lo que se decidió. */
function shiftEvents(branchId: string, now: Date): MockNotification[] {
  const items: MockNotification[] = [];
  for (const request of (db.team.shiftRequests ?? []).filter((item) => item.branchId === branchId)) {
    const params = { name: request.requesterName, with: request.withName ?? "", day: request.date, kind: request.kind };
    const href = "/usuarios/ausencias?vista=turnos";
    const toApprove = (request.kind === "cover" && request.status === "pending") || (request.kind === "swap" && request.status === "accepted");
    if (toApprove && recent(request.createdAt, now)) items.push({ id: `shift:${request.id}:${request.status}`, kind: "shiftRequested", at: request.createdAt, href, tone: "info", params, roles: MANAGERS });
    if (request.kind === "swap" && request.status === "pending" && recent(request.createdAt, now)) items.push({ id: `shift-swap:${request.id}`, kind: "shiftSwapAsked", at: request.createdAt, href, tone: "info", params: { ...params, withDay: request.withDate ?? "" }, roles: ["barbero-comision", "barbero-renta"], memberId: request.withMemberId ?? null });
    if ((request.status === "approved" || request.status === "rejected") && request.decidedAt && request.decidedBy !== request.requesterName && recent(request.decidedAt, now)) items.push({ id: `shift-decided:${request.id}`, kind: "shiftDecided", at: request.decidedAt, href, tone: request.status === "approved" ? "positive" : "warning", params: { ...params, status: request.status }, roles: ["barbero-comision", "barbero-renta"], memberId: request.requesterId });
  }
  return items;
}

/** Al barbero, cuando otra persona le cambia el horario (un día, un horario nuevo, una plantilla, un cierre). */
function scheduleEvents(branchId: string, now: Date): MockNotification[] {
  return (db.team.scheduleLog ?? [])
    .filter((change) => change.branchId === branchId && change.notify && recent(change.at, now))
    .filter((change) => {
      const member = db.team.members.find((item) => item.id === change.memberId);
      return !member || `${member.firstName} ${member.lastName}` !== change.by;
    })
    .map((change) => ({ id: `schedule:${change.id}`, kind: "scheduleChanged" as const, at: change.at, href: `/calendario?fecha=${change.date}`, tone: "info" as const, params: { by: change.by, day: change.date, change: change.kind }, roles: BARBERS, memberId: change.memberId }));
}

/** Las cuentas de días anteriores sin cobrar: un aviso al día a quien cobra. */
function unpaidEvents(branchId: string, now: Date): MockNotification[] {
  const today = dateKey(now);
  const unpaid = unpaidBefore(branchId, today, UNPAID_NOTICE_DAYS);
  if (unpaid.items.length === 0) return [];
  return [{ id: `unpaid:${branchId}:${today}`, kind: "unpaidAccounts", at: `${today}T08:00:00`, href: "/transacciones", tone: "warning", params: { count: unpaid.items.length, amount: unpaid.total }, roles: FRONT }];
}

/** Los gastos fijos vencidos o que vencen en los próximos días, sin pagar: a gerencia (y al de renta, los suyos). */
function payableEvents(branchId: string, now: Date): MockNotification[] {
  const today = dateKey(now);
  const items: MockNotification[] = [];
  const month = today.slice(0, 7);
  const nextMonth = dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 1)).slice(0, 7);
  const soon = dateKey(new Date(now.getTime() + PAYABLE_NOTICE_DAYS * DAY_MS));
  const owners: (string | null)[] = [null, ...db.team.members.filter((member) => member.role === "barbero-renta" && member.branchIds.includes(branchId)).map((member) => member.id)];
  for (const owner of owners) {
    const due = [month, nextMonth].flatMap((key) => payablesOf(branchId, owner, key, today).items).filter((item) => item.status !== "paid" && item.dueDate <= soon);
    for (const item of due) {
      const overdue = item.dueDate < today;
      items.push({ id: `payable:${item.expenseId}:${item.dueDate}`, kind: "payableDue", at: `${today}T08:00:00`, href: "/gastos?vista=por-pagar", tone: overdue ? "negative" : "warning", params: { name: item.name, amount: item.amount, day: item.dueDate, overdue: overdue ? 1 : 0 }, roles: owner ? ["barbero-renta"] : MANAGERS, memberId: owner });
    }
  }
  return items;
}

function reviewEvents(now: Date): MockNotification[] {
  return (db.booking.reviews ?? [])
    .filter((review) => review.rating <= LOW_RATING && recent(review.createdAt, now))
    .map((review) => ({ id: `review:${review.id}`, kind: "lowReview", at: review.createdAt, href: review.clientId ? `/clientes/${review.clientId}` : "/metricas", tone: "negative", params: { client: review.clientName, rating: review.rating, comment: review.comment.slice(0, 120) }, roles: ["owner"] }));
}

function absenceEvents(branchId: string, now: Date): MockNotification[] {
  return (db.team.absences ?? [])
    .filter((item) => item.branchId === branchId)
    .flatMap((item): MockNotification[] => {
      const params = { name: db.team.members.find((member) => member.id === item.memberId)?.firstName ?? "", from: item.startDate, to: item.endDate };
      if (item.status === "pending") return [{ id: `absence:${item.id}`, kind: "absenceRequested", at: item.requestedAt, href: "/usuarios/ausencias", tone: "info", params, roles: MANAGERS }];
      if (item.decidedAt && item.requestedBy !== item.decidedBy && recent(item.decidedAt, now)) return [{ id: `absence-decided:${item.id}`, kind: "absenceDecided", at: item.decidedAt, href: "/usuarios/ausencias", tone: item.status === "approved" ? "positive" : "warning", params: { ...params, status: item.status }, roles: ["recepcion", "barbero-comision", "barbero-renta"], memberId: item.memberId }];
      return [];
    });
}

const isOn = (role: Role, item: MockNotification): boolean => {
  const eventId = eventOfNotification(item.kind, item.params.status);
  if (!eventId) return true;
  const toggles = ((db.settings.sections.notifications ?? {}) as { toggles?: Record<string, boolean> }).toggles ?? {};
  return toggles[`${AUDIENCE_OF_ROLE[role]}.${eventId}.push`] !== false;
};

/**
 * Lo de seguridad, solo a la propia cuenta: entró desde un dispositivo nuevo (que lo reconozca o cierre las
 * demás sesiones) o se bloqueó el acceso con su número (que configure el correo de respaldo para desbloquearlo).
 */
function securityEvents(accountId: string | null, now: Date): MockNotification[] {
  if (!accountId) return [];
  return db.security.events
    .filter((item) => item.accountId === accountId && recent(item.at, now))
    .map((item): MockNotification =>
      item.kind === "locked"
        ? { id: `security:${item.id}`, kind: "accessLocked" as const, at: item.at, href: "/configuracion/inicio-sesion", tone: "warning" as const, params: {}, roles: [], accountId }
        : { id: `security:${item.id}`, kind: "newDevice" as const, at: item.at, href: "", tone: "warning" as const, params: { device: item.label }, roles: [], accountId }
    );
}

/** Los avisos de una sucursal para ese rol (y, si es barbero, solo los suyos), más los de seguridad de la cuenta. */
export function notificationsFor(branchId: string, role: Role, memberId: string | null, now = new Date(), accountId: string | null = null): MockNotification[] {
  const all = [...appointmentEvents(branchId, now), ...stockEvents(branchId, now), ...registerEvents(branchId, now), ...payrollEvents(branchId, now), ...reviewEvents(now), ...absenceEvents(branchId, now), ...shiftEvents(branchId, now), ...scheduleEvents(branchId, now), ...unpaidEvents(branchId, now), ...payableEvents(branchId, now)];
  const barber = role === "barbero-comision" || role === "barbero-renta";
  return [...all, ...securityEvents(accountId, now)]
    .filter((item) => item.accountId !== undefined || (barber ? item.memberId === memberId && (item.roles.includes(role) || ["onlineBooking", "cancelled", "noShow"].includes(item.kind)) : item.roles.includes(role) && (item.kind !== "absenceDecided" || item.memberId === memberId)))
    // Lo que se apagó en Configuración › Recordatorios y avisos («En la app») no sale en la campana.
    .filter((item) => isOn(role, item))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, MAX_ITEMS);
}

const parseRole = (value: string | null): Role => (ROLES as readonly string[]).includes(value ?? "") ? (value as Role) : "barbero-comision";

export const notificationsHandlers = [
  http.get(`${BASE}/notifications`, async ({ request }) => {
    await delay(LATENCY_MS);
    const account = requireAuth(request);
    if (!account) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    const params = new URL(request.url).searchParams;
    // El rol sale de la sesión; solo quien gestiona puede pedir los de otro rol («ver como»).
    const session = sessionOf(request)!;
    const role = isManager(session) ? parseRole(params.get("role") ?? session.teamRole) : session.teamRole;
    const memberId = isManager(session) ? (params.get("memberId") ?? session.memberId) : session.memberId;
    const branchId = params.get("branchId") ?? "ma";
    const now = new Date();
    // Con varios perfiles llegan los de todos, y cada uno dice de cuál es; mirando como otro rol, solo los de ese.
    const profiles = role === session.teamRole ? ownProfiles(account) : [];
    const others = profiles.filter((profile) => profile !== role).flatMap((profile) => notificationsFor(branchId, profile, session.memberId, now).map((item) => ({ ...item, profile })));
    const mine = notificationsFor(branchId, role, memberId, now, account.id).map((item) => ({ ...item, profile: role }));
    const items = [...mine, ...others.filter((item) => !mine.some((own) => own.id === item.id))].sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ITEMS);
    const read = new Set(db.notificationsRead.filter((key) => key.startsWith(`${account.id}:`)).map((key) => key.slice(account.id.length + 1)));
    const view = items.map((item) => ({ id: item.id, kind: item.kind, at: item.at, href: item.href, tone: item.tone, params: item.params, read: read.has(item.id), ...(profiles.length > 1 && item.accountId === undefined ? { profile: item.profile } : {}) }));
    return HttpResponse.json({ items: view, unread: view.filter((item) => !item.read).length });
  }),

  /** `{ ids }` marca esos como leídos. */
  http.post(`${BASE}/notifications/read`, async ({ request }) => {
    await delay(LATENCY_MS);
    const account = requireAuth(request);
    if (!account) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    const input = (await request.json().catch(() => null)) as { ids?: unknown } | null;
    const ids = Array.isArray(input?.ids) ? input.ids.filter((id): id is string => typeof id === "string").slice(0, 200) : [];
    const keys = new Set([...db.notificationsRead, ...ids.map((id) => `${account.id}:${id}`)]);
    db.notificationsRead = [...keys].slice(-2_000);
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),
];
