import { describe, expect, it } from "vitest";
import { FOUNDATION_PAGES } from "../foundationPages";
import { GUIDE_PAGES } from "../guidePages";
import { entrySamples } from "../components/entryCases";
import { nativeDemoId } from "../mobile/nativePreview";
import { NATIVE_SCENES } from "../mobile/nativeScenes";
import { findEntry } from "../registry";
import { MOVIL_NOTES } from "../pages/guides/movil/movilData";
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

  const notes = [...Object.values({ ...FOUNDATION_NOTES, ...GUIDE_NOTES }), ...MOVIL_NOTES].flatMap((page) => page.items);

  it("cada muestra elegida existe en la app", () => {
    const missing = notes
      .filter((note) => note.piece && note.scene)
      .filter((note) => {
        const [section, id] = (note.scene ?? "").split(".");
        const scenes = NATIVE_SCENES[nativeDemoId(note.piece ?? "") ?? ""]?.[section as "tipos"];
        return !scenes?.some((scene) => scene.id === id && !scene.skip);
      })
      .map((note) => `${note.piece}/${note.scene}`);
    expect(missing).toEqual([]);
  });

  it("la pieza elegida para la web existe, con su muestra", () => {
    const missing = notes
      .filter((note) => note.piece && !note.stage)
      .filter((note) => {
        const entry = findEntry(note.webPiece ?? note.piece ?? "");
        // Lo que la web no tiene como pieza (el permiso del navegador) se cuenta con su texto.
        if (!entry) return Boolean(note.webPiece);
        if (!note.webScene) return false;
        const [section, id] = note.webScene.split(".");
        return !entrySamples(entry)[section as "tipos"]?.some((item) => item.id === id);
      })
      .map((note) => note.id);
    expect(missing).toEqual([]);
  });

  it("toda nota enseña algo: una pieza o su escena", () => {
    expect(notes.filter((note) => !note.piece && !note.webPiece && !note.stage).map((note) => note.id)).toEqual([]);
  });
});
