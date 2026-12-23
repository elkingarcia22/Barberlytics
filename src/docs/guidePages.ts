import type { Localized } from "@/i18n";
import type { GlyphIcon } from "@/icons/glyphs";
import { AppWindow } from "@/icons/glyphs/AppWindow";
import { Bot } from "@/icons/glyphs/Bot";
import { ClipboardList } from "@/icons/glyphs/ClipboardList";
import { History } from "@/icons/glyphs/History";
import { Compass } from "@/icons/glyphs/Compass";
import { FileText } from "@/icons/glyphs/FileText";
import { LayoutPanelTop } from "@/icons/glyphs/LayoutPanelTop";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { LayoutDashboard } from "@/icons/glyphs/LayoutDashboard";
import { PanelRightOpen } from "@/icons/glyphs/PanelRightOpen";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { MousePointerClick } from "@/icons/glyphs/MousePointerClick";
import { Route } from "@/icons/glyphs/Route";
import { Workflow } from "@/icons/glyphs/Workflow";
import { Smartphone } from "@/icons/glyphs/Smartphone";
import { MonitorSmartphone } from "@/icons/glyphs/MonitorSmartphone";

/**
 * Las guías: cómo se trabaja con el sistema y cómo se combinan las piezas.
 * Dos secciones, "Empezar" (reglas, flujo, la IA) y "Patrones" (de los
 * botones a la IA en la operación). Son páginas escritas, no componentes:
 * viven en `pages/guides/` y se enrutan por `#/guides/<id>`.
 */
export type GuideSectionId = "start" | "patterns";

export interface GuideSection {
  id: GuideSectionId;
  label: Localized;
  description: Localized;
  icon: GlyphIcon;
}

export interface GuidePage {
  id: string;
  section: GuideSectionId;
  label: Localized;
  description: Localized;
  /** `GlyphIcon` y no un componente genérico: el árbol del shell lo exige. */
  icon: GlyphIcon;
}

export const GUIDE_SECTIONS: readonly GuideSection[] = [
  {
    id: "start",
    label: { es: "Empezar", en: "Get started" },
    description: { es: "Si es tu primera vez, arranca por aquí.", en: "If this is your first time, start here." },
    icon: Compass,
  },
  {
    id: "patterns",
    label: { es: "Patrones", en: "Patterns" },
    description: {
      es: "Cómo se combinan las piezas para resolver lo que se repite.",
      en: "How the pieces combine to solve what keeps coming up.",
    },
    icon: Workflow,
  },
];

export const GUIDE_PAGES: readonly GuidePage[] = [
  {
    id: "como-usar",
    section: "start",
    label: { es: "Cómo usar el sistema", en: "How to use the system" },
    description: { es: "Las cinco reglas y dónde está cada cosa.", en: "The five rules and where everything lives." },
    icon: ClipboardList,
  },
  {
    id: "flujo-de-trabajo",
    section: "start",
    label: { es: "Flujo de trabajo", en: "Workflow" },
    description: { es: "Cómo se suma una pantalla nueva, del archivo al enlace publicado.", en: "How a new screen gets added, from file to published link." },
    icon: Route,
  },
  {
    id: "trabajar-con-ia",
    section: "start",
    label: { es: "Trabajar con la IA", en: "Working with AI" },
    description: { es: "Qué sabe la IA de este proyecto y de dónde lo saca.", en: "What the AI knows about this project and where it gets it." },
    icon: Bot,
  },
  {
    id: "paridad",
    section: "start",
    label: { es: "Paridad web y móvil", en: "Web and mobile parity" },
    description: { es: "En qué está cada pieza en la web y en la app.", en: "Where each piece stands on web and in the app." },
    icon: MonitorSmartphone,
  },
  {
    id: "cambios",
    section: "start",
    label: { es: "Cambios", en: "Changelog" },
    description: { es: "Qué piezas nacieron, cuáles cambiaron y qué obliga a tocar código.", en: "Which pieces are new, which changed and what requires code changes." },
    icon: History,
  },
  {
    id: "movil",
    section: "patterns",
    label: { es: "De la web al teléfono", en: "From web to phone" },
    description: { es: "Qué piezas van, la cabecera, las listas, Clipper y las hojas.", en: "Which pieces fit, the header, lists, Clipper and sheets." },
    icon: Smartphone,
  },
  {
    id: "botones",
    section: "patterns",
    label: { es: "Botones", en: "Buttons" },
    description: { es: "Jerarquía, combinaciones y el botón de IA.", en: "Hierarchy, combinations and the AI button." },
    icon: MousePointerClick,
  },
  {
    id: "ventanas",
    section: "patterns",
    label: { es: "Modales y drawers", en: "Modals and drawers" },
    description: { es: "Cuándo una ventana, cuándo un panel, cuándo un aviso.", en: "When a window, when a panel, when an alert." },
    icon: AppWindow,
  },
  {
    id: "estados",
    section: "patterns",
    label: { es: "Estados y avisos", en: "States and feedback" },
    description: { es: "Vacíos, carga, avisos, confirmaciones y errores.", en: "Empty, loading, alerts, confirmations and errors." },
    icon: ClipboardList,
  },
  {
    id: "formularios",
    section: "patterns",
    label: { es: "Formularios", en: "Forms" },
    description: { es: "Anatomía del campo, validación y formularios largos.", en: "Field anatomy, validation and long forms." },
    icon: FileText,
  },
  {
    id: "modulo",
    section: "patterns",
    label: { es: "Módulo y sus pestañas", en: "Module and its tabs" },
    description: { es: "Qué control cambia cada cosa y qué se guarda en la dirección.", en: "Which control changes what, and what the URL keeps." },
    icon: LayoutPanelTop,
  },
  {
    id: "filtrar",
    section: "patterns",
    label: { es: "Filtrar y buscar", en: "Filter and search" },
    description: { es: "Columna, panel o barra de alcance, y la búsqueda.", en: "Column, panel or scope bar, plus search." },
    icon: ListFilter,
  },
  {
    id: "tableros",
    section: "patterns",
    label: { es: "Tableros y cifras", en: "Dashboards and figures" },
    description: { es: "Las cifras, la retícula y la forma de cada gráfica.", en: "Figures, the grid and the shape of each chart." },
    icon: LayoutDashboard,
  },
  {
    id: "detalle",
    section: "patterns",
    label: { es: "Del dato al detalle", en: "From figure to detail" },
    description: { es: "Tocar una cifra o una gráfica abre lo que hay detrás.", en: "Tap a figure or chart to open what is behind it." },
    icon: PanelRightOpen,
  },
  {
    id: "seguimiento",
    section: "patterns",
    label: { es: "Seguimiento", en: "Follow-up" },
    description: { es: "El molde de una pantalla donde hay que actuar.", en: "The mold for a screen where work gets done." },
    icon: ListChecks,
  },
  {
    id: "ia-operacion",
    section: "patterns",
    label: { es: "IA en la operación", en: "AI in daily work" },
    description: { es: "La IA propone en su sitio; una persona decide.", en: "AI proposes in place; a person decides." },
    icon: Sparkles,
  },
];

export function findGuide(id: string): GuidePage | undefined {
  return GUIDE_PAGES.find((page) => page.id === id);
}

export function guidesBySection(section: GuideSectionId): GuidePage[] {
  return GUIDE_PAGES.filter((page) => page.section === section);
}
