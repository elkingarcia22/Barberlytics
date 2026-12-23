import { describe, expect, it } from "vitest";

import { ALL_ENTRIES } from "../registry";
import { APP_STAND_INS, NOT_IN_PHONE, REPLACED_WHY, standInsFor } from "./appStandIns";
import { compareAspects } from "./compareAspects";
import { mobileInfo } from "./mobilePlatform";
import { nativeDemoId } from "./nativePreview";
import { NATIVE_SCENES, type NativeSceneSection } from "./nativeScenes";

const entryOf = (id: string) => ALL_ENTRIES.find((entry) => entry.id === id);

describe("qué se enseña del lado de la app", () => {
  it("cada muestra que hace de reemplazo existe en la app", () => {
    const missing = Object.values(APP_STAND_INS).flat().filter(({ piece, scene }) => {
      if (!piece) return false;
      // Sin muestra va la pieza entera: basta con que esté en la app.
      if (!scene) return nativeDemoId(piece) !== piece;
      const [section, id] = (scene ?? "").split(".");
      const found = NATIVE_SCENES[piece]?.[section as NativeSceneSection]?.find((item) => item.id === id);
      return !found || Boolean(found.skip);
    });
    expect(missing).toEqual([]);
  });

  it("cada reemplazo es de una pieza sin versión en la app, y su ejemplo está en el comparador", () => {
    for (const [id, items] of Object.entries(APP_STAND_INS)) {
      expect(nativeDemoId(id), id).toBeUndefined();
      expect(compareAspects(entryOf(id)!), id).toHaveLength(items.length);
    }
  });

  it("toda pieza que la app no tiene enseña viva la que la reemplaza, o dice que no va", () => {
    const without = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id) && !nativeDemoId(entry.id));
    const silent = without.filter((entry) => !NOT_IN_PHONE.has(entry.id) && !APP_STAND_INS[entry.id]?.some(({ piece }) => piece));
    expect(silent.map((entry) => entry.id)).toEqual([]);
    expect([...NOT_IN_PHONE].filter((id) => APP_STAND_INS[id]?.some(({ piece }) => piece))).toEqual([]);
  });

  it("toda pieza que en la app es otra dice por qué", () => {
    const absorbed = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id)?.absorbedBy).map((entry) => entry.id);
    expect(absorbed.filter((id) => !REPLACED_WHY[id])).toEqual([]);
    expect(Object.keys(REPLACED_WHY).filter((id) => !absorbed.includes(id))).toEqual([]);
  });

  it("una pieza que la app no tiene siempre dice qué pasa allí", () => {
    const silent = ALL_ENTRIES.filter((entry) => standInsFor(mobileInfo(entry.id))?.some(({ text }) => !text)).map((entry) => entry.id);
    expect(silent).toEqual([]);
    const empty = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id) && (entry.playground || entry.examples.length) && !compareAspects(entry).length).map((entry) => entry.id);
    expect(empty).toEqual([]);
  });
});
