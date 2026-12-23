import * as React from "react";

import { codeExamples, entrySamples } from "../components/entryCases";
import { FitOverflow } from "../components/FitToBox";
import { CasesGrid, InActionStage, SizesRuler, StatesCycler, VariantsGallery } from "../components/EntryVisuals";
import { findEntry } from "../registry";
import type { DocEntry, DocRecipe, DocVisual, DocVisualItem } from "../registry/types";
import { NativeScene } from "./NativeScene";
import { NativeAnatomy } from "./NativeAnatomy";
import { NATIVE_SCENES, nativeAnatomy, nativeInAction, nativeSceneItems, type NativeSceneItem, type NativeSampleSection, type NativeSceneInfo } from "./nativeScenes";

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
 * «Con datos reales» con la pieza de la app: la misma tarjeta, con su código y en qué fijarse. La que la app no tiene se
 * queda con la de la web, y al final van las que solo existen en la app (subir fotos, que en la web es de `upload-zone`).
 */
export function nativeRecipes(entry: DocEntry, piece: string): readonly DocRecipe[] {
  const web = entry.recipes ?? [];
  const scenes = (NATIVE_SCENES[piece]?.datos ?? []).filter((scene) => !scene.skip);
  const toRecipe = (scene: NativeSceneInfo): DocRecipe => {
    const source = web.find((recipe) => recipe.id === scene.id);
    const title = scene.label ?? source?.title ?? scene.id;
    return {
      id: scene.id,
      title,
      description: scene.note ?? source?.description,
      points: scene.points ?? [],
      code: scene.code ?? "",
      render: () => <FitOverflow><NativeScene piece={piece} scene={`datos.${scene.id}`} title={`${entry.name}: ${title}`} /></FitOverflow>,
    };
  };
  const inApp = new Map(scenes.map((scene) => [scene.id, toRecipe(scene)]));
  const extra = piece === entry.id ? [...inApp.values()].filter(({ id }) => !web.some((recipe) => recipe.id === id)) : [];
  return [...web.map((recipe) => inApp.get(recipe.id) ?? recipe), ...extra];
}

/** «En acción» con la pieza de la app puesta en un caso real. `undefined` si la app no tiene con qué enseñarlo. */
export function nativeInActionSection(entry: DocEntry, piece: string): { lead: string; content: React.ReactNode } | undefined {
  const scene = nativeInAction(piece);
  return scene && { lead: "La pieza puesta en una pantalla de la app. Tócala: responde de verdad.", content: <InActionStage render={() => <NativeScene piece={piece} scene={scene.scene} hug={scene.hug} title={`${entry.name} en acción`} />} /> };
}

/**
 * Tipos, Anatomía, Tamaños, Casos y Estados con las muestras de la app, en las mismas tarjetas de la web. Solo trae las secciones
 * que la app tiene; las demás se quedan como están.
 */
export function nativeSections(piece: string): Partial<Record<NativeSampleSection, React.ReactNode>> {
  const entry = findEntry(piece);
  if (!entry) return {};
  const samples = entrySamples(entry);
  const itemsOf = (section: NativeSampleSection) =>
    nativeSceneItems(piece, section, samples[section])?.map((item) => ({ ...item, render: () => <NativeScene piece={piece} scene={item.scene} hug={item.hug} title={`${entry.name}: ${item.label}`} /> }));
  /** Un solo marco para toda la sección: al elegir otra, cambia de escena sin recargar. */
  const stageOf = (section: NativeSampleSection) => (item: DocVisualItem) => <NativeScene piece={piece} scene={`${section}.${item.id}`} title={`${entry.name} en la app`} />;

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
