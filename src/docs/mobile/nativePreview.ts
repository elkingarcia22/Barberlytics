import type { DensityScale, RadiusScale, ResolvedMode } from "@/themes/buildTokens";
import type { ThemePreset } from "@/themes/presets";

import { mobileInfo } from "./mobilePlatform";

/**
 * La app de piezas compilada para la web (`npm run docs:export` en `apps/mobile`), servida desde
 * `public/vaho-app`. Los mensajes son los de `apps/mobile/src/embed/embed.ts`.
 */
export const nativePreviewUrl = (id: string, scene?: string): string =>
  `/vaho-app/index.html?pieza=${encodeURIComponent(id)}${scene ? `&escena=${encodeURIComponent(scene)}` : ""}`;

/** La demo que enseña una ficha: la suya o la de la pieza que hace su papel. `undefined` si no va a la app. */
export function nativeDemoId(id: string): string | undefined {
  const info = mobileInfo(id);
  if (info?.native) return id;
  return info?.absorbedBy && mobileInfo(info.absorbedBy)?.native ? info.absorbedBy : undefined;
}

export interface NativeTheme {
  preset: ThemePreset;
  mode: ResolvedMode;
  radius: RadiusScale;
  density: DensityScale;
}

export type NativeMessage = { type: "vaho:lista" } | { type: "vaho:alto"; height: number; width?: number; fullScreen: boolean } | { type: "vaho:abierto"; open: boolean };

/** Lee un mensaje de la app; `undefined` si no es suyo o no tiene la forma esperada. */
export function readNativeMessage(data: unknown): NativeMessage | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const message = data as Record<string, unknown>;
  if (message.type === "vaho:lista") return { type: "vaho:lista" };
  if (message.type === "vaho:alto" && typeof message.height === "number" && Number.isFinite(message.height)) {
    const width = typeof message.width === "number" && Number.isFinite(message.width) ? { width: message.width } : {};
    return { type: "vaho:alto", height: message.height, ...width, fullScreen: message.fullScreen === true };
  }
  if (message.type === "vaho:abierto" && typeof message.open === "boolean") return { type: "vaho:abierto", open: message.open };
  return undefined;
}

const MIN_HEIGHT = 120;
const MAX_HEIGHT = 560;
/** Una pantalla entera, o algo abierto encima: el alto de un teléfono chico. */
const SCREEN_HEIGHT = 640;

/** Cuánto mide el marco: lo que pide la pieza, con tope; una pantalla o una hoja abierta, todo el alto. */
export function frameHeight({ height, fullScreen, open }: { height: number; fullScreen: boolean; open: boolean }): number {
  if (fullScreen || open) return SCREEN_HEIGHT;
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, height));
}
