import * as React from "react";

import { defaultValues } from "../components/knobValues";
import type { DocEntry } from "../registry/types";
import { AppReason, LivePiece } from "./AppStandInSamples";
import { comparePairs } from "./comparePairs";
import { isBrowserOnly, mobileInfo, replacedOnSmall } from "./mobilePlatform";
import { NativePiece } from "./NativePiece";
import { NativeScene } from "./NativeScene";
import { nativeDemoId } from "./nativePreview";
import type { PlatformAspect } from "./PlatformCompare";
import { needsFullWidth } from "./wideCompare";

/** Cuántos ejemplos entran al comparador Web ↔ App: los primeros, que son los que más se usan. */
const COMPARE_EXAMPLES = 4;

/** La anatomía de la web trae los números de cada parte: comparando no señalan nada. */
const WITHOUT_PINS = "flex w-full justify-center [&_[data-anatomy-pin]]:hidden [&_span.absolute.rounded-full.bg-primary]:hidden";

/** El ancho de un teléfono, para la pieza que solo vive en el navegador. */
const PHONE_WIDTH = "flex w-full max-w-[343px] min-w-0 flex-wrap items-center justify-center gap-2";

/**
 * Qué se compara, una muestra a la vez y la misma a los dos lados. Del lado de la app va siempre la pieza real; si la app no
 * la tiene, el otro lado es «Responsive»: la misma pieza de la web en pantalla chica, o qué hay en su lugar.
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

  const info = mobileInfo(entry.id);
  if (isBrowserOnly(info)) {
    const instead = replacedOnSmall(info);
    // Sin pieza en pantalla chica, la misma respuesta en cuatro pestañas no dice nada: basta la primera.
    if (instead) return web.slice(0, 1).map((item) => toAspect(item, <AppReason>{instead}</AppReason>));
    return web.map((item) => toAspect(item, <div className={PHONE_WIDTH}><LivePiece render={item.render} /></div>));
  }
  const demo = nativeDemoId(entry.id);
  return demo ? web.slice(0, 1).map((item) => toAspect(item, <NativePiece id={demo} name={entry.name} />)) : [];
}
