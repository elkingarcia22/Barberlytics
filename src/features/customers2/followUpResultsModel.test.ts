import { describe, expect, test } from "vitest";
import type { ResultCase } from "./followUpTypes";
import { matchesResultExceptStatus, parseResultsFilters } from "./followUpResultsModel";

const caseWith = (channel: ResultCase["channel"]) => ({ channel, reason: "late", assignee: { kind: "desk", barberId: null }, response: null, startedAt: "2026-11-20T15:00:00.000Z" }) as unknown as ResultCase;

describe("filtros de Resultados", () => {
  test("el canal sale de la URL y solo acepta mensaje o llamada", () => {
    expect(parseResultsFilters(new URLSearchParams("rcanal=call")).channel).toBe("call");
    expect(parseResultsFilters(new URLSearchParams("rcanal=fax")).channel).toBeNull();
  });

  test("filtrar por canal deja solo los casos que se buscaron por ahí", () => {
    const filters = parseResultsFilters(new URLSearchParams("rcanal=message"));
    expect(matchesResultExceptStatus(caseWith("message"), filters)).toBe(true);
    expect(matchesResultExceptStatus(caseWith("call"), filters)).toBe(false);
    expect(matchesResultExceptStatus(caseWith(null), filters)).toBe(false);
  });
});
