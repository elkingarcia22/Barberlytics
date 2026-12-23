import type { DocVisualItem } from "../registry/types";
import { nativeDemoId } from "./nativePreview";
import manifest from "./nativeScenes.json";

export type NativeSceneSection = "tipos" | "casos" | "estados" | "tamanos" | "anatomia" | "ejemplos" | "datos";

/** Las secciones que se pintan como muestras. Las recetas («datos») llevan su propia tarjeta. */
export type NativeSampleSection = Exclude<NativeSceneSection, "datos">;

/** Una parte de la anatomía: qué dice la lista y dónde está en la pieza (`locatePartIn`). */
export interface NativeScenePart {
  mark: string;
  at: string | readonly string[];
}

/** Una muestra de la app: lo escribe `npm run docs:scenes` leyendo `apps/mobile/src/demos/scenes`. */
export interface NativeSceneInfo {
  id: string;
  code?: string;
  label?: string;
  note?: string;
  hug?: boolean;
  full?: boolean;
  /** La entradilla de la sección, cuando la de la web ya no es cierta en la app. */
  lead?: string;
  parts?: readonly NativeScenePart[];
  /** En las recetas de «Con datos reales», en qué fijarse. */
  points?: readonly string[];
  /** Por qué en la app no existe. */
  skip?: string;
}

export const NATIVE_SCENES = manifest as Readonly<Record<string, Partial<Record<NativeSceneSection, readonly NativeSceneInfo[]>>>>;

/**
 * De qué pieza salen las muestras de una ficha. Un diálogo en la app es una hoja, pero sus muestras son las suyas: van en
 * las escenas con el id de la ficha. Si no tiene, valen las de la pieza que hace su papel.
 */
export function nativeSampleId(entryId: string): string | undefined {
  const demo = nativeDemoId(entryId);
  return demo && NATIVE_SCENES[entryId] ? entryId : demo;
}

/** Lo que pinta una sección con la vista «Móvil»: los mismos nombres y notas de la web, con la muestra de la app. */
export type NativeSceneItem = Omit<DocVisualItem, "render"> & { scene: string; hug: boolean };

/**
 * Las muestras de la app para una sección, en el orden de la ficha. `undefined` si ninguna existe en la app
 * (una alerta del sistema): la sección no sale en la vista «Móvil».
 */
export function nativeSceneItems(piece: string, section: NativeSceneSection, web: readonly Omit<DocVisualItem, "render">[]): NativeSceneItem[] | undefined {
  const scenes = NATIVE_SCENES[piece]?.[section] ?? [];
  const order = new Map(web.map((item, index) => [item.id, index]));
  const items = scenes
    .filter((scene) => !scene.skip)
    .map((scene) => {
      const source = web.find((item) => item.id === scene.id);
      return {
        id: scene.id,
        label: scene.label ?? source?.label ?? scene.id,
        note: scene.note ?? source?.note,
        // El código de la app, y solo donde la web también lo enseña.
        code: source?.code ? scene.code : undefined,
        span: source?.span,
        scene: `${section}.${scene.id}`,
        hug: scene.hug === true,
      };
    })
    .sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
  return items.length ? items : undefined;
}

/** De dónde sale «En acción», en orden: un ejemplo entero, un caso y, si no hay, un tipo. */
const IN_ACTION_SECTIONS: readonly NativeSampleSection[] = ["ejemplos", "casos", "tipos"];

/** La muestra de la app que mejor se ve en uso. */
export function nativeInAction(piece: string): { scene: string; hug: boolean } | undefined {
  for (const section of IN_ACTION_SECTIONS) {
    const found = NATIVE_SCENES[piece]?.[section]?.find((scene) => !scene.skip);
    if (found) return { scene: `${section}.${found.id}`, hug: found.hug === true };
  }
  return undefined;
}

/** La anatomía de la app. Es una sola escena, `anatomia.pieza`, con sus partes en orden. */
export function nativeAnatomy(piece: string): (NativeSceneInfo & { parts: readonly NativeScenePart[] }) | undefined {
  const scene = NATIVE_SCENES[piece]?.anatomia?.find((item) => !item.skip);
  return scene?.parts?.length ? { ...scene, parts: scene.parts } : undefined;
}

/** La entradilla que la app cambia en una sección, si la cambia. */
export const nativeLead = (piece: string, section: string): string | undefined => NATIVE_SCENES[piece]?.[section as NativeSceneSection]?.find((scene) => scene.lead)?.lead;
