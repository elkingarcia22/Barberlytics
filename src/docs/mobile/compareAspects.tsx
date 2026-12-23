import * as React from "react";

import { defaultValues } from "../components/knobValues";
import type { DocEntry } from "../registry/types";
import { AppReason, LivePiece, StandIn } from "./AppStandInSamples";
import { standInsFor } from "./appStandIns";
import { mobileInfo } from "./mobilePlatform";
import { NativePiece } from "./NativePiece";
import { NativeScene } from "./NativeScene";
import { nativeDemoId } from "./nativePreview";
import { NATIVE_SCENES } from "./nativeScenes";
import type { PlatformAspect } from "./PlatformCompare";
import { needsFullWidth } from "./wideCompare";

/** Cuántos ejemplos entran al comparador Web ↔ App: los primeros, que son los que más se usan. */
const COMPARE_EXAMPLES = 4;

/** El mismo ejemplo en la app: su muestra, el motivo si allí no existe, o `undefined` si la app no lo tiene escrito. */
function appExample(entry: DocEntry, demo: string | undefined, example: { id: string; title: string }): React.ReactNode {
  const section = entry.visual?.cases ? "ejemplos" : "casos";
  const scene = demo === entry.id ? NATIVE_SCENES[demo]?.[section]?.find((item) => item.id === example.id) : undefined;
  if (!scene) return undefined;
  if (scene.skip) return <AppReason>{scene.skip}</AppReason>;
  return <NativeScene piece={entry.id} scene={`${section}.${scene.id}`} hug={scene.hug} title={`${entry.name}: ${scene.label ?? example.title}`} />;
}

/**
 * La pieza misma a los dos lados: el «Pruébalo» y los primeros ejemplos. Del lado de la app va siempre la pieza real; si
 * la app no la tiene, la que hace su papel, nunca la de la web con otra etiqueta.
 */
export function compareAspects(entry: DocEntry): PlatformAspect[] {
  const { playground, examples } = entry;
  const demo = nativeDemoId(entry.id);
  const real = demo ? <NativePiece id={demo} name={entry.name} /> : undefined;
  const web = [
    ...(playground ? [{ id: "pruebalo", title: "La pieza", example: false, render: () => playground.render(defaultValues(playground.controls) as never) }] : []),
    ...examples.map((example) => ({ id: example.id, title: example.title, example: true, render: example.render })),
  ].slice(0, COMPARE_EXAMPLES);
  const toAspect = ({ id, title, example, render }: (typeof web)[number], app: React.ReactNode): PlatformAspect => ({
    id,
    label: title,
    measure: true,
    wide: needsFullWidth(entry.id, example ? id : undefined),
    web: <LivePiece render={render} />,
    app,
  });

  const standIns = standInsFor(mobileInfo(entry.id));
  if (standIns) {
    // Solo los casos que tienen algo propio que comparar: la misma respuesta en cuatro pestañas no dice nada.
    return web.flatMap((item, index) => {
      const standIn = standIns.find(({ example }) => (example ? example === item.id : index === 0));
      return standIn ? [toAspect(item, <StandIn item={standIn} name={entry.name} />)] : [];
    });
  }
  // El ejemplo que la app no tiene no se compara: enseñar el de la web con otra etiqueta sería mentira.
  return web.flatMap((item, index) => {
    const app = index === 0 && real ? real : appExample(entry, demo, item);
    return app ? [toAspect(item, app)] : [];
  });
}
