import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";

import { TooltipProvider } from "@/components/ui/tooltip";
import { LocaleProvider } from "@/i18n";
import { LOCALE_STORAGE_KEY } from "@/i18n/locales";
import { ComponentFilterToggle } from "./components/ComponentFilterToggle";
import { countPieces, piecesOfGroup, PLATFORM_ICON } from "./componentFilter";
import { buildDocsNavigation } from "./docsNavigation";
import { mobileInfo } from "./mobile/mobilePlatform";
import { MOBILE_ONLY_PIECES } from "./mobileOnly";
import { ALL_ENTRIES } from "./registry";

const treeText = (filter: "all" | "web" | "movil") => JSON.stringify(buildDocsNavigation("es", { filter }));

describe("filtro de componentes del menú", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "es");
  });

  test("Web deja fuera lo que solo tiene la app; Móvil, lo que la app no tiene", () => {
    expect(countPieces("all")).toBe(ALL_ENTRIES.length + MOBILE_ONLY_PIECES.length);
    expect(countPieces("web")).toBe(ALL_ENTRIES.length);
    expect(treeText("web")).not.toContain('"component:swipe-row"');
    expect(treeText("movil")).toContain('"component:swipe-row"');
    const webOnly = ALL_ENTRIES.find((entry) => !mobileInfo(entry.id)?.native)!;
    expect(treeText("movil")).not.toContain(`"component:${webOnly.id}"`);
    expect(piecesOfGroup("overlays").map((piece) => piece.id)).toContain("bottom-sheet");
  });

  test("cada componente dice dónde está, con cualquier filtro; solo lo normal se queda para el paso del cursor", () => {
    const rows = (filter: "all" | "web" | "movil") =>
      buildDocsNavigation("es", { filter })
        .flatMap((entry) => (entry.kind === "item" ? (entry.children ?? []) : []))
        .flatMap((child) => ("children" in child && child.children ? child.children : [child]))
        .filter((row) => row.id.startsWith("component:"));
    expect(rows("all").every((row) => row.badge)).toBe(true);
    for (const filter of ["all", "movil"] as const) {
      expect(rows(filter).find((row) => row.id === "component:swipe-row")).toMatchObject({ badge: "Solo app" });
    }
    expect(rows("all").find((row) => row.id === "component:button")).toMatchObject({ badge: "App y web", badgeIcon: PLATFORM_ICON.both });
    expect(new Set(rows("web").map((row) => row.badge))).toEqual(new Set(["App y web", "Solo web"]));
    expect(new Set(rows("movil").map((row) => row.badge))).toEqual(new Set(["App y web", "Solo app"]));
  });

  test("ninguna familia ni subcategoría sale vacía", () => {
    for (const filter of ["all", "web", "movil"] as const) {
      expect(treeText(filter)).not.toContain('"children":[]');
    }
  });

  test("elegir Móvil se recuerda y abre las fichas en móvil", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><TooltipProvider><ComponentFilterToggle /></TooltipProvider></LocaleProvider>);
    expect(screen.getByRole("radio", { name: "Todos" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Móvil" }));
    expect(screen.getByRole("radio", { name: "Móvil" })).toBeChecked();
    // Tocar el elegido no deja el menú sin filtro.
    await user.click(screen.getByRole("radio", { name: "Móvil" }));
    expect(screen.getByRole("radio", { name: "Móvil" })).toBeChecked();
    expect(window.localStorage.getItem("vaho.docs.platform")).toBe("movil");
  });
});
