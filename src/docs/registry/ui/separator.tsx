import { Separator } from "@/components/ui/separator";
import { defineEntry, definePlayground } from "../types";
import { separatorVisual } from "./visuals/structureVisuals";

const ORIENTATIONS = ["horizontal", "vertical"] as const;

export const separatorEntry = defineEntry({
  id: "separator",
  name: "Separator",
  group: "ui",
  description:
    "Línea de 1px en el color de borde, horizontal o vertical. Úsala para separar bloques de contenido o ítems de una fila cuando el espacio en blanco no basta.",
  importPath: 'import { Separator } from "@/components/ui/separator"',
  sourcePath: "src/components/ui/separator.tsx",
  status: "stable",
  tags: ["radix"],
  playground: definePlayground({
    controls: {
      orientation: { type: "select", options: ORIENTATIONS, default: "horizontal" },
      decorative: { type: "boolean", default: true },
    },
    render: ({ orientation, decorative }) =>
      orientation === "vertical" ? (
        <div className="flex h-8 items-center gap-4 text-sm text-text-primary">
          <span>45 min</span>
          <Separator orientation="vertical" decorative={decorative} />
          <span>Mateo</span>
        </div>
      ) : (
        <div className="w-64 space-y-3 text-sm text-text-primary">
          <span>Corte + barba</span>
          <Separator decorative={decorative} />
          <span>Total $ 45.000</span>
        </div>
      ),
    code: ({ orientation, decorative }) => {
      const attrs = [orientation === "vertical" ? 'orientation="vertical"' : "", decorative ? "" : "decorative={false}"].filter(Boolean).join(" ");
      const tag = `<Separator${attrs ? ` ${attrs}` : ""} />`;
      return orientation === "vertical"
        ? `<div className="flex h-8 items-center gap-4">
  <span>45 min</span>
  ${tag}
  <span>Mateo</span>
</div>`
        : `<div className="space-y-3">
  <span>Corte + barba</span>
  ${tag}
  <span>Total $ 45.000</span>
</div>`;
    },
  }),
  examples: [
    {
      id: "section",
      title: "Entre bloques",
      code: `<div className="space-y-1">
  <h4 className="text-sm font-semibold">Andrés Gómez</h4>
  <p className="text-xs text-text-secondary">Corte y barba · 10:30</p>
</div>
<Separator className="my-4" />
<p className="text-sm">Prefiere tijera arriba y degradado bajo.</p>`,
      render: () => (
        <div className="w-80">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-text-primary">Andrés Gómez</h4>
            <p className="text-xs text-text-secondary">Corte y barba · 10:30</p>
          </div>
          <Separator className="my-4" />
          <p className="text-sm text-text-primary">Prefiere tijera arriba y degradado bajo.</p>
        </div>
      ),
    },
    {
      id: "inline",
      title: "En una fila",
      description: "La vertical usa `self-stretch`: el contenedor debe ser flex con altura.",
      code: `<div className="flex h-5 items-center gap-3 text-sm">
  <span>14 visitas</span>
  <Separator orientation="vertical" />
  <span>2 faltas</span>
  <Separator orientation="vertical" />
  <span>Desde 2024</span>
</div>`,
      render: () => (
        <div className="flex h-5 items-center gap-3 text-sm text-text-primary">
          <span>14 visitas</span>
          <Separator orientation="vertical" />
          <span>2 faltas</span>
          <Separator orientation="vertical" />
          <span>Desde 2024</span>
        </div>
      ),
    },
  ],
  props: [
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Dirección de la línea." },
    { name: "decorative", type: "boolean", default: "true", description: "Si es decorativa se oculta a lectores de pantalla; con `false` se anuncia como separador." },
    { name: "className", type: "string", description: "Márgenes (`my-4`, `mx-2`) o color alternativo." },
  ],
  choose: {
    when: ["Dos bloques necesitan una línea porque el espacio en blanco no basta."],
    instead: [
      { need: "Separa secciones de una portada con un gesto de marca", use: "cut-line" },
      { need: "El bloque nuevo lleva título", use: "section-header" },
    ],
  },
  guidelines: {
    do: ["Añade el margen desde fuera (`my-*`, `mx-*`).", "Pon `decorative={false}` cuando separa secciones con sentido semántico."],
    dont: ["No apiles separadores entre cada elemento de una lista densa; usa bordes en los ítems.", "No la uses como línea de énfasis o decoración de color."],
  },
  related: ["scroll-area", "card"],
  visual: separatorVisual,
});
