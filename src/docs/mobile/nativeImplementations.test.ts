import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { allMobileInfo, mobileInfo } from "./mobilePlatform";
import { ALL_ENTRIES } from "../registry";

const ROOT = resolve(__dirname, "../../..");

describe("piezas nativas", () => {
  it.each(Object.entries(NATIVE_IMPLEMENTATIONS))("%s existe en la app y en la matriz", (id, impl) => {
    expect(existsSync(resolve(ROOT, impl.sourcePath))).toBe(true);
    const info = mobileInfo(id);
    expect(info).toBeDefined();
    expect(info?.clase).not.toBe("web");
  });

  it("cada ficha de la doc está en la matriz móvil", () => {
    const missing = ALL_ENTRIES.filter((entry) => !mobileInfo(entry.id)).map((entry) => entry.id);
    expect(missing).toEqual([]);
  });

  it("una pieza construida no figura como sin pieza propia", () => {
    expect(allMobileInfo().filter((info) => info.native && (info.absorbedBy || info.onHold)).map((info) => info.id)).toEqual([]);
  });

  it("la matriz no repite piezas", () => {
    const ids = allMobileInfo().map((info) => info.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
