import type { IconData } from "./iconTypes";

/**
 * Iconos dibujados para Thema porque Hugeicons (gratis) no los tiene.
 *
 * Es la excepción a «nada de SVG pegados»: cada uno lo aprobó el usuario y sigue la
 * gramática de Hugeicons stroke rounded —lienzo 24×24, un solo trazo de 1.5 con puntas
 * y uniones redondas, `currentColor`, sin relleno—, así se pinta con `ThemaIcon` y
 * `iconComponent` igual que los demás. Antes de añadir otro, busca en el paquete.
 */

/** Bigote tupido con las puntas levantadas; ocupa casi todo el ancho para pesar como los demás a 16 px. Equipo, en el menú (aprobado el 2026-12-15). */
export const MustacheIcon: IconData = [
  [
    "path",
    {
      d: "M12 9.39C12.86 7.07 14.81 6.2 16.75 7.21C19.02 8.38 20.32 11.56 22.69 9.68C23.02 14.61 20.75 17.8 17.4 17.8C15.02 17.8 13.3 15.77 12 13.88C10.7 15.77 8.98 17.8 6.6 17.8C3.25 17.8 0.98 14.61 1.31 9.68C3.68 11.56 4.98 8.38 7.25 7.21C9.19 6.2 11.14 7.07 12 9.39Z",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5",
      key: "0",
    },
  ],
];
