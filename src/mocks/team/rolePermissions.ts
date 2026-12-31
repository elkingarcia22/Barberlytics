import { delay, http, HttpResponse } from "msw";
import { db, type MockTeamRole } from "../db";
import { mockLatency } from "../latency";
import { allows, forbidden, isBarber, sessionOf, unauthorized, type MockSession } from "../session";
import { PERMISSION_ROWS, ROLE_PERMISSION_DEFAULTS, type MockPermissions } from "./seed";

/**
 * Los permisos de cada rol, editables. Cambiar los de un rol cambia los de todas las personas de ese rol que no tienen
 * los suyos: a quien se le personalizó la ficha no se le toca.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);
const ROLES = Object.keys(ROLE_PERMISSION_DEFAULTS) as MockTeamRole[];
const isRole = (value: unknown): value is MockTeamRole => ROLES.includes(value as MockTeamRole);

/** Los de ese rol hoy: los que guardó la barbería o los de fábrica. */
export const rolePermissions = (role: MockTeamRole): MockPermissions => (role === "owner" ? ROLE_PERMISSION_DEFAULTS.owner : (db.team.rolePermissions?.[role] ?? ROLE_PERMISSION_DEFAULTS[role]));

/** Recorta la matriz a las columnas que existen en cada fila. */
export function sanitizePermissions(input: unknown, fallback: MockPermissions): MockPermissions {
  if (!input || typeof input !== "object") return fallback;
  return Object.fromEntries(
    PERMISSION_ROWS.flatMap((row) => {
      const cells = (input as Record<string, unknown>)[row.id];
      if (!cells || typeof cells !== "object") return [];
      return [[row.id, Object.fromEntries(row.columns.flatMap((column) => {
        const value = (cells as Record<string, unknown>)[column];
        return typeof value === "boolean" ? [[column, value]] : [];
      }))]];
    })
  );
}

/** Las casillas encendidas, para comparar sin que importe el orden ni un `false` de más. */
const granted = (permissions: MockPermissions): string[] => Object.entries(permissions).flatMap(([row, cells]) => Object.entries(cells).flatMap(([column, on]) => (on ? [`${row}.${column}`] : []))).sort();
const isSame = (a: MockPermissions, b: MockPermissions): boolean => granted(a).join() === granted(b).join();

/** El dueño edita todos menos el suyo; el administrador, los de quienes gestiona. */
const canEditRole = (session: MockSession, role: MockTeamRole): boolean => role !== "owner" && (session.teamRole === "owner" || (role !== "admin" && session.teamRole === "admin" && allows(session, "permissions", "edit")));

const view = () => ({ roles: Object.fromEntries(ROLES.map((role) => [role, rolePermissions(role)])) });

export const rolePermissionHandlers = [
  /* Lo que puede hacer quien entró, tal como lo tiene hoy el servidor: la app lo vuelve a pedir cada rato. */
  http.get(`${BASE}/me/permissions`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const own = db.team.members.find((member) => member.id === session.memberId && member.role === session.teamRole)?.permissions;
    return HttpResponse.json({ role: session.teamRole, permissions: session.teamRole === "owner" ? ROLE_PERMISSION_DEFAULTS.owner : (own ?? rolePermissions(session.teamRole)) });
  }),

  http.get(`${BASE}/team/role-permissions`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (isBarber(session)) return forbidden("Los permisos los ve quien gestiona al equipo.");
    return HttpResponse.json(view());
  }),

  http.put(`${BASE}/team/role-permissions/:role`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const role = params.role;
    if (!isRole(role)) return HttpResponse.json({ code: "not_found", message: "Ese rol no existe." }, { status: 404 });
    if (!canEditRole(session, role)) return forbidden("Tu rol no puede cambiar esos permisos.");
    const before = rolePermissions(role);
    const next = sanitizePermissions(((await request.json().catch(() => ({}))) as { permissions?: unknown }).permissions, before);
    // Nadie da lo que no tiene: si no, un administrador se saltaría sus propios límites con otra cuenta.
    const had = new Set(granted(before));
    const beyond = granted(next).filter((cell) => !had.has(cell)).some((cell) => {
      const [row, column] = cell.split(".") as [string, Parameters<typeof allows>[2]];
      return !allows(session, row, column);
    });
    if (beyond) return forbidden("Solo puedes dar permisos que tú también tienes.");
    db.team = {
      ...db.team,
      rolePermissions: { ...db.team.rolePermissions, [role]: next },
      members: db.team.members.map((member) => (member.role === role && isSame(member.permissions, before) ? { ...member, permissions: next } : member)),
    };
    db.persist();
    return HttpResponse.json(view());
  }),

  /* Quitar el propio acceso: la ficha queda inactiva y la sesión se cierra. El negocio y su historial no se tocan. */
  http.post(`${BASE}/me/delete`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (session.teamRole === "owner") return forbidden("El dueño no borra su acceso: borra la barbería o pasa el rol a otra persona.");
    const { confirmation } = (await request.json().catch(() => ({}))) as { confirmation?: unknown };
    if (typeof confirmation !== "string" || confirmation.trim() !== session.account.user.name) return HttpResponse.json({ code: "validation", message: "El nombre no coincide.", fields: { confirmation: ["Escribe tu nombre tal cual."] } }, { status: 422 });
    db.team = { ...db.team, members: db.team.members.map((member) => (member.id === session.memberId ? { ...member, status: "inactive" } : member)) };
    for (const [token, accountId] of [...db.sessions]) if (accountId === session.account.id) db.sessions.delete(token);
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),
];
