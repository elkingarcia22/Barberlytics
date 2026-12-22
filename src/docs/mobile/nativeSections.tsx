import * as React from "react";

import { codeExamples, entrySamples } from "../components/entryCases";
import { FitOverflow } from "../components/FitToBox";
import { CasesGrid, SizesRuler, StatesCycler, VariantsGallery } from "../components/EntryVisuals";
import { findEntry } from "../registry";
import type { DocEntry, DocVisual, DocVisualItem } from "../registry/types";
import { NativeScene } from "./NativeScene";
import { NativeAnatomy } from "./NativeAnatomy";
import { nativeAnatomy, nativeSceneItems, type NativeSceneItem, type NativeSceneSection } from "./nativeScenes";

type Layout = NonNullable<DocVisual["variants"]>["layout"];

/** Una pieza de lado a lado no se lee en una tarjeta chica: pide la ancha. */
const layoutFor = (items: readonly NativeSceneItem[], web: Layout): Layout => (web === "showcase" || items.every((item) => item.hug) ? web : (web === "wide" || items.length > 1 ? "wide" : web));

/**
 * «Código › Ejemplos» con las muestras de la app. Una ficha que en la app es otra pieza (la confirmación de la barra es una
 * alerta) guarda las suyas en esa pieza, con los ids de su ficha.
 */
export function nativeExamples(entry: DocEntry, piece: string): React.ReactNode {
  const web = codeExamples(entry);
  const items = web.length ? nativeSceneItems(piece, "ejemplos", web) : undefined;
  return items && <CasesGrid items={items.map((item) => ({ ...item, render: () => <NativeScene piece={piece} scene={item.scene} hug={item.hug} title={`${entry.name}: ${item.label}`} /> }))} wide />;
}

/**
 * Tipos, Anatomía, Tamaños, Casos y Estados con las muestras de la app, en las mismas tarjetas de la web. Solo trae las secciones
 * que la app tiene; las demás se quedan como están.
 */
export function nativeSections(piece: string): Partial<Record<NativeSceneSection, React.ReactNode>> {
  const entry = findEntry(piece);
  if (!entry) return {};
  const samples = entrySamples(entry);
  const itemsOf = (section: NativeSceneSection) =>
    nativeSceneItems(piece, section, samples[section])?.map((item) => ({ ...item, render: () => <NativeScene piece={piece} scene={item.scene} hug={item.hug} title={`${entry.name}: ${item.label}`} /> }));
  /** Un solo marco para toda la sección: al elegir otra, cambia de escena sin recargar. */
  const stageOf = (section: NativeSceneSection) => (item: DocVisualItem) => <NativeScene piece={piece} scene={`${section}.${item.id}`} title={`${entry.name} en la app`} />;

  const tipos = itemsOf("tipos");
  const casos = itemsOf("casos");
  const estados = itemsOf("estados");
  const tamanos = itemsOf("tamanos");
  const anatomia = nativeAnatomy(piece);
  return {
    ...(anatomia && { anatomia: <NativeAnatomy piece={piece} scene={`anatomia.${anatomia.id}`} parts={anatomia.parts} hug={anatomia.hug} title={`Anatomía de ${entry.name}`} /> }),
    ...(tamanos && { tamanos: <SizesRuler items={tamanos.map((item) => ({ ...item, render: () => <div className="min-w-0 max-w-full"><FitOverflow>{item.render()}</FitOverflow></div> }))} /> }),
    ...(tipos && { tipos: <VariantsGallery items={tipos} label={`Tipos de ${entry.name}`} layout={layoutFor(tipos, entry.visual?.variants?.layout)} stage={stageOf("tipos")} /> }),
    ...(casos && { casos: <CasesGrid items={casos} wide={!entry.visual?.cases} /> }),
    ...(estados && { estados: <StatesCycler items={estados} stage={stageOf("estados")} /> }),
  };
}
