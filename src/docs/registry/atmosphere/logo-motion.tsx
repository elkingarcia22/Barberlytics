import { LogoMotion, type LogoMotionKind } from "@/components/atmosphere";
import { defineEntry, definePlayground } from "../types";
import { logoMotionVisual } from "./visuals/logoVisuals";

const KINDS = ["heartbeat", "loader", "entrance", "shine"] as const;

export const logoMotionEntry = defineEntry({
  id: "logo-motion",
  name: "LogoMotion",
  group: "atmosphere",
  description:
    "El logo de Barberlytics con un gesto corto: latido y carga sobre la flecha, entrada y brillo sobre el logotipo. Se repite o hace el gesto una sola vez y se queda en el logo final.",
  importPath: 'import { LogoMotion } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/logo/LogoMotion.tsx",
  status: "stable",
  tags: ["logo", "marca", "animación", "carga"],
  playground: definePlayground({
    controls: {
      kind: { type: "select", label: "Gesto", options: KINDS, default: "heartbeat" },
      height: { type: "number", label: "Alto (px)", default: 40, min: 16, max: 72, step: 2 },
      loop: { type: "boolean", label: "En bucle", default: true },
    },
    render: ({ kind, height, loop }) => <LogoMotion key={`${kind}-${loop}`} kind={kind as LogoMotionKind} height={height} loop={loop} />,
    code: ({ kind, height, loop }) => `<LogoMotion kind="${kind}" height={${height}}${loop ? "" : " loop={false}"} />`,
  }),
  examples: [
    {
      id: "loading-screen",
      title: "Mientras arranca la app",
      description: "Con `label` el lector de pantalla oye qué está pasando.",
      code: `<LogoMotion kind="loader" label="Cargando Barberlytics" />`,
      render: () => <LogoMotion kind="loader" label="Cargando Barberlytics" />,
    },
  ],
  props: [
    { name: "kind", type: '"heartbeat" | "loader" | "entrance" | "shine"', description: "El gesto. Latido y carga usan la flecha; entrada y brillo, el logotipo." },
    { name: "height", type: "number", default: "56 (flecha) · 34 (logotipo)", description: "Alto del logo en px." },
    { name: "loop", type: "boolean", default: "true", description: "Con `false` hace el gesto una vez y se queda en el logo final." },
    { name: "label", type: "string", description: "Nombre accesible. Sin él la pieza es decorativa (`aria-hidden`)." },
    { name: "className", type: "string", description: "Posición y márgenes." },
  ],
  choose: {
    when: ["El logo saluda o acompaña una espera de toda la aplicación."],
    instead: [
      { need: "Es una presentación completa", use: "logo-growth" },
      { need: "Carga una parte de la pantalla", use: "skeleton" },
      { need: "El logo va quieto", use: "barberlytics-logo" },
    ],
  },
  guidelines: {
    do: ["En una cabecera, `entrance` con `loop={false}`: entra una vez y se queda.", "Deja `loader` para el arranque de la app, con su `label`."],
    dont: ["No lo uses en cada carga: una tabla o una tarjeta llevan su esqueleto.", "No dejes el logo del menú en bucle: en pantallas de trabajo va quieto."],
  },
  related: ["barberlytics-logo", "logo-growth", "rotating-seal", "spinner"],
  visual: logoMotionVisual,
});
