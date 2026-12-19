import { beforeEach, describe, expect, test } from "vitest";
import { isEmptyFilter, sameFilters, usesBookFilters, usesListFilters } from "@/features/customers/groupFilter";
import { PARAM, fromGroupFilters, matches, paramValue, parseFilters, toGroupFilters, NO_FILTERS } from "@/features/customers2/bookModel";
import type { BookRow } from "@/features/customers2/types";
import { customerGroupSchema, groupFiltersSchema } from "@/features/marketing/campaigns";
import type { ConditionGroup } from "@/lib/conditions";
import { db } from "../db";

const OWNER = "mock-acc_admin-groups";
const call = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });
const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) });

async function bookRows(): Promise<BookRow[]> {
  return (await (await call("/customers-v2")).json()).items;
}

describe("grupos guardados con los filtros de Clientes 2", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("los filtros de la lista van y vuelven como grupo sin perder nada", () => {
    // Arrange
    const filters = { ...NO_FILTERS, stage: "vip" as const, relationship: "barber" as const, tag: "cera mate" };
    // Act
    const group = toGroupFilters(filters);
    // Assert
    expect(fromGroupFilters(group)).toEqual(filters);
    expect(usesBookFilters(group)).toBe(true);
    expect(usesListFilters(group)).toBe(false);
    expect(isEmptyFilter(toGroupFilters(NO_FILTERS))).toBe(true);
  });

  test("un grupo de antes (sin las claves nuevas) es el mismo que el de hoy con ellas vacías", () => {
    const old = { segment: "frequent", alert: null, tag: null, source: null };
    expect(sameFilters(old, { ...old, stage: null, reason: null })).toBe(true);
    expect(usesBookFilters(old)).toBe(false);
    expect(usesListFilters(old)).toBe(true);
    expect(fromGroupFilters({ ...old, stage: "ya-no-existe" }).stage).toBeNull();
  });

  test("el tamaño del grupo es el que se ve en Clientes 2 con esos filtros", async () => {
    // Arrange
    const rows = await bookRows();
    const filters = { ...NO_FILTERS, stage: "repeat" as const, relationship: "shop" as const };
    const expected = rows.filter((row) => matches(row, filters)).length;
    expect(expected).toBeGreaterThan(0);
    // Act
    const created = await call("/customers/groups", post({ name: "Repiten, de la tienda", filters: toGroupFilters(filters) }));
    // Assert
    expect(created.status).toBe(201);
    const group = await created.json();
    expect(group.size).toBe(expected);
    expect(group.filters).toMatchObject({ stage: "repeat", relationship: "shop", segment: null, alert: null });
  });

  test("el motivo de seguimiento también arma grupo, y lo que no existe no se guarda", async () => {
    const rows = await bookRows();
    const filters = { ...NO_FILTERS, reason: "slipping" as const };
    const expected = rows.filter((row) => matches(row, filters)).length;
    const group = await (await call("/customers/groups", post({ name: "Se están alejando", filters: { ...toGroupFilters(filters), condition: "inventada" } }))).json();
    expect(group.size).toBe(expected);
    expect(group.filters.condition).toBeNull();
    // Solo con un valor que no existe no hay grupo: sería «todos».
    expect((await call("/customers/groups", post({ name: "Nada", filters: { stage: "inventada" } }))).status).toBe(422);
  });

  test("la vista previa de una campaña a esos filtros cuenta a los mismos clientes", async () => {
    const rows = await bookRows();
    const filters = { ...NO_FILTERS, condition: "late" as const };
    const expected = rows.filter((row) => matches(row, filters)).length;
    const response = await call("/campaigns/preview", post({ filters: toGroupFilters(filters), body: "Hola {nombre}, te esperamos." }));
    // Fuera de la franja legal la vista previa igual responde: dice a quién y cuándo saldría.
    expect(response.status).toBe(200);
    expect((await response.json()).audience).toBe(expected);
  });

  test("las condiciones se guardan en el grupo, cuentan lo mismo que la lista y van y vuelven por la dirección", async () => {
    // Arrange
    const rows = await bookRows();
    const conditions: ConditionGroup = { match: "all", items: [{ field: "visits", operator: "gte", value: 5 }, { match: "any", items: [{ field: "next", operator: "is", value: ["no"] }, { field: "stage", operator: "is", value: ["vip"] }] }] };
    const filters = { ...NO_FILTERS, conditions };
    const expected = rows.filter((row) => matches(row, filters)).length;
    expect(expected).toBeGreaterThan(0);
    expect(expected).toBeLessThan(rows.length);
    // Act
    const created = await (await call("/customers/groups", post({ name: "Cinco o más", filters: toGroupFilters(filters) }))).json();
    const group = customerGroupSchema.parse(created);
    // Assert
    expect(group.size).toBe(expected);
    expect(fromGroupFilters(group.filters)).toEqual(filters);
    expect(sameFilters(group.filters, toGroupFilters(filters))).toBe(true);
    expect(sameFilters(group.filters, toGroupFilters(NO_FILTERS))).toBe(false);
    expect(parseFilters(new URLSearchParams({ [PARAM.conditions]: paramValue("conditions", conditions) ?? "" }))).toEqual(filters);
  });

  test("una condición que no se entiende no se quita en silencio: ni el grupo ni la campaña pasan", async () => {
    const filters = { ...toGroupFilters({ ...NO_FILTERS, stage: "vip" }), conditions: { match: "all", items: [{ field: "inventado", operator: "gte", value: 5 }] } };
    const group = await call("/customers/groups", post({ name: "Con algo raro", filters }));
    expect(group.status).toBe(422);
    expect((await group.json()).fields.filters[0]).toContain("condición");
    const preview = await call("/campaigns/preview", post({ filters, body: "Hola, vuelve pronto" }));
    expect(preview.status).toBe(422);
    expect((await preview.json()).fields.audience[0]).toContain("condición");
  });

  test("lo guardado de promociones, experiencia y momento llega a la pantalla", () => {
    const filters = toGroupFilters({ ...NO_FILTERS, promo: "responds", experience: "good", moment: "some" });
    expect(fromGroupFilters(groupFiltersSchema.parse(filters))).toMatchObject({ promo: "responds", experience: "good", moment: "some" });
  });
});
