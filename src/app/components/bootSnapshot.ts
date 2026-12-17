/**
 * La foto del skeleton de arranque. Al abrir la app, la hoja de estilos y el skeleton de React llegan
 * con el JavaScript (en desarrollo, cientos de módulos): hasta entonces la pantalla quedaría en el
 * color de fondo. Para no dejarla vacía, cada vez que se pinta el skeleton del marco se guarda dónde
 * cae cada bloque (posición, tamaño, radio y color ya resueltos) y `public/boot-skeleton.js` lo
 * vuelve a dibujar en la siguiente carga, antes de que llegue nada: con estilos en línea, sin
 * depender de la hoja ni del tema.
 */

export const BOOT_SNAPSHOT_PREFIX = "thema-boot-skeleton:";
/** Las rutas que se recuerdan; al pasarse, se olvida la más vieja. */
const MAX_SNAPSHOTS = 40;
const INDEX_KEY = `${BOOT_SNAPSHOT_PREFIX}index`;

export interface BootRect {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Radio del borde, en px. */
  r: number;
  /** Fondo resuelto. */
  bg: string;
  /** Borde resuelto (solo los paneles). */
  border?: string;
  /** Un bloque del skeleton (late); los paneles se quedan quietos. */
  bone?: true;
}

export interface BootSnapshot {
  /** Ancho de la ventana al tomar la foto: con otro ancho no se usa. */
  vw: number;
  bg: string;
  rects: BootRect[];
}

const PANELS = "aside, header";
/** Las tarjetas del skeleton: cualquier caja con borde y esquinas redondeadas. */
const MIN_CARD_RADIUS = 8;
const isCard = (element: Element) => {
  const style = getComputedStyle(element);
  return Number.parseFloat(style.borderTopWidth) > 0 && Number.parseFloat(style.borderTopLeftRadius) >= MIN_CARD_RADIUS;
};
const BONES = "[data-slot='skeleton']";

function rectOf(element: Element, bone: boolean, card = false): BootRect | null {
  const box = element.getBoundingClientRect();
  if (box.width < 2 || box.height < 2 || box.top > window.innerHeight || box.bottom < 0) return null;
  const style = getComputedStyle(element);
  const rect: BootRect = {
    x: Math.round(box.left),
    y: Math.round(box.top),
    w: Math.round(box.width),
    h: Math.round(box.height),
    r: Number.parseFloat(style.borderTopLeftRadius) || 0,
    bg: style.backgroundColor,
  };
  if (bone) return { ...rect, bone: true };
  return card ? { ...rect, border: style.borderTopColor } : rect;
}

/** La clave de la foto: la dirección sin la consulta. */
export const bootSnapshotKey = (pathname: string) => `${BOOT_SNAPSHOT_PREFIX}${pathname.replace(/\/+$/, "") || "/"}`;

function remember(key: string) {
  const index: string[] = JSON.parse(localStorage.getItem(INDEX_KEY) ?? "[]");
  const next = [key, ...index.filter((item) => item !== key)];
  next.slice(MAX_SNAPSHOTS).forEach((stale) => localStorage.removeItem(stale));
  localStorage.setItem(INDEX_KEY, JSON.stringify(next.slice(0, MAX_SNAPSHOTS)));
}

/**
 * Guarda la foto de la pantalla mientras carga: el marco que haya (menú y cabecera, de verdad o en
 * skeleton) y los bloques de `region`, la silueta de la ruta, para la dirección `pathname`.
 */
export function saveBootSnapshot(region: HTMLElement, pathname: string): void {
  try {
    const app = document.getElementById("root") ?? document.body;
    const panels = [...app.querySelectorAll(PANELS)].map((element) => rectOf(element, false));
    const cards = [...region.querySelectorAll("div")].filter(isCard).map((element) => rectOf(element, false, true));
    const bones = [...app.querySelectorAll(BONES)].map((element) => rectOf(element, true));
    const rects = [...panels, ...cards, ...bones].filter((rect): rect is BootRect => rect !== null);
    if (rects.length === 0) return;
    const snapshot: BootSnapshot = { vw: window.innerWidth, bg: getComputedStyle(document.documentElement).backgroundColor, rects };
    const key = bootSnapshotKey(pathname);
    localStorage.setItem(key, JSON.stringify(snapshot));
    remember(key);
  } catch {
    /* sin espacio o sin localStorage: la próxima carga solo pinta el fondo */
  }
}
