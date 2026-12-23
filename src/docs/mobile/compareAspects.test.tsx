import { describe, expect, it } from "vitest";

import { ALL_ENTRIES } from "../registry";
import { APP_STAND_INS, standInsFor } from "./appStandIns";
import { compareAspects } from "./compareAspects";
import { mobileInfo } from "./mobilePlatform";
import { NATIVE_SCENES, type NativeSceneSection } from "./nativeScenes";

const entryOf = (id: string) => ALL_ENTRIES.find((entry) => entry.id === id);

describe("qué se enseña del lado de la app", () => {
  it("cada muestra que hace de reemplazo existe en la app", () => {
    const missing = Object.values(APP_STAND_INS).flat().filter(({ piece, scene }) => {
      if (!piece) return false;
      const [section, id] = (scene ?? "").split(".");
      const found = NATIVE_SCENES[piece]?.[section as NativeSceneSection]?.find((item) => item.id === id);
      return !found || Boolean(found.skip);
    });
    expect(missing).toEqual([]);
  });

  it("cada reemplazo es de una pieza sin versión en la app, y su ejemplo está en el comparador", () => {
    for (const [id, items] of Object.entries(APP_STAND_INS)) {
      expect(mobileInfo(id)?.clase, id).toBe("web");
      expect(compareAspects(entryOf(id)!), id).toHaveLength(items.length);
    }
  });

  it("una pieza que la app no tiene siempre dice qué pasa allí", () => {
    const silent = ALL_ENTRIES.filter((entry) => standInsFor(mobileInfo(entry.id))?.some(({ text }) => !text)).map((entry) => entry.id);
    expect(silent).toEqual([]);
    const empty = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id) && (entry.playground || entry.examples.length) && !compareAspects(entry).length).map((entry) => entry.id);
    expect(empty).toEqual([]);
  });
});
