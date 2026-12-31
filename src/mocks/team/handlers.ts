import { scaleProblem } from "@/features/payroll/scale";
import { rolePermissionHandlers, rolePermissions, sanitizePermissions } from "./rolePermissions";
import { validBreaks } from "@/features/team/shiftRanges";
import { closureOn, cycleIndex, insertPlan, logChange, patternRange, planOn, shiftRange } from "./scheduleModel";
import { dateKey } from "../calendar/seed";
import { delay, http, HttpResponse, type DefaultBodyType } from "msw";
import { accountById, db } from "../db";
import { forbidden, hasStepUp, sessionOf, stepUpRequired } from "../session";
import { isMaskedAccount, managesMember, redactFor, RENTER_SELF_EDITABLE, SELF_EDITABLE, withMaskedBank } from "./memberAccess";
import {
  isBarberRole,
  memberName,
  type MockBranchOrder,
  type MockLevel,
  type MockLineupEntry,
  type MockScheduleOverride,
  type MockTeamMember,
  type MockTeamRole,
  type MockWorkingRange,
} from "./seed";
import { mockLatency } from "../latency";

/**
 * Los endpoints del equipo del backend simulado. Reproducen
 * docs/API_CONTRACT.md (sección «Equipo»): el directorio de una sucursal, la
 * ficha completa de cada persona, los niveles, el orden de los barberos, las
 * horas de la semana y la activación por sucursal.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const ROLES: readonly MockTeamRole[] = ["owner", "admin", "recepcion", "barbero-comision", "barbero-renta"];
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{2}:\d{2}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function error(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return HttpResponse.json({ code, message, ...extra }, { status });
}

function requireAuth(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const accountId = token ? db.sessions.get(token) : undefined;
  return accountById(accountId) ?? null;
}

const asRecord = (body: DefaultBodyType): Record<string, unknown> => (body && typeof body === "object" ? (body as Record<string, unknown>) : {});
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const branchOf = (request: Request) => new URL(request.url).searchParams.get("branchId") ?? "ma";

const stringsOf = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item !== "") : []);

/** Los datos del banco que no valen: la cuenta, solo números y hasta 40; el documento, hasta 25. */
function bankProblems(payments: Record<string, unknown>): Record<string, string[]> {
  const account = text(payments.accountNumber).replace(/\s/g, "");
  return {
    ...(account && !isMaskedAccount(account) && !/^\d{1,40}$/.test(account) ? { accountNumber: ["La cuenta lleva solo números, máximo 40."] } : {}),
    ...(text(payments.documentNumber).length > 25 ? { documentNumber: ["El documento tiene máximo 25 caracteres."] } : {}),
  };
}

const findMember = (id: string | readonly string[] | undefined) => db.team.members.find((item) => item.id === id);

function saveMember(updated: MockTeamMember) {
  db.team.members = db.team.members.map((item) => (item.id === updated.id ? updated : item));
  db.persist();
  return HttpResponse.json(withMaskedBank(updated));
}

export function validateProfile(input: Record<string, unknown>, existing?: MockTeamMember) {
  const fields: Record<string, string[]> = {};
  const firstName = text(input.firstName) || existing?.firstName || "";
  const lastName = text(input.lastName) || existing?.lastName || "";
  const phone = text(input.phone) || existing?.phone || "";
  const email = (text(input.email) || existing?.email || "").toLowerCase();
  if (firstName.length < 2) fields.firstName = ["Escribe el nombre."];
  if (lastName.length < 2) fields.lastName = ["Escribe el apellido."];
  if (phone.replace(/\D/g, "").length < 8) fields.phone = ["Escribe un celular válido."];
  if (!EMAIL.test(email)) fields.email = ["Escribe un correo válido."];
  if (db.team.members.some((member) => member.email === email && member.id !== existing?.id)) fields.email = ["Ya hay alguien con ese correo."];
  const levelId = input.levelId === null ? null : text(input.levelId) || existing?.levelId || null;
  if (levelId && !db.team.levels.some((level) => level.id === levelId)) fields.levelId = ["Ese nivel no existe."];
  return { fields, values: { firstName, lastName, phone, email, levelId } };
}

