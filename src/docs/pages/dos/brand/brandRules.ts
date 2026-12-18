/** Las reglas del logo en una línea cada una; lo que va entre comillas invertidas se pinta como código. */
export const BRAND_RULES = {
  do: [
    "Colócalo sobre el fondo de la app o de una superficie; el color lo pone el tema.",
    "Deja alrededor, como mínimo, el alto de la «B» (0,5 × la altura del logo).",
    "Usa el logotipo completo a partir de 20 px de alto y la flecha sola a partir de 16 px.",
    "En el cromo oscuro (rail, cabecera) usa el contenedor con `text-nav-foreground`.",
    "Usa `gradient=\"mono\"` cuando el gradiente no exista: grabado, una tinta, un icono de sistema.",
  ],
  dont: [
    "No lo estires ni lo gires: cambia solo `height`.",
    "No le pongas un color a mano ni lo saques del tema.",
    "No uses `gradient=\"ai\"` fuera de una superficie de IA: es la gradación de la IA, no la de la marca.",
    "No separes «lytics» de «Barber» ni uses la flecha con el texto en otra tipografía.",
    "No lo pongas sobre fotos o gradientes de fondo: pierde el pulso.",
  ],
};
