import { describe, expect, test } from "vitest";
import { buildAccess } from "@/features/access";
import { buildSettingsGroups } from "@/features/settings/settingsCatalog";
import { buildAppNavigation, findActiveNavId, withSettings } from "./navigation";

const key = (value: string) => value;
const menuOf = (role: "owner" | "barbero-comision") => {
  const access = buildAccess({ role });
  return withSettings(buildAppNavigation(key, access), key, buildSettingsGroups(key, access));
};
const configurationOf = (role: "owner" | "barbero-comision") => menuOf(role).flatMap((entry) => (entry.kind === "item" && entry.id === "configuracion" ? [entry] : []))[0];

describe("los ajustes en el menú", () => {
  test("van en su grupo, antes de «Recursos», con la pantalla que los reúne al final", () => {
    const menu = menuOf("owner");
    expect(menu.flatMap((entry) => (entry.kind === "group" ? [entry.label] : []))).toEqual(["nav.settings", "nav.resources"]);
    const children = configurationOf("owner")?.children ?? [];
    expect(children.map((child) => child.label)).toEqual([...buildSettingsGroups(key).map((group) => group.label), "settings.all"]);
    expect(children.at(-1)?.path).toBe("/configuracion");
  });

  test("cada rol ve solo los suyos", () => {
    const leaves = (configurationOf("barbero-comision")?.children ?? []).flatMap((child) => (child.children ?? []).map((leaf) => leaf.path));
    expect(leaves).toContain("/configuracion/preferencias");
    expect(leaves).not.toContain("/configuracion/impuestos");
  });

  test("en un ajuste se sabe dónde se está, y un módulo del mismo nombre no se confunde", () => {
    expect(findActiveNavId("/configuracion/nomina")).toBe("config-ajuste-nomina");
    expect(findActiveNavId("/configuracion")).toBe("configuracion-todo");
    expect(findActiveNavId("/nomina")).toBe("nomina");
  });

  test("los ids no se repiten", () => {
    const ids = menuOf("owner").flatMap((entry) => (entry.kind === "item" ? [entry.id, ...(entry.children ?? []).flatMap((child) => [child.id, ...(child.children ?? []).map((leaf) => leaf.id)])] : []));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