/** Una franja de trabajo válida (entrada antes que salida, descansos dentro y sin pisarse), o `null`. */
export function validateRange(value: unknown): MockWorkingRange | null {
  if (!value || typeof value !== "object") return null;
  const range = value as Record<string, unknown>;
  if (!CLOCK.test(text(range.start)) || !CLOCK.test(text(range.end)) || text(range.end) <= text(range.start)) return null;
  // Turno partido: los descansos van dentro de la franja, sin pisarse.
  const breaks = (Array.isArray(range.breaks) ? range.breaks : []).map((item) => ({ start: text(asRecord(item).start), end: text(asRecord(item).end) }));
  if (breaks.some((item) => !CLOCK.test(item.start) || !CLOCK.test(item.end))) return null;
  const next: MockWorkingRange = { start: text(range.start), end: text(range.end), ...(breaks.length > 0 ? { breaks } : {}) };
  return validBreaks(next) ? next : null;
}

function validateSchedule(input: unknown): Record<string, MockWorkingRange | null> | null {
  if (!input || typeof input !== "object") return null;
  const result: Record<string, MockWorkingRange | null> = {};
  for (const day of ["0", "1", "2", "3", "4", "5", "6"]) {
    const value = (input as Record<string, unknown>)[day];
    if (!value || typeof value !== "object") {
      result[day] = null;
      continue;
    }
    const range = validateRange(value);
    if (!range) return null;
    result[day] = range;
  }
  return result;
}

/**
 * Quién cambia el horario de alguien (docs/WORK_HOURS_RESEARCH.md): quien lo gestiona (dueño, administrador) todo;
 * recepción, solo un día concreto (arregla el día, no el horario fijo); el barbero de renta, el suyo. El de comisión
 * no: pide la ausencia.
 */
export function canEditHours(request: Request, member: MockTeamMember, scope: "day" | "pattern"): boolean {
  const session = sessionOf(request);
  if (!session) return true;
  if (session.teamRole === "barbero-renta" && session.memberId === member.id) return true;
  if (scope === "day" && session.teamRole === "recepcion") return true;
  return managesMember(session, member.role);
}

/** Quién hizo el cambio, para el historial y el aviso. */
export function actorOf(request: Request): string {
  return requireAuth(request)?.user.name ?? "La barbería";
}

/** El plan que rige al empezar la semana, si hay uno. */
function planSummary(memberId: string, weekStart: string) {
  const plan = planOn(memberId, weekStart);
  return plan ? { id: plan.id, from: plan.from, to: plan.to, cycleWeeks: plan.cycleWeeks, cycleWeek: cycleIndex(plan, weekStart) + 1, templateName: plan.templateName ?? null } : null;
}

export function weekDays(weekStart: string): string[] {
  const start = new Date(`${weekStart}T00:00:00`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });
}

const lineupFrom = (input: unknown, ids: readonly string[]): MockLineupEntry[] | null => {
  if (!Array.isArray(input)) return null;
  const entries = input.map((item) => asRecord(item as DefaultBodyType)).filter((item) => ids.includes(text(item.memberId))).map((item) => ({ memberId: text(item.memberId), enabled: item.enabled === true }));
  return entries;
};

