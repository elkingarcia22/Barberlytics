import { delay, http, HttpResponse, type DefaultBodyType } from "msw";
import { isValidTaxId, packOf, type TaxIdKind } from "@/features/settings/countryPack";
import { normalizePromoCode } from "@/features/booking/pricing";
import { usesOf } from "../marketing/coupons";
import { defaultWeekHours, parseWeekHours, type WeekHours } from "@/features/branches/branchHours";
import { accountById, db } from "../db";
import { forbidden, hasStepUp, isManager, sessionOf, stepUpRequired } from "../session";
import { GATEWAY_SPECS, isGatewayProvider, keyLooksValid } from "@/features/settings/gatewayProviders";
import { branchesWithOwn, canDifferByBranch, sectionOf, setOwnSection } from "./sections";
import type { MockListItem, MockSettingsList, MockSettingsSection } from "./seed";
import { planHandlers, withMethods } from "./plan";
import { mockLatency } from "../latency";
import { WALK_IN_CLIENT } from "../calendar/seed";
import { deriveProfile } from "../customers/seed";

/**
 * Los endpoints de configuración del backend simulado. Reproducen
 * docs/API_CONTRACT.md (sección «Configuración»): un documento por ajuste
 * (`/settings/:section`) y cinco listas con alta, edición y borrado
 * (`/settings/lists/:list`).
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const SECTIONS: readonly MockSettingsSection[] = ["business", "booking", "pricing", "tips", "cardFee", "commissions", "payrollCycle", "notifications", "company", "billing", "marketing"];
const LISTS: readonly MockSettingsList[] = ["branches", "closures", "taxGroups", "devices", "gateways", "coupons"];
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
/** Cuántas fotos caben en la ficha de una sucursal. */
const MAX_BRANCH_PHOTOS = 5;
const PHOTO = /^(data:image\/(png|jpeg|webp);base64,|https:\/\/|\/)/;
const URL_LIKE = /^https?:\/\/\S+\.\S+/;

type Fields = Record<string, string[]>;
type Body = Record<string, unknown>;

function error(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return HttpResponse.json({ code, message, ...extra }, { status });
}

function requireAuth(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const accountId = token ? db.sessions.get(token) : undefined;
  return accountById(accountId) ?? null;
}

const asRecord = (body: DefaultBodyType | unknown): Body => (body && typeof body === "object" && !Array.isArray(body) ? (body as Body) : {});
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const between = (value: unknown, min: number, max: number): boolean => {
  const n = num(value);
  return n !== null && n >= min && n <= max;
};

