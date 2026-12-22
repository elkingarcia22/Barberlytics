import { describe, expect, it } from "vitest";

import { entrySamples } from "../components/entryCases";
import { ALL_ENTRIES } from "../registry";
import { nativeDemoId } from "./nativePreview";
import { NATIVE_SCENES, nativeSceneItems, type NativeSceneSection } from "./nativeScenes";

const SECTIONS: readonly NativeSceneSection[] = ["tipos", "casos", "estados", "tamanos", "anatomia"];
/** La ficha del Botón es una página aparte y pide sus escenas por nombre. */
const own = ALL_ENTRIES.filter((entry) => entry.id !== "button" && nativeDemoId(entry.id) === entry.id);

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

  it("lo que solo está en la app trae su nombre", () => {
    const nameless = own.flatMap((entry) =>
      SECTIONS.flatMap((section) => (NATIVE_SCENES[entry.id]?.[section] ?? []).filter((scene) => !scene.skip && !scene.label && !entrySamples(entry)[section].some((item) => item.id === scene.id)).map((scene) => `${entry.id}.${section}.${scene.id}`))
    );
    expect(nameless).toEqual([]);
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
