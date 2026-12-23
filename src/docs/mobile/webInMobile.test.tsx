import { fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@/themes";

import { ComponentPage } from "../components/ComponentPage";
import { ALL_ENTRIES } from "../registry";
import type { DocEntry } from "../registry/types";
import { isBrowserOnly, mobileInfo } from "./mobilePlatform";
import { nativeDemoId } from "./nativePreview";
import { setDocsPlatform } from "./platformPreference";

// El marco de la app, sin cargarla: aquí solo importa que esté.
vi.mock("./NativeFrame", () => ({ NativeFrame: ({ title }: { title: string }) => <div data-testid="app" title={title} /> }));
// El comparador sí enseña la web, en su lado.
vi.mock("./PlatformCompare", () => ({ PlatformCompare: () => null }));

const WEB_PIECE = "web-piece";

class NoObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

/** La misma ficha con cada `render` cambiado por una marca: si sale en pantalla, se está enseñando la web. */
function marked<T>(value: T): T {
  if (Array.isArray(value)) return value.map(marked) as T;
  if (typeof value !== "object" || value === null || "$$typeof" in value) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typeof item === "function" ? () => <i data-testid={WEB_PIECE} /> : marked(item)])) as T;
}

const show = (entry: DocEntry) =>
  render(
    <ThemeProvider>
      <ComponentPage entry={{ ...marked(entry), related: [] }} />
    </ThemeProvider>
  );

/** Las que en la app son otra pieza. Las que solo viven en el navegador se miran en «Responsive»: ahí sí va la de la web. */
const withoutOwnPiece = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id) && !isBrowserOnly(mobileInfo(entry.id)) && nativeDemoId(entry.id) !== entry.id);
const browserOnly = ALL_ENTRIES.filter((entry) => isBrowserOnly(mobileInfo(entry.id)));

describe("la vista Móvil de una pieza que en la app es otra", () => {
  beforeAll(() => vi.stubGlobal("IntersectionObserver", NoObserver));
  afterAll(() => vi.unstubAllGlobals());
  // `setup.ts` vacía el almacenamiento entre pruebas: la vista se elige en cada una.
  beforeEach(() => setDocsPlatform("movil"));

  it("la marca funciona: con «Web» sí sale la de la web", () => {
    setDocsPlatform("web");
    show(withoutOwnPiece[0]);
    expect(screen.queryAllByTestId(WEB_PIECE).length).toBeGreaterThan(0);
  });

  it("la que solo vive en el navegador ofrece «Responsive», no «Móvil»", () => {
    show(browserOnly[0]);
    expect(screen.getAllByText("Responsive").length).toBeGreaterThan(0);
    expect(screen.queryByRole("radio", { name: "Móvil" })).toBeNull();
  });

  it.each(withoutOwnPiece.map((entry) => [entry.id, entry] as const))("%s enseña la que la reemplaza, no la web", (_id, entry) => {
    show(entry);
    expect(screen.getAllByText("En su lugar").length).toBeGreaterThan(0);
    expect(screen.queryAllByTestId("app").length).toBeGreaterThan(0);
    // La ficha enseña un grupo a la vez: se miran todos los que pueden llevar la pieza.
    for (const group of [undefined, "Qué hacer y qué no", "Código", "Accesibilidad"]) {
      const tab = group && screen.queryAllByText(group).map((node) => node.closest("button")).find(Boolean);
      if (tab) fireEvent.click(tab);
      expect(screen.queryAllByTestId(WEB_PIECE), group ?? "Uso").toEqual([]);
    }
  });
});
