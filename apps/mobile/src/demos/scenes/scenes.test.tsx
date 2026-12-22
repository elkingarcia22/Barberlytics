import nativeScenes from "../../../../../src/docs/mobile/nativeScenes.json";
import { SessionProvider } from "~/session/SessionProvider";
import { FeedbackProvider } from "~/vaho/feedback-loop";
import { renderVaho } from "~/test/render";

import { SCENES } from "./index";

const manifest: Record<string, Record<string, { id: string }[]>> = nativeScenes;
const scenes = Object.entries(SCENES).flatMap(([piece, sections]) =>
  Object.entries(sections).flatMap(([section, items]) => Object.entries(items ?? {}).map(([id, scene]) => ({ piece, name: `${piece}.${section}.${id}`, scene }))),
);

// El índice que lee la doc sale de estos archivos: `npm run docs:scenes`.
test("el índice de la doc está al día", () => {
  const listed = Object.entries(manifest).flatMap(([piece, sections]) => Object.entries(sections).flatMap(([section, items]) => items.map((item) => `${piece}.${section}.${item.id}`)));
  expect(listed.sort()).toEqual(scenes.map((item) => item.name).sort());
});

test.each(Object.keys(SCENES))("las escenas de %s se pintan", async (piece) => {
  for (const { name, scene } of scenes.filter((item) => item.piece === piece)) {
    if ("skip" in scene) continue;
    const Scene = scene.render;
    try {
      const { unmount } = await renderVaho(<SessionProvider><FeedbackProvider sections={[]} onSubmit={async () => undefined}><Scene /></FeedbackProvider></SessionProvider>);
      await unmount();
    } catch (error) {
      throw new Error(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
});