/** Lo que el servidor no deja pasar en cada documento; el resto lo valida el formulario. */
const SECTION_RULES: Partial<Record<MockSettingsSection, (body: Body) => Fields>> = {
  business: (body) => {
    const fields: Fields = {};
    for (const key of ["website", "instagram", "facebook", "googleMaps"]) {
      const value = text(body[key]);
      if (value && !URL_LIKE.test(value)) fields[key] = ["Escribe un enlace completo, con https://."];
    }
    if (text(body.openTime) >= text(body.closeTime)) fields.closeTime = ["El cierre tiene que ser después de la apertura."];
    return fields;
  },
  booking: (body) => {
    const fields: Fields = {};
    if (!between(body.minNotice, 0, 10_000)) fields.minNotice = ["Escribe la anticipación mínima."];
    if (!between(body.lateFeePercent, 0, 100)) fields.lateFeePercent = ["El cargo va de 0 a 100 %."];
    if (!between(body.maxCancellations, 0, 99)) fields.maxCancellations = ["Escribe un número de 0 a 99."];
    const surge = asRecord(body.surge);
    if (surge.enabled === true && !between(surge.occupancy, 1, 100)) fields.surge = ["La ocupación va de 1 a 100 %."];
    return fields;
  },
  tips: (body): Fields => {
    const options = Array.isArray(body.options) ? body.options.map(asRecord) : [];
    if (options.some((option) => !between(option.value, 0.01, 100_000))) return { options: ["Cada opción necesita un valor mayor que cero."] };
    const keys = options.map((option) => `${String(option.type)}:${String(option.value)}`);
    if (new Set(keys).size !== keys.length) return { options: ["Hay dos opciones iguales."] };
    return {};
  },
  cardFee: (body): Fields => {
    if (body.enabled !== true) return {};
    const fields: Fields = {};
    if (text(body.name).length < 2) fields.name = ["Ponle un nombre al recargo."];
    if (!between(body.rate, 0.01, 100_000)) fields.rate = ["Escribe un valor mayor que cero."];
    return fields;
  },
  payrollCycle: (body): Fields => (between(body.startDay, 1, 31) ? {} : { startDay: ["Elige un día del 1 al 31."] }),
  company: (body): Fields => (text(body.name).length < 2 ? { name: ["Escribe el nombre de la empresa."] } : {}),
  marketing: (body): Fields => {
    const fields: Fields = {};
    const referral = asRecord(body.referral);
    if (referral.enabled === true && !between(referral.reward, 0.01, 1_000_000)) fields.reward = ["Escribe el premio por referido."];
    if (referral.maxPerReferrer !== undefined && referral.maxPerReferrer !== null && !between(referral.maxPerReferrer, 0, 1000)) fields.maxPerReferrer = ["Entre 0 (sin tope) y 1000."];
    const automations = asRecord(body.automations);
    for (const key of ["thanks", "review"]) {
      const delayHours = asRecord(automations[key]).delayHours;
      if (delayHours !== undefined && !between(delayHours, 0, 72)) fields[`${key}Delay`] = ["Entre 0 y 72 horas."];
    }
    return fields;
  },
};

const COUPON_CODE = /^[A-Z0-9]{3,20}$/;

const TAX_ID_ERRORS: Readonly<Record<TaxIdKind, string>> = {
  nit: "El NIT no cuadra con su dígito de verificación.",
  rfc: "El RFC no tiene la forma del SAT (letras, fecha AAMMDD y homoclave).",
  ein: "El EIN son nueve dígitos: 12-3456789.",
};

