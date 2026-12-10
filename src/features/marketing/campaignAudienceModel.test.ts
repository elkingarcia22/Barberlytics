import { describe, expect, test } from "vitest";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import type { BookRow } from "@/features/customers2/types";
import { NO_CRITERIA, hasCriteria, lastCaseByClient, rowsMatching, toggleAll } from "./campaignAudienceModel";

const row = (id: string, name: string, stage: BookRow["state"]["stage"], branchId = "b1") =>
  ({ id, name, phone: "3001112233", email: "", branchId, preferredBarberId: null, tags: [], source: null, restrictions: [], state: { stage, condition: null, relationship: { kind: "shop", barberId: null }, wonBackAt: null } }) as unknown as BookRow;
const caseOf = (clientId: string, startedAt: string, status: ResultCase["status"], heldOut = false) => ({ clientId, startedAt, status, heldOut }) as ResultCase;

describe("quiénes reciben la campaña", () => {
  const rows = [row("a", "Andrés Gil", "vip"), row("b", "Bruno Paz", "vip", "b2"), row("c", "Camilo Ruiz", "new")];

  test("sin filtros se ven todos", () => {
    expect(hasCriteria(NO_CRITERIA)).toBe(false);
    expect(rowsMatching(rows, NO_CRITERIA, new Map())).toHaveLength(3);
  });

  test("los filtros se suman y el buscador acota", () => {
    expect(rowsMatching(rows, { ...NO_CRITERIA, stage: "vip", branch: "b2" }, new Map()).map((item) => item.id)).toEqual(["b"]);
    expect(rowsMatching(rows, NO_CRITERIA, new Map(), "camilo").map((item) => item.id)).toEqual(["c"]);
  });

  test("el seguimiento mira el último caso de cada cliente", () => {
    const last = lastCaseByClient([caseOf("a", "2026-11-01", "returned"), caseOf("a", "2026-12-01", "notReturned"), caseOf("c", "2026-12-02", "waiting", true)]);
    expect(rowsMatching(rows, { ...NO_CRITERIA, followUp: "notReturned" }, last).map((item) => item.id)).toEqual(["a"]);
    expect(rowsMatching(rows, { ...NO_CRITERIA, followUp: "heldOut" }, last).map((item) => item.id)).toEqual(["c"]);
  });

  test("elegir los que se ven suma; si ya estaban todos, los quita sin tocar a los demás", () => {
    const added = toggleAll(new Set(["z"]), ["a", "b"]);
    expect([...added].sort()).toEqual(["a", "b", "z"]);
    expect([...toggleAll(added, ["a", "b"])]).toEqual(["z"]);
  });
});
