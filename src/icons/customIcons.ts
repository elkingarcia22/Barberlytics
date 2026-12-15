import type { IconData } from "./iconTypes";

/**
 * Iconos dibujados para Thema porque Hugeicons (gratis) no los tiene.
 *
 * Es la excepción a «nada de SVG pegados»: cada uno lo aprobó el usuario y sigue la
 * gramática de Hugeicons stroke rounded —lienzo 24×24, un solo trazo de 1.5 con puntas
 * y uniones redondas, `currentColor`, sin relleno—, así se pinta con `ThemaIcon` y
 * `iconComponent` igual que los demás. Antes de añadir otro, busca en el paquete.
 */

/** Bigote de manubrio con las puntas hacia arriba. Equipo, en el menú (aprobado el 2026-12-15). */
export const MustacheIcon: IconData = [
  [
    "path",
    {
      d: "M12 9.64C13.2 8.02 14.8 7.48 16.4 8.56C17.8 9.5 18.8 11.26 20 11.26C20.9 11.26 21.4 10.31 21.2 9.23C21.6 12.88 19.6 15.58 16.8 15.31C14.8 15.18 13.2 13.69 12 12.61C10.8 13.69 9.2 15.18 7.2 15.31C4.4 15.58 2.4 12.88 2.8 9.23C2.6 10.31 3.1 11.26 4 11.26C5.2 11.26 6.2 9.5 7.6 8.56C9.2 7.48 10.8 8.02 12 9.64Z",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5",
      key: "0",
    },
  ],
];