const LIST_RULES: Record<MockSettingsList, (body: Body, currentId: string | null) => Fields> = {
  branches: (body, currentId) => {
    const fields: Fields = {};
    const name = text(body.name);
    if (name.length < 2) fields.name = ["Escribe el nombre de la sucursal."];
    else if (db.settings.lists.branches.some((item) => item.id !== currentId && text(item.name).toLowerCase() === name.toLowerCase())) fields.name = ["Ya hay una sucursal con ese nombre."];
    for (const key of ["country", "state", "city", "timezone", "currency"]) if (!text(body[key])) fields[key] = ["Este dato es obligatorio."];
    if (text(body.phone).replace(/\D/g, "").length < 8) fields.phone = ["Escribe un teléfono válido."];
    if (body.hours !== undefined && !parseWeekHours(body.hours)) fields.hours = ["Cada día abierto necesita apertura y cierre, y el cierre después de la apertura."];
    // La identificación fiscal con la forma de su país (NIT con dígito de verificación, RFC, EIN).
    const pack = packOf(text(body.country));
    if (pack && !isValidTaxId(pack.country, text(body.taxId))) fields.taxId = [TAX_ID_ERRORS[pack.taxIdKind]];
    if (text(body.googleMaps) && !URL_LIKE.test(text(body.googleMaps))) fields.googleMaps = ["Pega el enlace completo, con https://."];
    if (body.photos !== undefined && (!Array.isArray(body.photos) || body.photos.length > MAX_BRANCH_PHOTOS || body.photos.some((photo) => !PHOTO.test(text(photo))))) fields.photos = [`Hasta ${MAX_BRANCH_PHOTOS} fotos en PNG, JPG o WebP.`];
    const taxGroupId = body.taxGroupId ?? null;
    if (taxGroupId !== null && !db.settings.lists.taxGroups.some((item) => item.id === taxGroupId)) fields.taxGroupId = ["Ese impuesto no existe."];
    const gatewayId = body.gatewayId ?? null;
    if (gatewayId !== null && !db.settings.lists.gateways.some((item) => item.id === gatewayId)) fields.gatewayId = ["Esa pasarela no existe."];
    return fields;
  },
  closures: (body) => {
    const fields: Fields = {};
    const start = text(body.startDate);
    const end = text(body.endDate);
    if (!DAY_KEY.test(start)) fields.startDate = ["Elige la fecha de inicio."];
    if (!DAY_KEY.test(end)) fields.endDate = ["Elige la fecha de fin."];
    else if (DAY_KEY.test(start) && end < start) fields.endDate = ["El fin no puede ser antes del inicio."];
    if (!Array.isArray(body.branchIds) || body.branchIds.length === 0) fields.branchIds = ["Elige al menos una sucursal."];
    return fields;
  },
  taxGroups: (body, currentId) => {
    const fields: Fields = {};
    const name = text(body.name);
    if (name.length < 2) fields.name = ["Escribe el nombre del impuesto."];
    else if (db.settings.lists.taxGroups.some((item) => item.id !== currentId && text(item.name).toLowerCase() === name.toLowerCase())) fields.name = ["Ya hay un impuesto con ese nombre."];
    const taxes = Array.isArray(body.taxes) ? body.taxes.map(asRecord) : [];
    if (taxes.length === 0 || taxes.some((tax) => text(tax.name).length < 1 || !between(tax.percent, 0.01, 100))) fields.taxes = ["Cada tasa necesita nombre y un porcentaje entre 0 y 100."];
    return fields;
  },
  devices: (body, currentId) => {
    const fields: Fields = {};
    if (text(body.name).length < 2) fields.name = ["Ponle un nombre al datáfono."];
    const serial = text(body.serial);
    if (serial.length < 4) fields.serial = ["Escribe el serial."];
    else if (db.settings.lists.devices.some((item) => item.id !== currentId && text(item.serial) === serial)) fields.serial = ["Ese serial ya está registrado."];
    if (text(body.tpn).length < 4) fields.tpn = ["Escribe el TPN."];
    const branchId = body.branchId ?? null;
    if (branchId !== null && !isBranch(text(branchId))) fields.branchId = ["Esa sucursal no existe."];
    return fields;
  },
  coupons: (body, currentId) => {
    const fields: Fields = {};
    const code = normalizePromoCode(text(body.code));
    if (!COUPON_CODE.test(code)) fields.code = ["De 3 a 20 letras o números, sin espacios."];
    else if (db.settings.lists.coupons.some((item) => item.id !== currentId && normalizePromoCode(text(item.code)) === code)) fields.code = ["Ya hay un cupón con ese código."];
    const percent = body.type !== "amount";
    if (!between(body.value, 0.01, percent ? 100 : 1_000_000)) fields.value = [percent ? "Un porcentaje entre 1 y 100." : "Escribe cuánto descuenta."];
    const from = text(body.validFrom);
    const to = text(body.validTo);
    if (from && !DAY_KEY.test(from)) fields.validFrom = ["Esa fecha no es válida."];
    if (to && !DAY_KEY.test(to)) fields.validTo = ["Esa fecha no es válida."];
    else if (from && to && to < from) fields.validTo = ["El fin no puede ser antes del inicio."];
    for (const key of ["maxUses", "perClient", "minAppointments"]) if (body[key] !== null && body[key] !== undefined && !between(body[key], 1, 100_000)) fields[key] = ["Un número desde 1, o vacío para no poner tope."];
    return fields;
  },
  gateways: (body, currentId) => {
    const fields: Fields = {};
    const current = currentId ? db.settings.lists.gateways.find((item) => item.id === currentId) : undefined;
    // El proveedor no cambia al editar: otra cuenta es otra pasarela.
    const provider = current ? current.provider : body.provider;
    if (!isGatewayProvider(provider)) return { provider: ["Elige la pasarela."] };
    if (text(body.name).length < 2) fields.name = ["Ponle un nombre a la pasarela."];
    if (!keyLooksValid(provider, "public", text(body.publicKey))) fields.publicKey = [`Esa no es una clave pública de ${GATEWAY_SPECS[provider].name}.`];
    const secret = text(body.secretKey);
    if (!current && !secret) fields.secretKey = ["Escribe la clave secreta."];
    else if (secret && !keyLooksValid(provider, "secret", secret)) fields.secretKey = [`Esa no es una clave secreta de ${GATEWAY_SPECS[provider].name}.`];
    return fields;
  },
};

