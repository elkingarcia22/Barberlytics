/** Las cuentas del recorte, sin interfaz. Corren también en el hilo de la UI mientras el dedo se mueve. */
export interface Size {
  width: number;
  height: number;
}
export interface CropView {
  /** Cuánto se movió la foto desde el centro, en puntos de pantalla. */
  x: number;
  y: number;
  /** 1 es la foto cubriendo justo la guía. */
  zoom: number;
}
/** El trozo elegido, en píxeles de la foto ya girada. */
export interface CropArea extends Size {
  x: number;
  y: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

/** La foto tal como se ve tras los giros de 90°. */
export function turned(photo: Size, rotation: number): Size {
  "worklet";
  return rotation % 180 === 0 ? photo : { width: photo.height, height: photo.width };
}

/** La escala con la que la foto cubre la guía sin dejar huecos. */
export function coverScale(photo: Size, guide: Size): number {
  "worklet";
  return Math.max(guide.width / photo.width, guide.height / photo.height);
}

/** Mantiene la foto tapando la guía: ni más lejos del mínimo ni con un borde a la vista. */
export function clampView(view: CropView, photo: Size, guide: Size): CropView {
  "worklet";
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom));
  const scale = coverScale(photo, guide) * zoom;
  const roomX = Math.max(0, (photo.width * scale - guide.width) / 2);
  const roomY = Math.max(0, (photo.height * scale - guide.height) / 2);
  return { x: Math.min(roomX, Math.max(-roomX, view.x)), y: Math.min(roomY, Math.max(-roomY, view.y)), zoom };
}

/** Píxeles enteros y siempre dentro de la foto: redondear cada lado por su cuenta la pasaba por 1, y Android no lo exporta. */
function insidePhoto(area: CropArea, photo: Size): CropArea {
  const width = Math.min(photo.width, Math.max(1, Math.round(area.width)));
  const height = Math.min(photo.height, Math.max(1, Math.round(area.height)));
  return {
    x: Math.min(photo.width - width, Math.max(0, Math.round(area.x))),
    y: Math.min(photo.height - height, Math.max(0, Math.round(area.y))),
    width,
    height,
  };
}

/** El mismo trozo en otro tamaño de la misma foto. */
export function scaleArea(area: CropArea, from: Size, to: Size): CropArea {
  const [x, y] = [to.width / from.width, to.height / from.height];
  return insidePhoto({ x: area.x * x, y: area.y * y, width: area.width * x, height: area.height * y }, to);
}

export function cropArea(view: CropView, photo: Size, guide: Size): CropArea {
  const scale = coverScale(photo, guide) * view.zoom;
  const width = guide.width / scale;
  const height = guide.height / scale;
  return insidePhoto({ x: (photo.width - width) / 2 - view.x / scale, y: (photo.height - height) / 2 - view.y / scale, width, height }, photo);
}

/** La guía más grande de esa proporción que cabe en el lienzo. */
export function guideIn(canvas: number, aspect: number, margin: number): Size {
  const side = Math.max(0, canvas - margin * 2);
  return aspect >= 1 ? { width: side, height: side / aspect } : { width: side * aspect, height: side };
}
