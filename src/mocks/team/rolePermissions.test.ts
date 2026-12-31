import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { rolePermissions } from "./rolePermissions";

const as = (account: string) => {
  const token = `mock-${account}-permisos`;
  db.sessions.set(token, account);
  return async (method: string, path: string, body?: unknown) => {
    const response = await fetch(`http://localhost/api${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, json: response.status === 204 ? null : await response.json() };
  };
};
const with_ = (role: "recepcion" | "admin", row: string, column: string, value: boolean) => {
  const current = rolePermissions(role);
  return { permissions: { ...current, [row]: { ...current[row], [column]: value } } };
};

beforeEach(() => db.reset());

describe("permisos por rol", () => {
  test("cambiar los de un rol cambia a su gente, salvo a quien tiene los suyos", async () => {
    const owner = as("acc_admin");
    const people = db.team.members.filter((member) => member.role === "recepcion");
    const [first] = people;
    const custom = { ...rolePermissions("recepcion"), clients: { view: true, edit: false } };
    db.team = { ...db.team, members: [...db.team.members, { ...first, id: "team-suyo", permissions: custom }] };
    db.team = { ...db.team, members: db.team.members.map((member) => (member.id === first.id ? { ...member, permissions: rolePermissions("recepcion") } : member)) };
    const { status } = await owner("PUT", "/team/role-permissions/recepcion", with_("recepcion", "payroll", "view", true));
    expect(status).toBe(200);
    expect(db.team.members.find((member) => member.id === first.id)?.permissions.payroll?.view).toBe(true);
    expect(db.team.members.find((member) => member.id === "team-suyo")?.permissions).toEqual(custom);
  });

  test("los del dueño no se cambian y recepción no cambia ninguno", async () => {
    expect((await as("acc_admin")("PUT", "/team/role-permissions/owner", { permissions: {} })).status).toBe(403);
    expect((await as("acc_reception")("PUT", "/team/role-permissions/recepcion", with_("recepcion", "payroll", "view", true))).status).toBe(403);
  });

  test("un administrador no cambia los suyos ni da lo que no tiene", async () => {
    const manager = as("acc_manager");
    db.team = { ...db.team, members: db.team.members.map((member) => (member.role === "admin" ? { ...member, permissions: { ...rolePermissions("admin"), permissions: { view: true, edit: true }, payroll: { view: false } } } : member)) };
    expect((await manager("PUT", "/team/role-permissions/admin", with_("admin", "payroll", "view", true))).status).toBe(403);
    expect((await manager("PUT", "/team/role-permissions/recepcion", with_("recepcion", "payroll", "view", true))).status).toBe(403);
  });
});

describe("borrar mi acceso", () => {
  test("pide el nombre, cierra la sesión y no deja volver a entrar", async () => {
    const reception = as("acc_reception");
    expect((await reception("POST", "/me/delete", { confirmation: "Otra persona" })).status).toBe(422);
    expect((await reception("POST", "/me/delete", { confirmation: "Lucía Bernal" })).status).toBe(204);
    expect((await reception("GET", "/me/permissions")).status).toBe(401);
    const login = await as("acc_reception")("POST", "/auth/otp/verify", { phone: "+573005550103", code: "246810" });
    expect(login.status).toBe(401);
  });

  test("el dueño no se borra a sí mismo", async () => {
    expect((await as("acc_admin")("POST", "/me/delete", { confirmation: "x" })).status).toBe(403);
  });
});