/** Lo que no se puede borrar porque una sucursal lo usa: la sucursal se quedaría sin impuesto o sin cobro. */
const IN_USE: Partial<Record<MockSettingsList, { key: string; message: string }>> = {
  taxGroups: { key: "taxGroupId", message: "Hay sucursales que cobran con este impuesto. Cámbiales el impuesto antes de borrarlo." },
  gateways: { key: "gatewayId", message: "Hay sucursales que cobran con esta pasarela. Cámbiales la pasarela antes de borrarla." },
};

const isSection = (value: unknown): value is MockSettingsSection => SECTIONS.includes(value as MockSettingsSection);
const isList = (value: unknown): value is MockSettingsList => LISTS.includes(value as MockSettingsList);

/** Lo que una lista guarda de cada fila: nunca el secreto de un datáfono ni de una pasarela. */
function listRow(list: MockSettingsList, body: Body, current?: MockListItem): Body {
  if (list === "branches") {
    const business = db.settings.sections.business as { openTime?: string; closeTime?: string };
    const hours = parseWeekHours(body.hours) ?? (current?.hours as WeekHours | undefined) ?? defaultWeekHours(business.openTime, business.closeTime);
    // El estado se cambia aparte (`/status`): editar la ficha no apaga una sucursal.
    return { ...Object.fromEntries(Object.entries(body).filter(([key]) => key !== "status")), googleMaps: text(body.googleMaps), photos: Array.isArray(body.photos) ? body.photos : (current?.photos ?? []), taxGroupId: body.taxGroupId ?? null, gatewayId: body.gatewayId ?? null, hours };
  }
  if (list === "gateways") {
    // La clave secreta no se guarda en la fila: vive aparte (storeGatewaySecret).
    const rest = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "secretKey"));
    const provider = current?.provider ?? body.provider;
    return { ...rest, provider, publicKey: text(body.publicKey), name: text(body.name) };
  }
  if (list === "coupons") {
    const count = (value: unknown) => (typeof value === "number" && value >= 1 ? Math.floor(value) : null);
    return {
      code: normalizePromoCode(text(body.code)),
      type: body.type === "amount" ? "amount" : "percent",
      value: Number(body.value) || 0,
      description: text(body.description).slice(0, 200),
      firstVisitOnly: body.firstVisitOnly === true,
      minAppointments: count(body.minAppointments),
      validFrom: text(body.validFrom) || null,
      validTo: text(body.validTo) || null,
      serviceIds: Array.isArray(body.serviceIds) ? body.serviceIds.filter((id): id is string => typeof id === "string") : [],
      maxUses: count(body.maxUses),
      perClient: count(body.perClient),
      active: body.active !== false,
      createdAt: current?.createdAt ?? new Date().toISOString(),
    };
  }
  if (list !== "devices") return body;
  const { authKey, ...rest } = body;
  return { ...rest, branchId: text(body.branchId) || null, hasAuthKey: text(authKey).length > 0 || body.hasAuthKey === true };
}

/** Guarda la clave secreta aparte y marca la fila: conectada si las dos claves tienen la forma del proveedor. */
function storeGatewaySecret(item: MockListItem, secret: string): MockListItem {
  const secrets = secret ? { ...db.settings.gatewaySecrets, [item.id]: secret } : db.settings.gatewaySecrets;
  db.settings = { ...db.settings, gatewaySecrets: secrets };
  const saved = secrets[item.id] ?? "";
  const provider = item.provider;
  const connected = isGatewayProvider(provider) && keyLooksValid(provider, "public", text(item.publicKey)) && keyLooksValid(provider, "secret", saved);
  return { ...item, hasSecret: saved.length > 0, connected };
}

