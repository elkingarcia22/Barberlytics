import * as React from "react";

import { defaultValues } from "../components/knobValues";
import type { DocEntry } from "../registry/types";
import { LivePiece, StandIn } from "./AppStandInSamples";
import { standInsFor } from "./appStandIns";
import { comparePairs } from "./comparePairs";
import { mobileInfo } from "./mobilePlatform";
import { NativePiece } from "./NativePiece";
import { NativeScene } from "./NativeScene";
import { nativeDemoId } from "./nativePreview";
import type { PlatformAspect } from "./PlatformCompare";
import { needsFullWidth } from "./wideCompare";

/** Cuántos ejemplos entran al comparador Web ↔ App: los primeros, que son los que más se usan. */
const COMPARE_EXAMPLES = 4;

/** La anatomía de la web trae los números de cada parte: comparando no señalan nada. */
const WITHOUT_PINS = "flex w-full justify-center [&_[data-anatomy-pin]]:hidden [&_span.absolute.rounded-full.bg-primary]:hidden";

/**
 * Qué se compara, una muestra a la vez y la misma a los dos lados. Del lado de la app va siempre la pieza real; si la app no
 * la tiene, la que hace su papel, nunca la de la web con otra etiqueta.
 */
export function compareAspects(entry: DocEntry): PlatformAspect[] {
  const { playground, examples } = entry;
  const pairs = comparePairs(entry);
  if (pairs.length) {
    return pairs.map(({ id, label, web, app }) => ({
      id,
      label,
      measure: true,
      wide: needsFullWidth(entry.id, web.id),
      web: id.startsWith("anatomia.") ? <div className={WITHOUT_PINS}><LivePiece render={web.render} /></div> : <LivePiece render={web.render} />,
      app: <NativeScene piece={app.piece} scene={app.scene} hug={app.hug} title={`${entry.name}: ${label}`} />,
      // Una sola ventana de la app para todas las pastillas: cambia de muestra sin volver a cargar.
      appKey: app.piece,
    }));
  }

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
  const demo = nativeDemoId(entry.id);
  return demo ? web.slice(0, 1).map((item) => toAspect(item, <NativePiece id={demo} name={entry.name} />)) : [];
}
