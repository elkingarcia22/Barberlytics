import { describe, expect, test } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import type * as React from "react";
import { useUrlState, writeUrlParams } from "./useUrlState";

describe("writeUrlParams", () => {
  test("pone lo que cambia y conserva lo demás", () => {
    const next = writeUrlParams(new URLSearchParams("a=1&b=2"), { b: "3" });
    expect(next.toString()).toBe("a=1&b=3");
  });

  test("borra lo nulo, lo vacío y lo que vale lo mismo que su valor por defecto", () => {
    const next = writeUrlParams(new URLSearchParams("a=1&b=2&c=3&d=4"), { a: null, b: "", c: undefined, d: "all" }, { d: "all" });
    expect(next.toString()).toBe("");
  });

  test("no toca el original", () => {
    const current = new URLSearchParams("a=1");
    writeUrlParams(current, { a: "2" });
    expect(current.toString()).toBe("a=1");
  });
});

describe("useUrlState", () => {
  function setup(route: string, defaults?: Record<string, string>) {
    const wrapper = ({ children }: { children: React.ReactNode }) => <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>;
    return renderHook(() => ({ url: useUrlState(defaults), location: useLocation() }), { wrapper });
  }

  test("lee el valor de la URL o, si falta, el valor por defecto", () => {
    const { result } = setup("/x?tab=datos", { vista: "all" });
    expect(result.current.url.get("tab")).toBe("datos");
    expect(result.current.url.get("vista")).toBe("all");
    expect(result.current.url.get("nada")).toBeNull();
  });

  test("escribe varios valores en una sola navegación y omite los que vuelven al defecto", () => {
    const { result } = setup("/x?vista=open&q=ana", { vista: "all" });
    act(() => result.current.url.setMany({ vista: "all", tab: "seguimiento" }));
    expect(result.current.location.search).toBe("?q=ana&tab=seguimiento");
    act(() => result.current.url.set("q", null));
    expect(result.current.location.search).toBe("?tab=seguimiento");
  });
});
