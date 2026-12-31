import { BarberScene, type BarberSceneKind } from "@/components/atmosphere";
import { defineEntry, definePlayground } from "../types";
import { barberSceneVisual } from "./visuals/pieceVisuals";

const KINDS = ["pole-wipe", "scissor-cut", "razor-swipe", "clipper-pass", "seal-stamp", "comb-sort"] as const;

export const barberSceneEntry = defineEntry({
  id: "barber-scene",
  name: "BarberScene",
  group: "atmosphere",
  description:
    "Seis acciones de la app contadas con una herramienta del oficio. El poste barre y cambia de pantalla, la tijera pasa al siguiente paso y la navaja borra. La máquina carga, el sello guarda y el peine ordena. Es una ilustración en bucle de 220 × 130, no la transición de una pantalla real.",
  importPath: 'import { BarberScene } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/scenes/BarberScene.tsx",
  status: "stable",
  tags: ["barbería", "bucle", "ilustración", "transición", "decorativo"],
  playground: definePlayground({
    controls: {
      kind: { type: "select", label: "Escena", options: KINDS, default: "pole-wipe" },
      animated: { type: "boolean", label: "Con movimiento", default: true },
    },
    render: ({ kind, animated }) => <BarberScene kind={kind as BarberSceneKind} animated={animated} />,
    code: ({ kind, animated }) => `<BarberScene kind="${kind}"${animated ? "" : " animated={false}"} />`,
  }),
  examples: [
    {
      id: "with-text",
      title: "Con lo que cuenta al lado",
      description: "La escena no se lee sola: el texto dice la acción.",
      code: `<BarberScene kind="comb-sort" />
<p>Ordena tu lista por última visita</p>`,
      render: () => (
        <div className="flex flex-col items-center gap-4">
          <BarberScene kind="comb-sort" />
          <p className="text-sm text-text-secondary">Ordena tu lista por última visita</p>
        </div>
      ),
    },
  ],
  props: [
    { name: "kind", type: '"pole-wipe" | "scissor-cut" | "razor-swipe" | "clipper-pass" | "seal-stamp" | "comb-sort"', description: "Qué acción se cuenta." },
    { name: "animated", type: "boolean", default: "true", description: "Con `false` la escena se queda quieta." },
    { name: "className", type: "string", description: "Posición y márgenes." },
  ],
  choose: {
    when: ["Se ilustra una acción, como guardar u ordenar, en una guía o una portada."],
    instead: [
      { need: "Basta con el objeto", use: "barber-piece" },
      { need: "Hay que decir cuánto falta", use: "progress" },
    ],
  },
  guidelines: {
    do: ["Úsala para explicar una función: una bienvenida, una novedad, una presentación.", "Acompáñala siempre de un texto que diga la acción."],
    dont: ["No la uses como indicador de avance: se repite sola y no sabe cuánto falta.", "No pongas varias juntas salvo en una galería: todas se mueven a la vez."],
  },
  related: ["barber-piece", "logo-motion", "spinner"],
  visual: barberSceneVisual,
});
