import { describe, expect, it } from "vitest";

import { ALL_ENTRIES, findEntry } from "@/docs/registry";

import { comparePairs, MAX_PAIRS, PAIRED } from "./comparePairs";
import { NATIVE_SCENES } from "./nativeScenes";

const all = ALL_ENTRIES.flatMap((entry) => comparePairs(entry).map((pair) => ({ entry, pair })));
const pairsOf = (id: string) => comparePairs(findEntry(id)!);

describe("los pares de «Diferencias con la web»", () => {
  it("la muestra de la app existe y se puede pintar", () => {
    const missing = all.filter(({ pair }) => {
      const [section, id] = pair.app.scene.split(".") as ["tipos", string];
      const scene = NATIVE_SCENES[pair.app.piece]?.[section]?.find((item) => item.id === id);
      return !scene || Boolean(scene.skip);
    });
    expect(missing.map(({ entry, pair }) => `${entry.id}: ${pair.app.piece}.${pair.app.scene}`)).toEqual([]);
  });

  it("los pares escritos a mano existen en los dos lados", () => {
    const lost = Object.entries(PAIRED).filter(([id, pairs]) => pairsOf(id).length !== pairs.length);
    expect(lost.map(([id]) => id)).toEqual([]);
  });

  it("nunca hay más de los que caben en una línea", () => {
    expect(all.length).toBeGreaterThan(100);
    expect(ALL_ENTRIES.filter((entry) => comparePairs(entry).length > MAX_PAIRS).map((entry) => entry.id)).toEqual([]);
  });

  it("cada par tiene un nombre distinto en su ficha", () => {
    const repeated = ALL_ENTRIES.filter((entry) => {
      const labels = comparePairs(entry).map((pair) => pair.label);
      return new Set(labels).size !== labels.length;
    });
    expect(repeated.map((entry) => entry.id)).toEqual([]);
  });

  it("Input e Input Group no enseñan la misma pieza", () => {
    const scenes = (id: string) => pairsOf(id).map((pair) => `${pair.app.piece}.${pair.app.scene}`);
    expect(scenes("input-group").length).toBeGreaterThan(0);
    expect(scenes("input-group").filter((scene) => scenes("input").includes(scene))).toEqual([]);
  });
});
