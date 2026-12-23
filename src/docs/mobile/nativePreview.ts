import type { DensityScale, RadiusScale, ResolvedMode } from "@/themes/buildTokens";
import type { ThemePreset } from "@/themes/presets";

import { mobileInfo } from "./mobilePlatform";
import sizes from "./nativeSizes.json";

/**
 * La app de piezas compilada para la web (`npm run docs:export` en `apps/mobile`), servida desde
 * `public/vaho-app`. Los mensajes son los de `apps/mobile/src/embed/embed.ts`.
 */
export const nativePreviewUrl = (id: string, scene?: string): string =>
  `/vaho-app/index.html?pieza=${encodeURIComponent(id)}${scene ? `&escena=${encodeURIComponent(scene)}` : ""}`;

/** Fichas que en la app son props de otra pieza y aun así traen su propia demo: el campo solo no las enseña. */
const OWN_DEMOS: ReadonlySet<string> = new Set(["input-group"]);

/** La demo que enseña una ficha: la suya o la de la pieza que hace su papel. `undefined` si no va a la app. */
export function nativeDemoId(id: string): string | undefined {
  const info = mobileInfo(id);
  if (info?.native || OWN_DEMOS.has(id)) return id;
  return info?.absorbedBy && mobileInfo(info.absorbedBy)?.native ? info.absorbedBy : undefined;
}

export interface NativeTheme {
  preset: ThemePreset;
  mode: ResolvedMode;
  radius: RadiusScale;
  density: DensityScale;
}

export type NativeMessage =
  | { type: "vaho:lista" }
  | { type: "vaho:pintada" }
  | { type: "vaho:alto"; piece?: string; /** «pieza/escena», si es una muestra. */ sample?: string; height: number; width?: number; fullScreen: boolean }
  /** Lo que tendría que medir la ventana de la app para que nada quede escondido tras un scroll. */
  | { type: "vaho:contenido"; height: number }
  | { type: "vaho:abierto"; open: boolean; floating: boolean; screen: boolean }
  /** Una pantalla se va: la app espera `EXIT_MS` a que se despida. */
  | { type: "vaho:sale" };

const isSize = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** Lee un mensaje de la app; `undefined` si no es suyo o no tiene la forma esperada. */
export function readNativeMessage(data: unknown): NativeMessage | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  const message = data as Record<string, unknown>;
  if (message.type === "vaho:lista" || message.type === "vaho:pintada" || message.type === "vaho:sale") return { type: message.type };
  if (message.type === "vaho:contenido" && isSize(message.height)) return { type: "vaho:contenido", height: message.height };
  if (message.type === "vaho:alto" && isSize(message.height)) {
    const piece = typeof message.piece === "string" ? { piece: message.piece } : {};
    const sample = typeof message.sample === "string" ? { sample: message.sample } : {};
    const width = isSize(message.width) ? { width: message.width } : {};
    return { type: "vaho:alto", ...piece, ...sample, height: message.height, ...width, fullScreen: message.fullScreen === true };
  }
  if (message.type === "vaho:abierto" && typeof message.open === "boolean") return { type: "vaho:abierto", open: message.open, floating: message.floating === true, screen: message.screen === true };
  return undefined;
}

const MIN_HEIGHT = 48;
/** Una pantalla entera, o algo abierto encima: el alto de un teléfono chico. */
export const SCREEN_HEIGHT = 640;
/** Hasta dónde crece una pantalla para enseñarse entera. Lo que no acaba nunca (un día de agenda) se desplaza desde ahí. */
const MAX_SCREEN_HEIGHT = 1600;
/** Lo que la app espera antes de quitar una pantalla (`apps/mobile/src/embed/embed.ts`). */
export const EXIT_MS = 200;

/** Cuánto mide el marco en su sitio: todo lo que mide la pieza, sin tope. */
export const frameHeight = (height: number): number => Math.max(MIN_HEIGHT, height);

/** Cuánto mide una pantalla en su sitio: un teléfono, o más si su contenido no cabe. */
export const screenHeight = (content: number): number => Math.min(MAX_SCREEN_HEIGHT, Math.max(SCREEN_HEIGHT, content));

/**
 * Lo que midió cada pieza y cada muestra al compilar la app (`npm run docs:sizes`): su hueco nace a su tamaño y
 * nada salta al cargar.
 */
export function knownSize(piece: string, scene?: string): { width?: number; height: number } | undefined {
  const size = (sizes as Readonly<Record<string, readonly number[]>>)[scene ? `${piece}/${scene}` : piece];
  return size && { height: size[0], width: size[1] };
}
