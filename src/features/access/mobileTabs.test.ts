import { describe, expect, it } from "vitest";

import { ROLE_DEFAULT_PERMISSIONS } from "@/features/team/permissionsCatalog";
import { buildAccess, TEAM_ROLES } from "./access";
import { hasOwnTab, MAX_MOBILE_TABS, mobileTabsFor, moreEntriesFor } from "./mobileTabs";

const ids = (role: (typeof TEAM_ROLES)[number]) => mobileTabsFor(buildAccess({ role })).map((tab) => tab.id);

describe("pestañas del teléfono por rol", () => {
  it("el dueño aterriza en Inicio y tiene Agenda, Clipper, Clientes y Más", () => {
    expect(ids("owner")).toEqual(["inicio", "agenda", "clipper", "clientes", "mas"]);
  });

  it("al dueño, Caja le queda en «Más»; recepción la tiene de pestaña", () => {
    expect(moreEntriesFor(buildAccess({ role: "owner" })).map((entry) => entry.href)).toContain("/transacciones");
    expect(ids("recepcion")).toEqual(["agenda", "clientes", "clipper", "caja", "mas"]);
    expect(hasOwnTab("owner", "caja")).toBe(false);
    expect(hasOwnTab("recepcion", "caja")).toBe(true);
  });

  it("el barbero aterriza en su agenda y ve su cartera y su pago", () => {
    expect(ids("barbero-comision")).toEqual(["agenda", "cartera", "clipper", "pago", "mas"]);
    expect(ids("barbero-renta")).toEqual(["agenda", "cartera", "clipper", "pago", "mas"]);
  });

  it("nunca hay más de cinco y «Más» siempre es la última", () => {
    for (const role of TEAM_ROLES) {
      const tabs = ids(role);
      expect(tabs.length).toBeLessThanOrEqual(MAX_MOBILE_TABS);
      expect(tabs.at(-1)).toBe("mas");
    }
  });

  it("con todos sus permisos, Clipper queda en el centro", () => {
    for (const role of TEAM_ROLES) expect(ids(role).indexOf("clipper")).toBe(2);
  });

  it("un permiso quitado quita la pestaña", () => {
    const access = buildAccess({ role: "recepcion", permissions: { calendar: { active: true, view: true } } as never });
    expect(mobileTabsFor(access).map((tab) => tab.id)).toEqual(["agenda", "clipper", "mas"]);
  });

  it("el sitio de un permiso quitado lo toma el siguiente destino que sí puede abrir", () => {
    const rest = { ...ROLE_DEFAULT_PERMISSIONS.admin, kpis: undefined } as never;
    const access = buildAccess({ role: "admin", permissions: rest });
    expect(mobileTabsFor(access).map((tab) => tab.id)).toEqual(["agenda", "clientes", "clipper", "caja", "mas"]);
  });

  it("«Más» no repite lo que ya tiene pestaña", () => {
    const access = buildAccess({ role: "owner" });
    const more = moreEntriesFor(access).map((entry) => entry.href);
    expect(more).not.toContain("/calendario");
    expect(more).toContain("/configuracion");
  });
});