const branchIdOf = (request: Request): string => new URL(request.url).searchParams.get("branchId") ?? "";
const isBranch = (id: string): boolean => db.settings.lists.branches.some((branch) => branch.id === id);

/** Al borrar una sucursal se van sus ajustes propios, y sus datáfonos quedan sin sucursal. */
function forgetBranch(id: string): void {
  const branchSections = Object.fromEntries(Object.entries(db.settings.branchSections ?? {}).filter(([branchId]) => branchId !== id));
  const devices = db.settings.lists.devices.map((device) => (device.branchId === id ? { ...device, branchId: null } : device));
  db.settings = { ...db.settings, branchSections, lists: { ...db.settings.lists, devices } };
}

const listView = (list: MockSettingsList) => {
  const items = db.settings.lists[list];
  // Cuántas veces se usó cada cupón sale de lo canjeado, no se guarda.
  if (list === "coupons") return { items: items.map((item) => ({ ...item, uses: usesOf(text(item.code)) })) };
  if (list !== "branches") return { items };
  /* Cuánta gente trabaja en cada sucursal sale del equipo, no se guarda. */
  return { items: items.map((item) => ({ ...item, teamSize: db.team.members.filter((member) => member.branchIds.includes(item.id) && member.status !== "inactive").length })) };
};

