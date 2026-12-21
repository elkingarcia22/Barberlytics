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
  "thema-mobile-tab-bar": {
    importPath: 'import { mobileTabsFor } from "@/features/access/mobileTabs"',
    sourcePath: "apps/mobile/src/app/(tabs)/_layout.tsx",
    status: "beta",
    notes: "Las pestañas del sistema (UITabBar, Material). Cada rol tiene las suyas, como máximo cinco con «Más» al final; se calculan al entrar y cambiar de rol vuelve a montar la app.",
  },
  "screen-header": {
    importPath: 'import { screenHeaderOptions } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/screenHeader.ts",
    status: "beta",
    notes: "La cabecera del sistema: título grande que se pliega en iOS, barra pequeña de Material en Android. Vaho pone color y letra.",
  },
  "bottom-sheet": {
    importPath: 'import { sheetScreenOptions } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/sheet.ts",
    status: "beta",
    notes: "Una ruta con la hoja del sistema (formSheet): alturas, asa y deslizar para cerrar. Falta probarla en un teléfono (Más › Prueba de la hoja).",
  },
  "action-sheet": {
    importPath: 'import { useActionSheet } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/ActionSheetProvider.tsx",
    status: "beta",
    notes: "iOS: la hoja de acciones del sistema. Android: la hoja inferior de Material (Compose). Se pide con show({ title, options }).",
  },
  "confirm-dialog": {
    importPath: 'import { confirm } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/confirm.ts",
    status: "beta",
    notes: "La alerta del sistema; devuelve si la persona confirmó. El botón dice el verbo, nunca «Aceptar».",
  },
  "alert-dialog": {
    importPath: 'import { confirm } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/confirm.ts",
    status: "beta",
    notes: "Es la misma alerta del sistema que confirm-dialog.",
  },
  "thema-icon": {
    importPath: 'import { ThemaIcon } from "~/vaho/icons/ThemaIcon"',
    sourcePath: "apps/mobile/src/vaho/icons/ThemaIcon.tsx",
    status: "beta",
    notes: "El mismo registro concepto → icono y las mismas tallas que en web; el color sale del tema nativo. «sparkles» aún no es el orbe de Clipper.",
  },
};
