import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { OTP_CODE } from "../handlers";

const as = (account: string, headers: Record<string, string> = {}) => {
  const token = `mock-${account}-cuenta`;
  db.sessions.set(token, account);
  return call({ authorization: `Bearer ${token}`, ...headers });
};
const call = (headers: Record<string, string> = {}) => async (method: string, path: string, body?: unknown) => {
  const response = await fetch(`http://localhost/api${path}`, { method, headers: { "content-type": "application/json", ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, json: response.status === 204 ? null : await response.json() };
};
const anyone = call();
const alsoBarber = (memberId: string) => {
  db.team = { ...db.team, members: db.team.members.map((member) => (member.id === memberId ? { ...member, isAlsoBarber: true } : member)) };
};

beforeEach(() => {
  db.reset();
  db.loginFailures.clear();
});

describe("mi cuenta", () => {
  test("el idioma queda en la cuenta y uno que no existe se rechaza", async () => {
    const owner = as("acc_admin");
    expect((await owner("PUT", "/me/language", { language: "xx" })).status).toBe(422);
    expect((await owner("PUT", "/me/language", { language: "en" })).status).toBe(204);
    expect((await owner("GET", "/auth/me")).json.language).toBe("en");
  });

  test("la agenda se conecta con un enlace nuevo cada vez y solo quien atiende tiene una", async () => {
    const barber = as("acc_barber");
    const first = (await barber("POST", "/me/calendar-feed")).json.url;
    const second = (await barber("POST", "/me/calendar-feed")).json.url;
    expect(first).toMatch(/\.ics$/);
    expect(second).not.toBe(first);
    expect((await barber("DELETE", "/me/calendar-feed")).status).toBe(204);
    expect((await barber("GET", "/me/calendar-feed")).json).toEqual({ connected: false, url: null });
    expect((await as("acc_reception")("GET", "/me/calendar-feed")).status).toBe(403);
  });
});

describe("dos perfiles", () => {
  test("quien administra y atiende cambia a barbero de verdad: sin los permisos del dueño", async () => {
    alsoBarber("team-01");
    const owner = as("acc_admin");
    expect((await owner("GET", "/auth/me")).json.profiles).toEqual(["owner", "barbero-comision"]);
    expect((await owner("POST", "/me/profile", { role: "barbero-comision" })).json.teamRole).toBe("barbero-comision");
    expect((await owner("PUT", "/team/role-permissions/recepcion", { permissions: {} })).status).toBe(403);
    expect((await owner("POST", "/me/profile", { role: "owner" })).json.teamRole).toBe("owner");
  });

  test("no se toma un perfil ajeno y sin ser barbero solo hay uno", async () => {
    const reception = as("acc_reception");
    expect((await reception("POST", "/me/profile", { role: "owner" })).status).toBe(403);
    expect((await reception("GET", "/auth/me")).json.profiles).toBeUndefined();
  });

  test("los avisos llegan de los dos perfiles y dicen de cuál son", async () => {
    alsoBarber("team-01");
    const { json } = await as("acc_admin")("GET", "/notifications?branchId=ma&role=owner");
    expect(json.items.length).toBeGreaterThan(0);
    expect(json.items.every((item: { profile?: string }) => item.profile === "owner" || item.profile === "barbero-comision")).toBe(true);
    const ids = json.items.map((item: { id: string }) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("entrar", () => {
  test("con el correo se entra igual y uno desconocido responde lo mismo al pedir el código", async () => {
    const { email } = (await as("acc_admin")("GET", "/auth/me")).json;
    expect((await anyone("POST", "/auth/otp/request", { email })).status).toBe(204);
    expect((await anyone("POST", "/auth/otp/request", { email: "nadie@example.com" })).status).toBe(204);
    expect((await anyone("POST", "/auth/otp/verify", { email, code: OTP_CODE })).status).toBe(200);
    expect((await anyone("POST", "/auth/otp/verify", { email: "nadie@example.com", code: OTP_CODE })).status).toBe(401);
  });

  test("recepción entra con la contraseña de su ficha; otra la anula y quitarla la apaga", async () => {
    const owner = as("acc_admin");
    const path = "/team/members/team-03/password";
    const phone = (await as("acc_reception")("GET", "/auth/me")).json.phone;
    const enter = (password: string) => anyone("POST", "/auth/password/verify", { phone, password });
    const first = (await owner("POST", path)).json.password;
    expect((await owner("GET", path)).json).not.toHaveProperty("password");
    expect((await enter(first)).status).toBe(200);
    const second = (await owner("POST", path)).json.password;
    expect((await enter(first)).status).toBe(401);
    expect((await enter(second)).status).toBe(200);
    await owner("DELETE", path);
    expect((await enter(second)).status).toBe(401);
  });

  test("solo quien administra la genera, y solo para recepción", async () => {
    expect((await as("acc_reception")("POST", "/team/members/team-03/password")).status).toBe(403);
    expect((await as("acc_admin")("POST", "/team/members/team-04/password")).status).toBe(422);
  });

  test("sin contraseña activada, el fallo es el mismo que con un número que no existe, y cuatro bloquean", async () => {
    const known = await anyone("POST", "/auth/password/verify", { phone: "+573001234567", password: "x" });
    const unknown = await anyone("POST", "/auth/password/verify", { phone: "+573009999999", password: "x" });
    expect(known.json.message).toBe(unknown.json.message);
    for (let attempt = 0; attempt < 3; attempt++) await anyone("POST", "/auth/password/verify", { phone: "+573001234567", password: "x" });
    expect((await anyone("POST", "/auth/password/verify", { phone: "+573001234567", password: "x" })).status).toBe(429);
  });

  test("el celular nuevo vale cuando su código vuelve; hasta entonces sirve el de antes", async () => {
    const before = "+573005550103";
    const after = "+573005550199";
    expect((await anyone("POST", "/auth/change-number/otro", { phone: after })).status).toBe(404);
    expect((await anyone("POST", "/auth/change-number/cambio-demo", { phone: "+573001234567" })).status).toBe(409);
    expect((await anyone("POST", "/auth/change-number/cambio-demo", { phone: after })).status).toBe(204);
    expect((await anyone("POST", "/auth/otp/verify", { phone: before, code: OTP_CODE })).status).toBe(200);
    expect((await anyone("POST", "/auth/otp/verify", { phone: after, code: OTP_CODE })).json.user.phone).toBe(after);
    expect((await anyone("POST", "/auth/otp/verify", { phone: before, code: OTP_CODE })).status).toBe(401);
  });

  test("con dos empresas se elige, y en la del plan vencido no se trabaja", async () => {
    const session = (await anyone("POST", "/auth/otp/verify", { phone: "+573007654321", code: OTP_CODE })).json;
    expect(session.companies.map((item: { status: string }) => item.status)).toEqual(["active", "expired"]);
    const manager = call({ authorization: `Bearer ${session.accessToken}` });
    await manager("POST", "/me/company", { companyId: "cmp_norte" });
    expect((await manager("GET", "/plan/state")).json.status).toBe("expired");
    await manager("POST", "/me/company", { companyId: "cmp_demo" });
    expect((await manager("GET", "/plan/state")).json.status).not.toBe("expired");
  });
});
