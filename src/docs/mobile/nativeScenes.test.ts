import { describe, expect, it } from "vitest";

import { codeExamples, entrySamples } from "../components/entryCases";
import { ALL_ENTRIES } from "../registry";
import { nativeDemoId } from "./nativePreview";
import { NATIVE_SCENES, nativeInAction, nativeSampleId, nativeSceneItems, type NativeSampleSection } from "./nativeScenes";

const SECTIONS: readonly NativeSampleSection[] = ["tipos", "casos", "estados", "tamanos", "anatomia"];
/** La ficha del Botón es una página aparte y pide sus escenas por nombre. */
const own = ALL_ENTRIES.filter((entry) => entry.id !== "button" && nativeSampleId(entry.id) === entry.id);

/** Una pieza de la app puede guardar los ejemplos de varias fichas. */
const examples = ALL_ENTRIES.flatMap((entry) => {
  const piece = nativeDemoId(entry.id);
  return piece ? codeExamples(entry).map((item) => ({ piece, id: item.id, entry: entry.id })) : [];
});

describe("las muestras de la app en la ficha", () => {
  // Una muestra nueva en la web pide la suya en `apps/mobile/src/demos/scenes`, o el motivo por el que no va.
  it("cada muestra de la web tiene su escena o su motivo", () => {
    const missing = own.flatMap((entry) =>
      SECTIONS.flatMap((section) =>
        entrySamples(entry)[section].filter((item) => !NATIVE_SCENES[entry.id]?.[section]?.some((scene) => scene.id === item.id)).map((item) => `${entry.id}.${section}.${item.id}`)
      )
    );
    expect(missing).toEqual([]);
  });

  // Los dos lados de «Diferencias con la web» enseñan lo mismo: precios en pesos y fotos de verdad, no dibujos.
  it("ninguna muestra cobra en dólares ni dibuja la foto", () => {
    const odd = Object.entries(NATIVE_SCENES).flatMap(([piece, sections]) =>
      Object.entries(sections).flatMap(([section, scenes]) => scenes.filter((scene) => /US\$|data:image/.test(JSON.stringify(scene))).map((scene) => `${piece}.${section}.${scene.id}`))
    );
    expect(odd).toEqual([]);
  });

  it("lo que solo está en la app trae su nombre", () => {
    const nameless = own.flatMap((entry) =>
      SECTIONS.flatMap((section) => (NATIVE_SCENES[entry.id]?.[section] ?? []).filter((scene) => !scene.skip && !scene.label && !entrySamples(entry)[section].some((item) => item.id === scene.id)).map((scene) => `${entry.id}.${section}.${scene.id}`))
    );
    expect(nameless).toEqual([]);
  });

  it("cada ejemplo de «Código» tiene su escena o su motivo, y ninguna sobra", () => {
    const missing = examples.filter(({ piece, id }) => !NATIVE_SCENES[piece]?.ejemplos?.some((scene) => scene.id === id)).map(({ entry, id }) => `${entry}.${id}`);
    const extra = Object.entries(NATIVE_SCENES).flatMap(([piece, sections]) => (sections.ejemplos ?? []).filter((scene) => !scene.label && !scene.skip && !examples.some((item) => item.piece === piece && item.id === scene.id)).map((scene) => `${piece}.${scene.id}`));
    expect({ missing, extra }).toEqual({ missing: [], extra: [] });
  });

  it("cada receta de «Con datos reales» tiene su escena, con su código y en qué fijarse, y ninguna sobra", () => {
    const wanted = ALL_ENTRIES.flatMap((entry) => {
      const piece = nativeDemoId(entry.id);
      return piece ? (entry.recipes ?? []).map((recipe) => `${piece}.${recipe.id}`) : [];
    });
    const scenes = Object.entries(NATIVE_SCENES).flatMap(([piece, { datos = [] }]) => datos.map((scene) => ({ name: `${piece}.${scene.id}`, ...scene })));
    // La que solo está en la app (subir fotos) trae su nombre.
    expect(scenes.filter((scene) => !scene.label).map((scene) => scene.name).sort()).toEqual([...wanted].sort());
    for (const scene of scenes.filter((item) => !item.skip)) {
      expect(scene.points?.length, scene.name).toBeGreaterThan(0);
      // El código de la app, no el de la web ni el marco de la muestra.
      expect(scene.code, scene.name).toContain("await");
      expect(scene.code, scene.name).not.toMatch(/useMutation|RecipeStage/);
    }
  });

  it("la anatomía dice sus partes, y ninguna repetida", () => {
    const wrong = Object.keys(NATIVE_SCENES).filter((piece) => {
      const scene = NATIVE_SCENES[piece]?.anatomia?.find((item) => !item.skip);
      const marks = scene?.parts?.map((part) => part.mark) ?? [];
      return scene && (marks.length === 0 || new Set(marks).size !== marks.length);
    });
    expect(wrong).toEqual([]);
  });

  it("deja fuera lo que en la app no existe y conserva el orden y los textos de la web", () => {
    const web = entrySamples(ALL_ENTRIES.find((entry) => entry.id === "card")!).estados;
    expect(nativeSceneItems("card", "estados", web)?.map((item) => item.label)).toEqual(["Reposo", "Elegida"]);
    expect(nativeSceneItems("no-existe", "tipos", [])).toBeUndefined();
  });
});

describe("«En acción» en la vista Móvil", () => {
  it("prefiere un ejemplo entero y salta los que la app no tiene", () => {
    expect(nativeInAction("dropdown-menu")?.scene).toBe("ejemplos.basic");
  });

  it("toda ficha con pieza en la app enseña la suya «En acción», nunca la de la web", () => {
    const missing = ALL_ENTRIES.filter((entry) => {
      const piece = nativeSampleId(entry.id);
      return entry.visual?.inAction && piece && !nativeInAction(piece);
    }).map((entry) => entry.id);
    expect(missing).toEqual([]);
  });
});
