import { describe, expect, test } from "vitest";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import type { BookRow } from "@/features/customers2/types";
import { NO_CRITERIA, hasCriteria, lastCaseByClient, rowsMatching } from "./campaignAudienceModel";

const row = (id: string, stage: BookRow["state"]["stage"], branchId = "b1") => ({ id, branchId, preferredBarberId: null, tags: [], state: { stage, condition: null, relationship: { kind: "shop", barberId: null } } }) as unknown as BookRow;
const caseOf = (clientId: string, startedAt: string, status: ResultCase["status"], heldOut = false) => ({ clientId, startedAt, status, heldOut }) as ResultCase;

describe("armar a quién va una campaña", () => {
  const rows = [row("a", "vip"), row("b", "vip", "b2"), row("c", "new")];

  test("sin criterios no va a nadie", () => {
    expect(hasCriteria(NO_CRITERIA)).toBe(false);
    expect(rowsMatching(rows, NO_CRITERIA, new Map())).toEqual([]);
  });

  test("los criterios se suman: etapa y sede", () => {
    const ids = rowsMatching(rows, { ...NO_CRITERIA, stage: "vip", branch: "b2" }, new Map()).map((item) => item.id);
    expect(ids).toEqual(["b"]);
  });

  test("el seguimiento mira el último caso de cada cliente", () => {
    const last = lastCaseByClient([caseOf("a", "2026-11-01", "returned"), caseOf("a", "2026-12-01", "notReturned"), caseOf("c", "2026-12-02", "waiting", true)]);
    expect(rowsMatching(rows, { ...NO_CRITERIA, followUp: "notReturned" }, last).map((item) => item.id)).toEqual(["a"]);
    expect(rowsMatching(rows, { ...NO_CRITERIA, followUp: "heldOut" }, last).map((item) => item.id)).toEqual(["c"]);
    expect(rowsMatching(rows, { ...NO_CRITERIA, followUp: "returned" }, last)).toEqual([]);
  });
});