export const settingsHandlers = [
  // Antes que los de `/settings/:section`, que se los quedarían.
  ...planHandlers,

  http.get(`${BASE}/settings/lists/:list`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isList(params.list)) return error(404, "not_found", "Esa lista no existe.");
    return HttpResponse.json(listView(params.list));
  }),

  http.post(`${BASE}/settings/lists/:list`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const list = params.list;
    if (!isList(list)) return error(404, "not_found", "Esa lista no existe.");
    const body = asRecord(await request.json().catch(() => ({})));
    const fields = LIST_RULES[list](body, null);
    if (Object.keys(fields).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields });
    // Guardar la clave secreta de una pasarela es mover dinero: pide confirmar que eres tú.
    if (list === "gateways" && text(body.secretKey) && !hasStepUp(request)) return stepUpRequired();
    const row: MockListItem = { ...listRow(list, body), id: `${list.slice(0, 3)}_${Date.now().toString(36)}`, ...(list === "branches" ? { status: "active", createdAt: new Date().toISOString() } : {}) };
    const item = list === "gateways" ? storeGatewaySecret(row, text(body.secretKey)) : row;
    db.settings = { ...db.settings, lists: { ...db.settings.lists, [list]: [...db.settings.lists[list], item] } };
    db.persist();
    return HttpResponse.json(listView(list), { status: 201 });
  }),

  http.patch(`${BASE}/settings/lists/:list/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const list = params.list;
    if (!isList(list)) return error(404, "not_found", "Esa lista no existe.");
    const current = db.settings.lists[list].find((item) => item.id === params.id);
    if (!current) return error(404, "not_found", "Ese registro no existe.");
    const body = asRecord(await request.json().catch(() => ({})));
    const fields = LIST_RULES[list](body, current.id);
    if (Object.keys(fields).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields });
    if (list === "gateways" && text(body.secretKey) && !hasStepUp(request)) return stepUpRequired();
    const merged: MockListItem = { ...current, ...listRow(list, { ...body, hasAuthKey: current.hasAuthKey }, current), id: current.id };
    const updated = list === "gateways" ? storeGatewaySecret(merged, text(body.secretKey)) : merged;
    db.settings = { ...db.settings, lists: { ...db.settings.lists, [list]: db.settings.lists[list].map((item) => (item.id === current.id ? updated : item)) } };
    db.persist();
    return HttpResponse.json(listView(list));
  }),

  http.delete(`${BASE}/settings/lists/:list/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const list = params.list;
    if (!isList(list)) return error(404, "not_found", "Esa lista no existe.");
    if (!db.settings.lists[list].some((item) => item.id === params.id)) return error(404, "not_found", "Ese registro no existe.");
    if (list === "branches") {
      if (db.settings.lists.branches.length === 1) return error(409, "conflict", "El negocio necesita al menos una sucursal.");
      if (db.team.members.some((member) => member.branchIds.includes(String(params.id)) && member.status !== "inactive")) return error(409, "conflict", "Tiene personas del equipo activas. Muévelas a otra sucursal antes de borrarla.");
    }
    const guard = IN_USE[list];
    if (guard && db.settings.lists.branches.some((branch) => branch[guard.key] === params.id)) return error(409, "conflict", guard.message);
    if (list === "taxGroups" && [...db.services.items, ...db.products.items].some((item) => item.taxGroupId === params.id)) {
      return error(409, "conflict", "Hay servicios o productos con este impuesto. Cámbiaselo antes de borrarlo.");
    }
    if (list === "gateways") {
      const secrets = Object.fromEntries(Object.entries(db.settings.gatewaySecrets).filter(([id]) => id !== String(params.id)));
      db.settings = { ...db.settings, gatewaySecrets: secrets };
    }
    db.settings = { ...db.settings, lists: { ...db.settings.lists, [list]: db.settings.lists[list].filter((item) => item.id !== params.id) } };
    if (list === "branches") forgetBranch(String(params.id));
    db.persist();
    return HttpResponse.json(listView(list));
  }),

  /* La ficha de una sucursal: cuántos clientes y cuánta gente tiene, y hasta cuándo va la licencia del plan. */
  http.get(`${BASE}/settings/branches/:id/summary`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Las sucursales las ven el dueño y el administrador.");
    const id = String(params.id);
    if (!isBranch(id)) return error(404, "not_found", "Esa sucursal no existe.");
    const customers = db.calendar.clients.filter((client) => client.id !== WALK_IN_CLIENT.id && (db.customers.profiles[client.id] ?? deriveProfile(client)).branchId === id).length;
    const team = db.team.members.filter((member) => member.branchIds.includes(id) && member.status !== "inactive").length;
    const { plan } = db.settings.sections.billing as { plan: { name: string; nextInvoiceAt: string } };
    return HttpResponse.json({ customers, team, plan: plan.name, licenseUntil: plan.nextInvoiceAt });
  }),

  /* Activar o desactivar: apagada no sale en el selector ni en la reserva, y conserva todo lo suyo. */
  http.post(`${BASE}/settings/branches/:id/status`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (sessionOf(request)?.teamRole !== "owner") return forbidden("Solo el dueño activa o desactiva una sucursal.");
    const id = String(params.id);
    if (!isBranch(id)) return error(404, "not_found", "Esa sucursal no existe.");
    const status = asRecord(await request.json().catch(() => ({}))).status === "active" ? "active" : "inactive";
    if (status === "inactive" && !db.settings.lists.branches.some((item) => item.id !== id && item.status === "active")) return error(409, "conflict", "El negocio necesita al menos una sucursal activa.");
    db.settings = { ...db.settings, lists: { ...db.settings.lists, branches: db.settings.lists.branches.map((item) => (item.id === id ? { ...item, status } : item)) } };
    db.persist();
    return HttpResponse.json(listView("branches"));
  }),

  /* Probar la conexión con una pasarela: vale con que las dos claves tengan la forma de ese proveedor. */
  http.post(`${BASE}/settings/gateways/test`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const body = asRecord(await request.json().catch(() => ({})));
    const provider = body.provider;
    if (!isGatewayProvider(provider)) return error(422, "validation", "Elige la pasarela.", { fields: { provider: ["Elige la pasarela."] } });
    const publicKey = text(body.publicKey);
    // Sin clave escrita se prueba con la guardada de la pasarela que tiene esa clave pública.
    const saved = db.settings.lists.gateways.find((item) => item.provider === provider && item.publicKey === publicKey);
    const secretKey = text(body.secretKey) || (saved ? (db.settings.gatewaySecrets[saved.id] ?? "") : "");
    const ok = keyLooksValid(provider, "public", publicKey) && keyLooksValid(provider, "secret", secretKey);
    const name = GATEWAY_SPECS[provider].name;
    return HttpResponse.json({ ok, message: ok ? `${name} respondió correctamente.` : `${name} rechazó las claves. Revisa que sean de la misma cuenta y del mismo modo (prueba o producción).` });
  }),

  http.post(`${BASE}/account/delete`, async ({ request }) => {
    await delay(LATENCY_MS);
    const account = requireAuth(request);
    if (!account) return error(401, "unauthorized", "Tu sesión expiró.");
    // Borrar la barbería es solo del dueño (en la plantilla de sesión, `admin`), lo pida la pantalla que lo pida.
    if (account.user.role !== "admin") return error(403, "forbidden", "Solo el dueño puede borrar la barbería.");
    if (!hasStepUp(request)) return stepUpRequired();
    const body = asRecord(await request.json().catch(() => ({})));
    const company = text(db.settings.sections.company.name);
    if (text(body.confirmation) !== company) return error(422, "validation", "El nombre no coincide.", { fields: { confirmation: ["Escribe el nombre de la empresa tal cual."] } });
    /* El mock no borra de verdad: deja la base como recién sembrada y cierra las sesiones. */
    db.reset();
    return new HttpResponse(null, { status: 204 });
  }),

  /* Qué sedes tienen este ajuste distinto al del negocio. */
  http.get(`${BASE}/settings/:section/branches`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isSection(params.section)) return error(404, "not_found", "Ese ajuste no existe.");
    return HttpResponse.json({ branchIds: branchesWithOwn(params.section) });
  }),

  /* La sede vuelve a usar lo del negocio. */
  http.delete(`${BASE}/settings/:section`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const branchId = branchIdOf(request);
    if (!isSection(params.section) || !canDifferByBranch(params.section) || !isBranch(branchId)) return error(404, "not_found", "Ese ajuste no existe.");
    setOwnSection(params.section, branchId, null);
    db.persist();
    return HttpResponse.json(sectionOf(params.section, branchId));
  }),

  http.get(`${BASE}/settings/:section`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isSection(params.section)) return error(404, "not_found", "Ese ajuste no existe.");
    const value = sectionOf(params.section, branchIdOf(request));
    return HttpResponse.json(params.section === "billing" ? withMethods(value) : value);
  }),

  http.put(`${BASE}/settings/:section`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    if (!requireAuth(request)) return error(401, "unauthorized", "Tu sesión expiró.");
    if (!isManager(sessionOf(request)!)) return forbidden("Solo el dueño o el administrador cambian la configuración.");
    const section = params.section;
    if (!isSection(section)) return error(404, "not_found", "Ese ajuste no existe.");
    const body = asRecord(await request.json().catch(() => ({})));
    const fields = SECTION_RULES[section]?.(body) ?? {};
    if (Object.keys(fields).length > 0) return error(422, "validation", "Revisa los campos marcados.", { fields });
    // Con sede, se guarda solo lo suyo; lo general queda como estaba.
    const branchId = branchIdOf(request);
    if (branchId) {
      if (!canDifferByBranch(section)) return error(422, "validation", "Este ajuste es de todo el negocio.");
      if (!isBranch(branchId)) return error(404, "not_found", "Esa sucursal no existe.");
      setOwnSection(section, branchId, body);
      db.persist();
      return HttpResponse.json(sectionOf(section, branchId));
    }
    const current = db.settings.sections[section];
    let next: Body = { ...current, ...body };
    if (section === "booking") next = { ...next, links: current.links };
    if (section === "billing") next = { ...current, details: { ...asRecord(current.details), ...asRecord(body.details) } };
    db.settings = { ...db.settings, sections: { ...db.settings.sections, [section]: next } };
    db.persist();
    return HttpResponse.json(section === "billing" ? withMethods(next) : next);
  }),
];
