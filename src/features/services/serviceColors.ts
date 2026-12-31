import type { AppMessageKey } from "@/app/i18n/types";
import { hslToHex, type Hsl } from "@/themes/color";

/**
 * Los 30 colores que se le pueden poner a un servicio, por familias. Son los mismos que ya guarda el
 * servidor (`#RRGGBB`), por eso no salen del tema: un servicio conserva su color al cambiarlo. Van en
 * matiz, saturación y luz, como la paleta automática (`scheduleColors.ts`); la prueba fija los HEX.
 */
export type ServiceColorFamily = "green" | "yellow" | "blue" | "orange" | "purple" | "pink";

const FAMILIES: readonly { id: ServiceColorFamily; tones: readonly Hsl[] }[] = [
  { id: "green", tones: [{ h: 132, s: 28, l: 60 }, { h: 76.4, s: 61.6, l: 75.5 }, { h: 130.2, s: 35.9, l: 74.3 }, { h: 158.3, s: 39, l: 65.3 }, { h: 105.3, s: 20.2, l: 56.3 }] },
  { id: "yellow", tones: [{ h: 44.2, s: 89.8, l: 76.9 }, { h: 44.4, s: 81.9, l: 69.6 }, { h: 47.4, s: 94, l: 67.3 }, { h: 40.5, s: 72.2, l: 59 }, { h: 54.3, s: 44.7, l: 36.9 }] },
  { id: "blue", tones: [{ h: 189.3, s: 70.3, l: 74.9 }, { h: 207, s: 88, l: 84 }, { h: 212.1, s: 91.8, l: 76.1 }, { h: 197.1, s: 54.3, l: 54.5 }, { h: 213.5, s: 45.3, l: 62.7 }] },
  { id: "orange", tones: [{ h: 14.6, s: 80.9, l: 65.1 }, { h: 27.4, s: 86.2, l: 57.3 }, { h: 18.8, s: 100, l: 80.6 }, { h: 31.7, s: 87.8, l: 61.6 }, { h: 15.5, s: 82.1, l: 53.9 }] },
  { id: "purple", tones: [{ h: 285.4, s: 48.2, l: 83.3 }, { h: 254.3, s: 86.8, l: 79.2 }, { h: 257, s: 22.3, l: 59.6 }, { h: 266.6, s: 55, l: 78.2 }, { h: 280, s: 28.6, l: 67.1 }] },
  { id: "pink", tones: [{ h: 332.2, s: 74.2, l: 81.8 }, { h: 336.9, s: 78.3, l: 67.5 }, { h: 321.8, s: 61.1, l: 50.6 }, { h: 323.4, s: 78.2, l: 65.9 }, { h: 329.7, s: 65.3, l: 66.1 }] },
];

export interface ServiceColor {
  /** `#RRGGBB` en mayúsculas: lo que se guarda. */
  hex: string;
  family: ServiceColorFamily;
  /** Su puesto en la familia, desde 1. */
  tone: number;
}

export const SERVICE_COLORS: readonly ServiceColor[] = FAMILIES.flatMap(({ id, tones }) => tones.map((hsl, index) => ({ hex: hslToHex(hsl).toUpperCase(), family: id, tone: index + 1 })));

export const COLOR_FAMILY_KEYS: Readonly<Record<ServiceColorFamily, AppMessageKey>> = {
  green: "services.color.green",
  yellow: "services.color.yellow",
  blue: "services.color.blue",
  orange: "services.color.orange",
  purple: "services.color.purple",
  pink: "services.color.pink",
};

/** El color de la lista con ese HEX, o `undefined` si no es uno de los 30. */
export function findServiceColor(hex: string | null | undefined): ServiceColor | undefined {
  const wanted = hex?.toUpperCase();
  return wanted ? SERVICE_COLORS.find((color) => color.hex === wanted) : undefined;
}
