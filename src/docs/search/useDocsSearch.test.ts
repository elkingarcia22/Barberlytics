import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

const prepare = vi.hoisted(() => vi.fn());
vi.mock("./docsSearch", () => ({ breathe: () => Promise.resolve(), prepareDocsSearch: prepare }));

import { createDocsEngine, useDocsEngine } from "./useDocsSearch";

const index = { search: () => ({ groups: [], corrected: "listo" }), find: () => undefined };

beforeEach(() => {
  prepare.mockReset().mockResolvedValue(index);
});
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "connection");
});

describe("el motor de la doc", () => {
  it("lo adelantado sirve al abrir: se arma una sola vez", async () => {
    const engine = createDocsEngine("es", false);
    engine.warm();
    await engine.load?.();
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(engine.search("x").corrected).toBe("listo");
  });

  it("si adelantarlo falla, al abrir se intenta otra vez", async () => {
    prepare.mockRejectedValueOnce(new Error("sin red"));
    const engine = createDocsEngine("es", false);
    engine.warm();
    await vi.waitFor(() => expect(prepare).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve));
    await engine.load?.();
    expect(prepare).toHaveBeenCalledTimes(2);
  });

  it("con el ahorro de datos puesto no se adelanta nada", async () => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    vi.useFakeTimers();
    renderHook(() => useDocsEngine("es", true));
    await vi.advanceTimersByTimeAsync(5000);
    expect(prepare).not.toHaveBeenCalled();
  });

  it("si no, se adelanta solo", async () => {
    vi.useFakeTimers();
    renderHook(() => useDocsEngine("en", true));
    await vi.advanceTimersByTimeAsync(5000);
    vi.useRealTimers();
    await vi.waitFor(() => expect(prepare).toHaveBeenCalledTimes(1));
  });
});
