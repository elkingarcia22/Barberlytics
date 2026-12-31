import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "@/i18n";
import { ThemeProvider } from "@/themes";
import { mobileInfo, mobileOnlyInfo } from "../mobile/mobilePlatform";
import { PIECE_DIFFS } from "../mobile/diffs";
import { NATIVE_IMPLEMENTATIONS } from "../mobile/nativeImplementations";
import { buildDocsNavigation } from "../docsNavigation";
import { findEntry } from "../registry";
import { MOBILE_ONLY_PIECES, findMobileOnly, pieceName } from "./index";
import { MobileOnlyPage } from "./MobileOnlyPage";

describe("fichas de lo que solo está en la app", () => {
  it("toda pieza solo de móvil tiene su ficha, y ninguna sobra", () => {
    const planned = mobileOnlyInfo().map(({ id }) => id).sort();
    expect(MOBILE_ONLY_PIECES.map(({ id }) => id).sort()).toEqual(planned);
  });

  it.each(MOBILE_ONLY_PIECES.map((piece) => [piece.id, piece] as const))("%s: está construida, comparada con la web y sus enlaces abren", (id, piece) => {
    expect(NATIVE_IMPLEMENTATIONS[id]).toBeDefined();
    expect(PIECE_DIFFS[id]?.length).toBeGreaterThan(0);
    expect(mobileInfo(id)).toBeDefined();
    expect(findEntry(id)).toBeUndefined();
    const links = [...piece.related, ...piece.choose.instead.map(({ use }) => use)];
    expect(links.filter((link) => link === id || !pieceName(link))).toEqual([]);
    expect(piece.choose.when.length && piece.guidelines.do.length && piece.guidelines.dont.length && piece.props.length).toBeTruthy();
  });

  it("van en la familia que les toca, sin apartado propio, y no salen en la vitrina", () => {
    const tree = buildDocsNavigation("es");
    for (const { id, group } of MOBILE_ONLY_PIECES) {
      const section = tree.find((entry) => entry.kind === "item" && entry.id === `section:${group}`);
      expect(section?.kind === "item" && section.children?.find((child) => child.id === `component:${id}`)).toMatchObject({ badge: "Solo app" });
    }
    expect(tree.some((entry) => entry.kind === "item" && entry.id === "section:mobile-only")).toBe(false);
    expect(JSON.stringify(buildDocsNavigation("es", { showcase: true }))).not.toContain("component:swipe-row");
  });

  it("la ficha se pinta con sus partes", () => {
    // jsdom no trae IntersectionObserver y el índice de la página lo pide.
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    render(<LocaleProvider><ThemeProvider><MobileOnlyPage piece={findMobileOnly("swipe-row")!} /></ThemeProvider></LocaleProvider>);
    expect(screen.getByRole("heading", { level: 1, name: "SwipeRow" })).toBeInTheDocument();
    expect(screen.getByText("Cuándo usarlo", { selector: "h2" })).toBeInTheDocument();
  });
});