/** Una ficha nueva con lo de su rol por defecto; entra «invitada» hasta que active su cuenta. */
export function buildMember(input: Record<string, unknown>, role: MockTeamRole, values: ReturnType<typeof validateProfile>["values"], branchId: string): MockTeamMember {
  const id = `team-${String(db.team.members.length + 1).padStart(2, "0")}-${Date.now().toString(36).slice(-3)}${Math.random().toString(36).slice(2, 4)}`;
  return {
    id,
    ...values,
    role,
    homeBranchId: branchId,
    branchIds: role === "owner" ? ["ma", "nc", "ri", "ut"] : [...new Set([branchId, ...stringsOf(input.branchIds)])],
    status: "invited",
    avatarUrl: text(input.avatarUrl) || null,
    code: String(1000 + Math.floor(Math.random() * 9000)),
    description: text(input.description),
    instagram: text(input.instagram),
    facebook: text(input.facebook),
    bookingVisible: input.bookingVisible !== false,
    skills: Array.isArray(input.skills) ? input.skills.filter((item): item is string => typeof item === "string") : [],
    gallery: Array.isArray(input.gallery) ? input.gallery.filter((item): item is string => typeof item === "string").slice(0, 5) : [],
    isAlsoBarber: input.isAlsoBarber === true,
    services: Array.isArray(input.services) ? (input.services as MockTeamMember["services"]) : [],
    compensation: role === "barbero-comision" || (role !== "barbero-renta" && input.isAlsoBarber === true) ? ((input.compensation as MockTeamMember["compensation"]) ?? { type: "commission", basic: 40, recurring: null, walkIn: null, noPreference: null, newClient: null, productPercent: null, salary: null, scale: [] }) : null,
    payments: role === "barbero-renta" ? ((input.payments as MockTeamMember["payments"]) ?? { rentBase: 0, walkInDeduction: 0, newClientDeduction: 0, noPreferenceDeduction: 0, bankName: "", accountNumber: "" }) : null,
    schedule: validateSchedule(input.schedule) ?? Object.fromEntries(["0", "1", "2", "3", "4", "5", "6"].map((day) => [day, null])),
    permissions: sanitizePermissions(input.permissions, rolePermissions(role)),
    options: (input.options as MockTeamMember["options"]) ?? {
      tips: true,
      multipleAppointments: false,
      newClients: true,
      clientCancel: { enabled: false, channels: [], hours: 0, minutes: 0 },
      intervalMinutes: 30,
      reminders: [],
      social: "",
      link: "",
    },
    createdAt: new Date().toISOString(),
    // Al crearla ya sale su invitación: recordársela el mismo día sería insistir.
    lastInviteAt: new Date().toISOString(),
  };
}

/** La suma al equipo y, si atiende, al final del orden de cada sucursal donde trabaja. */
export function addMember(member: MockTeamMember): void {
  const id = member.id;
  db.team.members = [member, ...db.team.members];
  if (!isBarberRole(member.role)) return;
  db.team.orders = db.team.orders.map((order) =>
    member.branchIds.includes(order.branchId)
      ? { ...order, calendar: [...order.calendar, id], walkIn: [...order.walkIn, { memberId: id, enabled: true }], noPreference: [...order.noPreference, { memberId: id, enabled: true }] }
      : order
  );
}

