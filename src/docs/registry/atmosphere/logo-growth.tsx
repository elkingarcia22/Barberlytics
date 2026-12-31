import { LogoGrowth } from "@/components/atmosphere";
import { defineEntry, definePlayground } from "../types";
import { logoGrowthVisual } from "./visuals/logoVisuals";

export const logoGrowthEntry = defineEntry({
  id: "logo-growth",
  name: "LogoGrowth",
  group: "atmosphere",
  description:
    "«Crece», la animación grande del logo: unas barras suben, la tendencia remonta sobre ellas, se vuelve la flecha y entra el nombre. Se reproduce una vez al entrar en pantalla (4,4 s) o se lleva a mano con `progress`.",
  importPath: 'import { LogoGrowth } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/logo/LogoGrowth.tsx",
  status: "stable",
  tags: ["logo", "marca", "animación", "portada"],
  playground: definePlayground({
    controls: { progress: { type: "number", label: "Avance (%)", default: 45, min: 0, max: 100, step: 1 } },
    layout: "stretch",
    render: ({ progress }) => <LogoGrowth progress={progress / 100} />,
    code: ({ progress }) => `<LogoGrowth progress={${progress / 100}} />`,
  }),
  examples: [
    {
      id: "intro",
      title: "Abriendo una presentación",
      description: "Sin `progress` corre sola la primera vez que se ve y se queda en el logo.",
      layout: "stretch",
      code: `<LogoGrowth className="h-96" />`,
      render: () => <LogoGrowth className="h-96" />,
    },
  ],
  props: [
    { name: "progress", type: "number", description: "La lleva a mano, de 0 a 1. Sin ella se reproduce sola una vez." },
    { name: "durationMs", type: "number", default: "4400", description: "Lo que dura entera." },
    { name: "label", type: "string", default: '"Barberlytics"', description: "Nombre accesible del escenario." },
    { name: "className", type: "string", description: "El alto del escenario (`h-80` por defecto). El ancho es el del contenedor." },
  ],
  choose: {
    when: ["La marca se presenta una vez, en grande, y cuenta su idea."],
    instead: [
      { need: "Es un gesto corto o una espera", use: "logo-motion" },
      { need: "El logo va quieto", use: "barberlytics-logo" },
    ],
  },
  guidelines: {
    do: ["Para el arranque de la app, la portada de una presentación o el inicio de un video.", "Dale al menos 320px de ancho: las barras y el logo necesitan sitio."],
    dont: ["No la repitas en cada visita a una pantalla: son 4,4 segundos.", "No pongas texto encima mientras corre."],
  },
  related: ["logo-motion", "barberlytics-logo", "enter"],
  visual: logoGrowthVisual,
});
