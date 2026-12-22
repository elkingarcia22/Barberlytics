import { expect, test } from "@playwright/test";

import nativeScenes from "../../../src/docs/mobile/nativeScenes.json";
import { locatePartIn } from "../../../src/docs/mobile/partLocator";

// La ficha busca cada parte de la anatomía dentro de la pieza (`parts[].at`): si un texto cambia, su número desaparece.
type Listed = Record<string, { anatomia?: { id: string; skip?: string; parts?: { mark: string; at: string | string[] }[] }[] }>;
const scenes = Object.entries(nativeScenes as Listed).flatMap(([piece, { anatomia = [] }]) => anatomia.filter((scene) => !scene.skip).map((scene) => ({ piece, ...scene, parts: scene.parts ?? [] })));

/** Repartidas en pocas pruebas, para que vayan a la vez. */
const PER_TEST = 12;
const groups = Array.from({ length: Math.ceil(scenes.length / PER_TEST) }, (_, index) => scenes.slice(index * PER_TEST, (index + 1) * PER_TEST));

for (const [index, group] of groups.entries()) {
  test(`cada parte de la anatomía está en su pieza (${index + 1} de ${groups.length})`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const { piece, id, parts } of group) {
      await page.goto(`/piezas/${piece}?escena=anatomia.${id}`);
      for (const { mark, at } of parts) {
        await expect.poll(() => page.evaluate(`(${locatePartIn.toString()})(document, ${JSON.stringify(at)}) !== null`), { message: `${piece}: «${mark}»`, timeout: 20_000 }).toBe(true);
      }
    }
  });
}