export const teamHandlers = [
  ...rolePermissionHandlers,

  http.get(`${BASE}/team/members`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const branchId = branchOf(request);
    const all = new URL(request.url).searchParams.get("all") === "true";
    const members = all ? db.team.members : db.team.members.filter((member) => member.branchIds.includes(branchId));
    // Sin gestionar al equipo no se ven el dinero ni los contactos de los colegas (sí los propios).
    // La cuenta bancaria sale enmascarada para todos (el número completo, con `GET …/bank`).
    const session = sessionOf(request);
    return HttpResponse.json({ items: members.map((member) => redactFor(session, member)), levels: db.team.levels });
  }),

  http.get(`${BASE}/team/members/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const member = findMember(params.id);
    return member ? HttpResponse.json(redactFor(sessionOf(request), member)) : error(404, "not_found", "Esa persona no existe.");
  }),

  http.post(`${BASE}/team/members`, async ({ request }) => {
    await delay(LATENCY_MS);
    const account = requireAuth(request);
    if (!account) return error(401, "unauthorized", "Tu sesión expiró.");
    const input = asRecord(await request.json().catch(() => ({})));
    const role = text(input.role) as MockTeamRole;
    if (!ROLES.includes(role)) return error(422, "validation", "Elige un rol.", { fields: { role: ["Elige un rol."] } });
    const session = sessionOf(request);
    if (!session || !managesMember(session, role)) return forbidden("Dar de alta a alguien con ese rol lo hace quien gestiona al equipo.");
    // Dar acceso de dueño o administrador abre toda la barbería: pide confirmar que eres tú.
    if ((role === "owner" || role === "admin") && !hasStepUp(request)) return stepUpRequired();
    const { fields, values } = validateProfile(input);
    const isBarber = isBarberRole(role);
    if (isBarber && !values.levelId) fields.levelId = ["Elige el nivel del barbero."];
    if (Array.isArray(input.branchIds) && stringsOf(input.branchIds).length === 0) fields.branchIds = ["Elige al menos una sucursal."];
    if (role === "barbero-renta") Object.assign(fields, bankProblems(asRecord(input.payments as DefaultBodyType)));
    if (Object.keys(fields).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields });
    const member = buildMember(input, role, values, text(input.branchId) || "ma");
    addMember(member);
    db.persist();
    return HttpResponse.json(withMaskedBank(member), { status: 201 });
  }),


  http.patch(`${BASE}/team/members/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const existing = findMember(params.id);
    if (!existing) return error(404, "not_found", "Esa persona no existe.");
    const session = sessionOf(request);
    if (!session) return error(401, "unauthorized", "Tu sesión expiró.");
    const input = asRecord(await request.json().catch(() => ({})));
    const manages = managesMember(session, existing.role);
    const isSelf = existing.id === session.memberId;
    if (!manages && !isSelf) return forbidden("Esa ficha la edita quien gestiona al equipo.");
    if (!manages) {
      // Su propia ficha: cómo se presenta y su contacto. Lo demás (nivel, servicios, dinero, permisos) se lo pide a gerencia.
      const editable = existing.role === "barbero-renta" ? RENTER_SELF_EDITABLE : SELF_EDITABLE;
      const locked = Object.keys(input).filter((key) => !editable.has(key) && JSON.stringify(input[key]) !== JSON.stringify((existing as unknown as Record<string, unknown>)[key]));
      if (locked.length > 0) return forbidden("Eso lo cambia quien gestiona al equipo.");
      // Sus precios sí; el reparto de comisión de cada servicio no (no aplica a la renta y lo fija gerencia).
      if (Array.isArray(input.services)) input.services = (input.services as MockTeamMember["services"]).map((row) => { const before = existing.services.find((item) => item.serviceId === row.serviceId); return { ...row, splitCommission: before?.splitCommission ?? null, extraCommission: before?.extraCommission ?? null }; });
    }
    // La cuenta bancaria llega enmascarada si no se tocó; cambiarla desvía la plata: pide confirmar la identidad.
    if (input.payments && typeof input.payments === "object") {
      const payments = input.payments as Record<string, unknown>;
      const current = existing.payments?.accountNumber ?? "";
      const keep = isMaskedAccount(payments.accountNumber) || payments.accountNumber === current;
      const problems = bankProblems(payments);
      if (Object.keys(problems).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields: problems });
      // El número de ruta también dice a dónde va la plata: cambiar el que ya había pide lo mismo que la cuenta.
      const reroutes = Boolean(existing.payments?.routingNumber) && "routingNumber" in payments && text(payments.routingNumber) !== existing.payments?.routingNumber;
      if ((!keep || reroutes) && !hasStepUp(request)) return stepUpRequired();
      const documentNumber = isMaskedAccount(payments.documentNumber) ? (existing.payments?.documentNumber ?? "") : text(payments.documentNumber);
      input.payments = { ...existing.payments, ...payments, accountNumber: keep ? current : String(payments.accountNumber ?? "").replace(/\s/g, ""), documentNumber };
    }
    const fields: Record<string, string[]> = {};
    let next: MockTeamMember = { ...existing };

    if (["firstName", "lastName", "phone", "email", "levelId"].some((key) => key in input)) {
      const profile = validateProfile(input, existing);
      Object.assign(fields, profile.fields);
      next = { ...next, ...profile.values };
    }
    if (typeof input.description === "string") next = { ...next, description: input.description.trim() };
    if (typeof input.instagram === "string") next = { ...next, instagram: input.instagram.trim() };
    if (typeof input.facebook === "string") next = { ...next, facebook: input.facebook.trim() };
    if (typeof input.bookingVisible === "boolean") next = { ...next, bookingVisible: input.bookingVisible };
    if (typeof input.isAlsoBarber === "boolean") next = { ...next, isAlsoBarber: input.isAlsoBarber };
    if (input.avatarUrl === null || typeof input.avatarUrl === "string") next = { ...next, avatarUrl: input.avatarUrl || null };
    if (Array.isArray(input.skills)) next = { ...next, skills: input.skills.filter((item): item is string => typeof item === "string") };
    if (Array.isArray(input.gallery)) next = { ...next, gallery: input.gallery.filter((item): item is string => typeof item === "string").slice(0, 5) };
    if (Array.isArray(input.services)) next = { ...next, services: input.services as MockTeamMember["services"] };
    if (input.compensation && typeof input.compensation === "object") {
      const compensation = input.compensation as MockTeamMember["compensation"];
      if (compensation && compensation.type === "commission" && (typeof compensation.basic !== "number" || compensation.basic <= 0 || compensation.basic > 100)) fields.basic = ["La comisión básica va de 1 a 100 %."];
      if (compensation?.type === "scale" && scaleProblem(compensation.scale ?? [])) fields.scale = ["Pon al menos un tramo, sin repetir desde dónde empieza."];
      if (compensation?.productType === "scale" && scaleProblem(compensation.productScale ?? [])) fields.productScale = ["Pon al menos un tramo, sin repetir desde dónde empieza."];
      if (compensation?.productType === "fixed" && !((compensation.productAmount ?? 0) > 0)) fields.productAmount = ["Escribe cuánto gana por unidad."];
      next = { ...next, compensation };
    }
    if (input.payments && typeof input.payments === "object") next = { ...next, payments: input.payments as MockTeamMember["payments"] };
    if ("schedule" in input) {
      const schedule = validateSchedule(input.schedule);
      if (!schedule) fields.schedule = ["Cada día marcado necesita una hora de cierre posterior a la de inicio, y sus descansos van dentro de la franja sin pisarse."];
      else {
        next = { ...next, schedule };
        // Con horarios con vigencia, el de la ficha rige desde hoy (el pasado queda como estaba).
        const today = dateKey(new Date());
        if ((db.team.plans ?? []).some((plan) => plan.memberId === existing.id)) insertPlan({ id: `plan_${existing.id}_${today}_${Date.now().toString(36)}`, memberId: existing.id, from: today, to: null, cycleWeeks: 1, weeks: [schedule] });
      }
    }
    if (input.permissions) next = { ...next, permissions: sanitizePermissions(input.permissions, existing.permissions) };
    if (input.options && typeof input.options === "object") next = { ...next, options: input.options as MockTeamMember["options"] };
    if (typeof input.status === "string") {
      if (!["active", "invited", "inactive"].includes(input.status)) fields.status = ["Ese estado no existe."];
      else next = { ...next, status: input.status as MockTeamMember["status"] };
    }
    if (Object.keys(fields).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields });
    return saveMember(next);
  }),

  http.delete(`${BASE}/team/members/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const account = requireAuth(request);
    if (!account) return error(401, "unauthorized", "Tu sesión expiró.");
    const member = findMember(params.id);
    if (!member) return error(404, "not_found", "Esa persona no existe.");
    if (member.role === "owner") return error(403, "forbidden", "Un dueño no se borra: inactívalo.");
    const session = sessionOf(request);
    if (!session || !managesMember(session, member.role) || member.id === session.memberId) return forbidden("Quitar a alguien del equipo lo hace quien gestiona al equipo.");
    db.team.members = db.team.members.filter((item) => item.id !== member.id);
    db.team.orders = db.team.orders.map((order) => ({
      ...order,
      calendar: order.calendar.filter((id) => id !== member.id),
      walkIn: order.walkIn.filter((entry) => entry.memberId !== member.id),
      noPreference: order.noPreference.filter((entry) => entry.memberId !== member.id),
    }));
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),

  http.put(`${BASE}/team/activation`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const input = asRecord(await request.json().catch(() => ({})));
    const branchId = text(input.branchId);
    const ids = Array.isArray(input.memberIds) ? input.memberIds.filter((id): id is string => typeof id === "string") : null;
    if (!branchId || !ids) return error(422, "validation", "Faltan la sucursal o las personas.");
    db.team.members = db.team.members.map((member) => {
      const active = ids.includes(member.id);
      const branchIds = active ? [...new Set([...member.branchIds, branchId])] : member.branchIds.filter((id) => id !== branchId);
      return { ...member, branchIds };
    });
    db.persist();
    return HttpResponse.json({ items: db.team.members.filter((member) => member.branchIds.includes(branchId)), levels: db.team.levels });
  }),

  // ---------- Niveles ----------
  http.get(`${BASE}/team/levels`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    return HttpResponse.json({ items: db.team.levels });
  }),

  http.post(`${BASE}/team/levels`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const name = text(asRecord(await request.json().catch(() => ({}))).name);
    if (name.length < 2) return error(422, "validation", "Escribe el nombre del nivel.", { fields: { name: ["Escribe el nombre del nivel."] } });
    if (db.team.levels.some((level) => level.name.toLowerCase() === name.toLowerCase())) return error(422, "validation", "Ya existe un nivel con ese nombre.", { fields: { name: ["Ya existe un nivel con ese nombre."] } });
    const level: MockLevel = { id: `lvl_${Date.now().toString(36)}`, name };
    db.team.levels = [...db.team.levels, level];
    db.persist();
    return HttpResponse.json(level, { status: 201 });
  }),

  http.patch(`${BASE}/team/levels/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const level = db.team.levels.find((item) => item.id === params.id);
    if (!level) return error(404, "not_found", "Ese nivel no existe.");
    const name = text(asRecord(await request.json().catch(() => ({}))).name);
    if (name.length < 2) return error(422, "validation", "Escribe el nombre del nivel.", { fields: { name: ["Escribe el nombre del nivel."] } });
    const updated = { ...level, name };
    db.team.levels = db.team.levels.map((item) => (item.id === level.id ? updated : item));
    db.persist();
    return HttpResponse.json(updated);
  }),

  http.delete(`${BASE}/team/levels/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!db.team.levels.some((item) => item.id === params.id)) return error(404, "not_found", "Ese nivel no existe.");
    const inUse = db.team.members.filter((member) => member.levelId === params.id).length;
    if (inUse > 0) return error(409, "conflict", `Ese nivel lo tienen ${inUse} barberos. Pásalos a otro nivel antes de borrarlo.`);
    db.team.levels = db.team.levels.filter((item) => item.id !== params.id);
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),

  // ---------- Orden ----------
  http.get(`${BASE}/team/order`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const branchId = branchOf(request);
    const order = db.team.orders.find((item) => item.branchId === branchId) ?? { branchId, calendar: [], walkIn: [], noPreference: [] };
    return HttpResponse.json(order);
  }),

  http.put(`${BASE}/team/order`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const input = asRecord(await request.json().catch(() => ({})));
    const branchId = text(input.branchId);
    if (!branchId) return error(422, "validation", "Falta la sucursal.");
    const ids = db.team.members.filter((member) => member.branchIds.includes(branchId)).map((member) => member.id);
    const existing = db.team.orders.find((item) => item.branchId === branchId) ?? { branchId, calendar: [], walkIn: [], noPreference: [] };
    const next: MockBranchOrder = {
      branchId,
      calendar: Array.isArray(input.calendar) ? input.calendar.filter((id): id is string => typeof id === "string" && ids.includes(id)) : existing.calendar,
      walkIn: lineupFrom(input.walkIn, ids) ?? existing.walkIn,
      noPreference: lineupFrom(input.noPreference, ids) ?? existing.noPreference,
      levels: Array.isArray(input.levels) ? stringsOf(input.levels).filter((id) => db.team.levels.some((level) => level.id === id)) : existing.levels,
      byLevel: Array.isArray(input.byLevel) ? stringsOf(input.byLevel).filter((id) => ids.includes(id)) : existing.byLevel,
    };
    db.team.orders = [...db.team.orders.filter((item) => item.branchId !== branchId), next];
    db.persist();
    return HttpResponse.json(next);
  }),

  // ---------- Horas de la semana ----------
  http.get(`${BASE}/team/schedule`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const url = new URL(request.url);
    const branchId = branchOf(request);
    const weekStart = url.searchParams.get("week") ?? "";
    if (!DAY_KEY.test(weekStart)) return error(422, "validation", "La semana debe ser AAAA-MM-DD (lunes).", { fields: { week: ["Escribe la semana como AAAA-MM-DD."] } });
    const days = weekDays(weekStart);
    const barbers = db.team.members.filter((member) => (isBarberRole(member.role) || member.isAlsoBarber) && member.status !== "inactive" && member.branchIds.includes(branchId));
    const rows = barbers.map((member) => ({
      memberId: member.id,
      name: memberName(member),
      avatarUrl: member.avatarUrl,
      // El plan que rige la semana (vigencia y en qué semana del ciclo va), para leerlo junto al turno.
      plan: planSummary(member.id, weekStart),
      days: days.map((date) => {
        const shift = shiftRange(member, date);
        // Un festivo cerrado o un cierre recortan el turno: lo que se ve es lo que se trabaja.
        const closure = closureOn(branchId, date);
        const range = closure?.closed ? null : shift.range;
        return { date, range, overridden: shift.overridden, fixed: patternRange(member, date) };
      }),
    }));
    const closures = days.flatMap((date) => {
      const closure = closureOn(branchId, date);
      return closure ? [{ date, ...closure }] : [];
    });
    return HttpResponse.json({ weekStart, days, rows, closures });
  }),

  http.put(`${BASE}/team/schedule/override`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const input = asRecord(await request.json().catch(() => ({})));
    const memberId = text(input.memberId);
    const date = text(input.date);
    const member = findMember(memberId);
    if (!member) return error(404, "not_found", "Esa persona no existe.");
    if (!canEditHours(request, member, "day")) return forbidden("Tu rol no cambia el horario de esta persona.");
    if (!DAY_KEY.test(date)) return error(422, "validation", "Esa fecha no existe.", { fields: { date: ["Esa fecha no existe."] } });
    let range: MockWorkingRange | null = null;
    if (input.range && typeof input.range === "object") {
      range = validateRange(input.range);
      if (!range) return error(422, "validation", "La hora fin debe ser posterior a la de inicio y los descansos van dentro, sin pisarse.", { fields: { end: ["La hora fin debe ser posterior a la de inicio."] } });
    }
    const override: MockScheduleOverride = { id: `ovr_${Date.now().toString(36)}`, memberId, date, range };
    db.team.overrides = [...db.team.overrides.filter((item) => !(item.memberId === memberId && item.date === date)), override];
    logChange({ memberId, branchId: member.branchIds[0] ?? "ma", by: actorOf(request), kind: "day", date, notify: input.notify !== false });
    db.persist();
    return HttpResponse.json(override);
  }),

  http.delete(`${BASE}/team/schedule/override`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    const url = new URL(request.url);
    const memberId = url.searchParams.get("memberId") ?? "";
    const date = url.searchParams.get("date") ?? "";
    const member = findMember(memberId);
    if (member && !canEditHours(request, member, "day")) return forbidden("Tu rol no cambia el horario de esta persona.");
    db.team.overrides = db.team.overrides.filter((item) => !(item.memberId === memberId && item.date === date));
    if (member) logChange({ memberId, branchId: member.branchIds[0] ?? "ma", by: actorOf(request), kind: "day", date, notify: url.searchParams.get("notify") !== "false" });
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),
];
