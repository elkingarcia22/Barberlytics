import type * as React from "react";
import type { IconName } from "@/icons";
import { SceneAi, SceneCheck, SceneColors, SceneIcons, ScenePieces, SceneSystem } from "../trabajo/RuleScenes";

/** Las seis reglas de «Cómo usar el sistema»: una línea, una escena y la pregunta para revisarla. */
export interface Rule {
  id: string;
  icon: IconName;
  title: string;
  text: string;
  /** Cómo se revisa antes de entregar, en forma de pregunta. */
  check: string;
  href: string;
  link: string;
  scene: () => React.ReactNode;
}

export const RULES: readonly Rule[] = [
  {
    id: "sistema",
    icon: "layers",
    title: "Todo sale del sistema",
    text: "Botones, tablas, avisos: todo es de @/components. Si algo no existe, se pregunta; y si hace falta, se crea como componente documentado.",
    check: "¿Cada pieza viene de @/components?",
    href: "#/",
    link: "Ver los componentes",
    scene: SceneSystem,
  },
  {
    id: "iconos",
    icon: "scissors",
    title: "Iconos del registro",
    text: "Se piden por concepto con ThemaIcon. Nada de SVG pegados ni iconos de Figma.",
    check: "¿Los iconos son ThemaIcon con un nombre del registro?",
    href: "#/foundations/icons",
    link: "Ver iconos",
    scene: SceneIcons,
  },
  {
    id: "color",
    icon: "palette",
    title: "Colores y letra del tema",
    text: "Solo clases del tema (bg-primary, text-text-secondary) y la escala de Heading y Text. Nunca un hex ni un bg-blue-500.",
    check: "¿Ningún hex, ningún color de la paleta de Tailwind?",
    href: "#/foundations/colors",
    link: "Ver color",
    scene: SceneColors,
  },
  {
    id: "piezas",
    icon: "sliders",
    title: "Las piezas se ven como vienen",
    text: "className acomoda (ancho, márgenes, orden); no cambia colores, bordes ni esquinas.",
    check: "¿className solo acomoda, no pinta?",
    href: "#/guides/botones",
    link: "Ver botones",
    scene: ScenePieces,
  },
  {
    id: "validacion",
    icon: "check",
    title: "Se cierra con la validación",
    text: "Antes de decir que está listo: npm run check y npm run verify. El check también avisa de las clases que no pintan nada. Si falla, se arregla; no se apaga.",
    check: "¿npm run check y npm run verify en verde?",
    href: "#/guides/flujo-de-trabajo",
    link: "Ver el flujo",
    scene: SceneCheck,
  },
  {
    id: "ia",
    icon: "sparkles",
    title: "La IA sigue las mismas reglas",
    text: "Claude, Cursor, Codex y Gemini leen AGENTS.md y el catálogo. Se le pide la pantalla por lo que se ve.",
    check: "¿Lo que hizo la IA pasa las mismas cinco preguntas?",
    href: "#/guides/trabajar-con-ia",
    link: "Trabajar con la IA",
    scene: SceneAi,
  },
];

export const RULES_TEXT = RULES.map((rule, i) => `${i + 1}. ${rule.title}: ${rule.text}`).join("\n");

export const ruleAnchor = (id: string) => `regla-${id}`;
