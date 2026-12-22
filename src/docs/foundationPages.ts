import type { GlyphIcon } from "@/icons/glyphs";
import { Droplet } from "@/icons/glyphs/Droplet";
import { Droplets } from "@/icons/glyphs/Droplets";
import { Languages } from "@/icons/glyphs/Languages";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { MousePointerClick } from "@/icons/glyphs/MousePointerClick";
import { Palette } from "@/icons/glyphs/Palette";
import { Ruler } from "@/icons/glyphs/Ruler";
import { Shapes } from "@/icons/glyphs/Shapes";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Square } from "@/icons/glyphs/Square";
import { Stamp } from "@/icons/glyphs/Stamp";
import { Type } from "@/icons/glyphs/Type";
import { Hand } from "@/icons/glyphs/Hand";
import { Smartphone } from "@/icons/glyphs/Smartphone";
import type { Localized } from "@/i18n";

export interface FoundationPage {
  id: string;
  label: Localized;
  /** Una línea de qué decide ese fundamento; la usa la portada. */
  description: Localized;
  /** `GlyphIcon` y no un componente genérico: el árbol del shell lo exige. */
  icon: GlyphIcon;
}

export const FOUNDATION_PAGES: readonly FoundationPage[] = [
  {
    id: "vaho",
    label: { es: "Vaho · el sistema", en: "Vaho · the system" },
    description: { es: "La marca del sistema de diseño: concepto, logo, tipografía, color, movimiento, vapor, 3D e implementación.", en: "The design system's brand: concept, logo, type, color, motion, vapor, 3D and implementation." },
    icon: Droplet,
  },
  {
    id: "brand",
    label: { es: "Barberlytics · la empresa", en: "Barberlytics · the company" },
    description: { es: "La marca del producto que ven barberos y clientes. El logotipo: qué dice, cómo está construido y cómo sigue al tema.", en: "The logo: what it says, how it is built and how it follows the theme." },
    icon: Stamp,
  },
  {
    id: "themes",
    label: { es: "Temas", en: "Themes" },
    description: { es: "Diez presets, el personalizado y cómo se arma uno nuevo.", en: "Ten presets, the custom one and how to build a new one." },
    icon: Palette,
  },
  {
    id: "colors",
    label: { es: "Colores y tokens", en: "Colors and tokens" },
    description: { es: "La escala semántica y de dónde sale cada color.", en: "The semantic scale and where each color comes from." },
    icon: Droplets,
  },
  {
    id: "typography",
    label: { es: "Tipografía", en: "Typography" },
    description: { es: "La escala como componentes, sin tamaños a mano.", en: "The scale as components, with no hand-set sizes." },
    icon: Type,
  },
  {
    id: "radius",
    label: { es: "Radios y sombras", en: "Radii and shadows" },
    description: { es: "Las cuatro curvas y los tres niveles de elevación.", en: "The four curves and the three elevation levels." },
    icon: Square,
  },
  {
    id: "spacing",
    label: { es: "Espaciado", en: "Spacing" },
    description: { es: "El ritmo de la página y las tres densidades.", en: "The rhythm of the page and the three densities." },
    icon: Ruler,
  },
  {
    id: "icons",
    label: { es: "Iconos", en: "Icons" },
    description: { es: "El registro semántico: pides un concepto, no un archivo.", en: "The semantic registry: you ask for a concept, not a file." },
    icon: Shapes,
  },
  {
    id: "language",
    label: { es: "Idioma", en: "Language" },
    description: {
      es: "Un interruptor para toda la interfaz, y dónde acaba el sistema y empieza tu app.",
      en: "One switch for the whole interface, and where the system ends and your app begins.",
    },
    icon: Languages,
  },
  {
    id: "voice",
    label: { es: "Voz y tono", en: "Voice and tone" },
    description: {
      es: "Cómo habla Barberlytics: un colega de oficio que lleva bien las cuentas.",
      en: "How Barberlytics speaks: a fellow barber who keeps the books straight.",
    },
    icon: MessageSquareText,
  },
  {
    id: "motion",
    label: { es: "Motion", en: "Motion" },
    description: { es: "Duraciones, curvas y cómo se respeta reducir movimiento.", en: "Durations, easings and how reduced motion is honored." },
    icon: Sparkles,
  },
  {
    id: "mobile",
    label: { es: "Móvil", en: "Mobile" },
    description: { es: "Vaho en iOS y Android: una app para todos los roles y la web en pantalla chica.", en: "Vaho on iOS and Android: one app for every role, and the web on small screens." },
    icon: Smartphone,
  },
  {
    id: "gestures",
    label: { es: "Gestos", en: "Gestures" },
    description: { es: "Lo que hace el dedo, cuándo vibra y cómo se mueve la pieza al soltarla.", en: "What the finger does, when it vibrates and how the piece moves on release." },
    icon: Hand,
  },
  {
    id: "cursors",
    label: { es: "Punteros", en: "Cursors" },
    description: { es: "Qué puntero va con cada acción, y las tijeras de la agenda.", en: "Which cursor goes with each action, and the scissors for booking." },
    icon: MousePointerClick,
  },
];
