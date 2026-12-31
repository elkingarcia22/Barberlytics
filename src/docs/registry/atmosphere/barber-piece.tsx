import { BarberPiece, type BarberPieceKind } from "@/components/atmosphere";
import { defineEntry, definePlayground } from "../types";
import { barberPieceVisual } from "./visuals/pieceVisuals";

const KINDS = ["clipper", "scissors", "comb", "razor", "brush", "chair", "spray", "dryer", "mirror", "towel", "lotion"] as const;

export const barberPieceEntry = defineEntry({
  id: "barber-piece",
  name: "BarberPiece",
  group: "atmosphere",
  description:
    "Once objetos de la barbería, cada uno con su gesto en bucle: la máquina zumba, las tijeras cortan, la silla sube, la toalla suelta vaho. El cuerpo va en el gradiente de marca y la línea en la tinta del tema. Decorativo.",
  importPath: 'import { BarberPiece } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/pieces/BarberPiece.tsx",
  status: "stable",
  tags: ["barbería", "svg", "bucle", "ilustración", "decorativo"],
  playground: definePlayground({
    controls: {
      kind: { type: "select", label: "Pieza", options: KINDS, default: "scissors" },
      size: { type: "number", label: "Lado (px)", default: 176, min: 64, max: 240, step: 8 },
      animated: { type: "boolean", label: "Con movimiento", default: true },
    },
    render: ({ kind, size, animated }) => <BarberPiece kind={kind as BarberPieceKind} size={size} animated={animated} />,
    code: ({ kind, size, animated }) => `<BarberPiece kind="${kind}"${size === 176 ? "" : ` size={${size}}`}${animated ? "" : " animated={false}"} />`,
  }),
  examples: [
    {
      id: "tools",
      title: "Tres herramientas en fila",
      description: "Para una portada o una página de marca: pocas piezas y con aire.",
      code: `<div className="flex gap-6">
  <BarberPiece kind="scissors" size={120} />
  <BarberPiece kind="clipper" size={120} />
  <BarberPiece kind="brush" size={120} />
</div>`,
      render: () => (
        <div className="flex flex-wrap justify-center gap-6">
          <BarberPiece kind="scissors" size={120} />
          <BarberPiece kind="clipper" size={120} />
          <BarberPiece kind="brush" size={120} />
        </div>
      ),
    },
  ],
  props: [
    { name: "kind", type: '"clipper" | "scissors" | "comb" | "razor" | "brush" | "chair" | "spray" | "dryer" | "mirror" | "towel" | "lotion"', description: "Qué objeto se pinta." },
    { name: "size", type: "number", default: "176", description: "Lado del cuadro en px; el dibujo escala con él." },
    { name: "animated", type: "boolean", default: "true", description: "Con `false` la pieza se queda quieta." },
    { name: "className", type: "string", description: "Posición y márgenes." },
  ],
  choose: {
    when: ["Una portada o un estado especial lleva un objeto del oficio con su gesto."],
    instead: [
      { need: "Se cuenta una acción de la app", use: "barber-scene" },
      { need: "Es textura de fondo", use: "barber-glyph" },
      { need: "Es un icono de la interfaz", use: "thema-icon" },
    ],
  },
  guidelines: {
    do: ["Úsala en portadas, páginas de marca y piezas de comunicación.", "Elige la pieza por lo que cuenta el texto de al lado."],
    dont: ["No la uses como icono de un botón o del menú: para eso está `ThemaIcon`.", "No la pongas en pantallas de trabajo como la agenda o la caja."],
  },
  related: ["barber-scene", "barber-glyph", "barber-pole", "rotating-seal"],
  visual: barberPieceVisual,
});
