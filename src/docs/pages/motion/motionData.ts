import type { IconName } from "@/icons";

/**
 * Los nombres del tiempo del sistema y para qué sirve cada uno. Los valores salen del tema en
 * vivo (`src/styles/tokens.css`); el `fallback` solo cubre el primer pintado.
 */

export interface Duration {
  token: string;
  cls: string;
  fallback: number;
  use: string;
  icon: IconName;
}

export const DURATIONS: readonly Duration[] = [
  { token: "--duration-instant", cls: "duration-instant", fallback: 100, use: "Hover y foco", icon: "pointer" },
  { token: "--duration-fast", cls: "duration-fast", fallback: 150, use: "Toggles, chips, tooltips", icon: "check" },
  { token: "--duration-normal", cls: "duration-normal", fallback: 300, use: "Diálogos, velos, cascadas", icon: "layers" },
  { token: "--duration-slow", cls: "duration-slow", fallback: 500, use: "Drawers que recorren la pantalla", icon: "expand" },
];

export interface Ease {
  token: string;
  cls: string;
  points: readonly [number, number, number, number];
  use: string;
}

export const EASES: readonly Ease[] = [
  { token: "--ease-out-expo", cls: "ease-out-expo", points: [0.16, 1, 0.3, 1], use: "Entrar: llega rápido y frena" },
  { token: "--ease-standard", cls: "ease-standard", points: [0.4, 0, 0.2, 1], use: "Salir y cambiar de estado" },
  { token: "--ease-in", cls: "ease-in-standard", points: [0.4, 0, 1, 1], use: "Desaparecer: arranca lento y se va" },
];

export interface Layer {
  token: string;
  cls: string;
  value: string;
  name: string;
  use: string;
}

export const LAYERS: readonly Layer[] = [
  { token: "--z-raised", cls: "z-raised", value: "10", name: "Elevado", use: "Cabeceras pegajosas dentro de una tarjeta o tabla." },
  { token: "--z-sticky", cls: "z-sticky", value: "20", name: "Pegajoso", use: "Barras pegajosas de página." },
  { token: "--z-rail", cls: "z-rail", value: "30", name: "Barra de acciones", use: "La barra de acciones flotante." },
  { token: "--z-sidebar", cls: "z-sidebar", value: "40", name: "Menú lateral", use: "La barra lateral del marco." },
  { token: "--z-header", cls: "z-header", value: "50", name: "Cabecera", use: "La cabecera del marco." },
  { token: "--z-drawer", cls: "z-drawer", value: "60", name: "Drawer", use: "Paneles laterales, como el de la cita." },
  { token: "--z-overlay", cls: "z-overlay", value: "70", name: "Velo", use: "El velo de drawers y diálogos." },
  { token: "--z-dialog", cls: "z-dialog", value: "80", name: "Diálogo", use: "Diálogos centrados, como confirmar un cobro." },
  { token: "--z-popover", cls: "z-popover", value: "90", name: "Popover", use: "Menús, tooltips y la búsqueda ⌘K." },
  { token: "--z-toast", cls: "z-toast", value: "100", name: "Aviso", use: "Avisos: «Cita de Andrés Gómez confirmada». Siempre encima." },
];

export interface CatalogItem {
  name: string;
  use: string;
}

export interface CatalogSource {
  id: string;
  label: string;
  file: string;
  items: readonly CatalogItem[];
}

export const CATALOG: readonly CatalogSource[] = [
  {
    id: "tailwind",
    label: "animate-*",
    file: "tailwind.config.js",
    items: [
      { name: "overlay-in / overlay-out", use: "Velo de drawers y diálogos: solo opacidad, 300/380ms." },
      { name: "drawer-in-{side} / drawer-out-{side}", use: "Sheet: recorrido completo desde su borde, 500ms expo-out al entrar, 300ms al salir." },
      { name: "dialog-in / dialog-out", use: "Diálogo centrado: fade + scale 0.96→1." },
      { name: "shell-reveal-in / shell-reveal-out", use: "Paneles flotantes del shell: clip-path circular desde --reveal-x/--reveal-y." },
      { name: "accordion-down / accordion-up", use: "Acordeones y colapsables: 200ms, expo-out al abrir y estándar al cerrar." },
      { name: "highlight-row", use: "Fila recién creada: un azul que se apaga en 3s." },
      { name: "border-beam", use: "Haz que recorre el borde (BorderBeam), dura --duration s." },
      { name: "bg-pan", use: "Gradiente que se desplaza en bucle, para fondos de IA." },
    ],
  },
  {
    id: "globals",
    label: "Utilidades",
    file: "globals.css",
    items: [
      { name: ".cascade-enter", use: "Los hijos directos entran escalonados 90ms al montar. Úsalo con key={id} para repetirlo al cambiar de pestaña." },
      { name: ".cascade-enter-drawer", use: "Igual, pero espera 280ms a que el drawer termine de deslizarse." },
      { name: "tbody > tr", use: "Las filas de cualquier tabla entran en cascada (55ms) hasta la fila 20." },
      { name: ".popup-cascade", use: "Ítems de menús y selects: pasos de 26ms con tope en el noveno." },
      { name: ".magic-card-sweep + .magic-card-lift", use: "Hover de tarjeta: lavado radial en el primario y 1px de elevación." },
      { name: ".tone-hover", use: "Hover en el acento que se pase por --tone (ver lib/tone.ts)." },
      { name: ".shimmer-mirror", use: "Reflejo que cruza una superficie, para estados de IA pensando." },
    ],
  },
  {
    id: "atmosphere",
    label: "Atmósfera",
    file: "atmosphere.css",
    items: [
      { name: ".reveal / .enter", use: "Aparición al entrar en pantalla y entrada de portada: 14px de ascenso y opacidad. Los ponen Reveal y Enter." },
      { name: ".foil", use: "Lámina dorada sobre una palabra: barrido de luz cada 7s en --color-brand. Lo pone Foil." },
      { name: ".pole / .pole-ring", use: "El poste girando (translateY en bucle) y la rueda vista desde arriba (una vuelta cada 80s)." },
      { name: ".seal-spin / .seal-crown / .seal-beat", use: "El sello: el texto gira en 28s, la corona al revés en 44s y el centro late." },
      { name: ".piece-buzz", use: "El zumbido de la máquina de cortar en BarberPiece." },
      { name: ".cut", use: "El corte de tijera: clip-path sobre la línea y transform hasta --cut-w. Lo pone CutLine." },
      { name: ".marquee", use: "Ticker en bucle con los extremos fundidos; se pausa en hover y envuelve con movimiento reducido." },
      { name: ".tilt", use: "Perspectiva hacia el puntero; useTilt escribe el transform y .tilt-reset lo devuelve." },
      { name: ".grain / .vignette / .halo", use: "Fondos con material: ruido, bordes hundidos y resplandor del primario. Sin coste de scroll." },
      { name: ".brand-ring / .panel-sheen / .barber-stripes", use: "Acabados de panel: borde con gradiente de marca, filo de luz y la diagonal del poste. Los botones no llevan brillo: son planos." },
    ],
  },
];
