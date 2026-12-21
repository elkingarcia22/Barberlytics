/**
 * Las piezas que ya tienen versión en la app nativa (apps/mobile/src/vaho). La ficha de la doc lo lee
 * para su pestaña «Móvil»; `nativeImplementations.test.ts` comprueba que cada archivo existe y que
 * la pieza está en la matriz. Se suma una línea al terminar cada pieza nativa.
 */
export type NativeStatus = "stable" | "beta";

export interface NativeImplementation {
  /** El import en la app. */
  importPath: string;
  /** Relativa a la raíz del repo. */
  sourcePath: string;
  status: NativeStatus;
  /** En qué se diferencia de la web, en una o dos frases. */
  notes?: string;
  /** Si tiene demo en la app de piezas (`apps/mobile/src/app/piezas/[id].tsx`). */
  demo?: boolean;
}

export const NATIVE_IMPLEMENTATIONS: Readonly<Record<string, NativeImplementation>> = {
  "thema-icon": {
    importPath: 'import { ThemaIcon } from "~/vaho/icons/ThemaIcon"',
    sourcePath: "apps/mobile/src/vaho/icons/ThemaIcon.tsx",
    status: "beta",
    notes: "El mismo registro concepto → icono y las mismas tallas que en web; el color sale del tema nativo. «sparkles» aún no es el orbe de Clipper.",
  },
};
