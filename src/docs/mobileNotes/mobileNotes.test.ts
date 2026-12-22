import { describe, expect, it } from "vitest";
import { FOUNDATION_PAGES } from "../foundationPages";
import { GUIDE_PAGES } from "../guidePages";
import { nativeDemoId } from "../mobile/nativePreview";
import { FOUNDATION_NOTES, FULLY_MOBILE_PAGES, GUIDE_NOTES } from "./index";

const expected = (pages: readonly { id: string }[]) => pages.map((page) => page.id).filter((id) => !FULLY_MOBILE_PAGES.includes(id)).sort();

describe("notas «En móvil»", () => {
  it("todas las páginas dicen qué cambia en el teléfono", () => {
    expect(Object.keys(FOUNDATION_NOTES).sort()).toEqual(expected(FOUNDATION_PAGES));
    expect(Object.keys(GUIDE_NOTES).sort()).toEqual(expected(GUIDE_PAGES));
  });

  it.each(Object.entries({ ...FOUNDATION_NOTES, ...GUIDE_NOTES }))("%s: ids únicos, los dos lados escritos y piezas que existen", (_id, notes) => {
    const ids = notes.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(notes.items.length).toBeGreaterThanOrEqual(3);
    for (const item of notes.items) {
      expect(item.web.length, item.id).toBeGreaterThan(4);
      expect(item.app.length, item.id).toBeGreaterThan(12);
      if (item.piece) expect(nativeDemoId(item.piece), item.piece).toBeDefined();
    }
  });
});
