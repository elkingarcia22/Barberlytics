import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PanelBox, PanelBoxHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { defineEntry, definePlayground } from "../types";
import { panelBoxVisual } from "./visuals/boxVisuals";

const VISITS = [
  { when: "29 nov", service: "Corte clásico", barber: "Mateo", total: "$ 45.000" },
  { when: "6 nov", service: "Corte y barba", barber: "Mateo", total: "$ 68.000" },
  { when: "14 oct", service: "Corte clásico", barber: "Camilo", total: "$ 45.000" },
];

function Visits() {
  return (
    <PanelBox as="ul" divided className="w-full max-w-md">
      {VISITS.map((visit) => (
        <li key={visit.when}>
          <PanelBoxHead title={visit.service} description={`${visit.when} · ${visit.barber}`} action={<Text size="sm" weight="semibold" tabular>{visit.total}</Text>} />
        </li>
      ))}
    </PanelBox>
  );
}

export const panelBoxEntry = defineEntry({
  id: "panel-box",
  name: "PanelBox",
  group: "layout",
  description:
    "La caja neutra de un panel: lo que va junto dentro de una página o una pregunta. Por ejemplo, el contacto, las visitas, el descuento de una venta o la cuenta. Comparte borde y radio con PanelField, y con `divided` es una lista de filas. PanelBoxHead es su primera línea: icono, título, detalle y la acción a la derecha.",
  importPath: 'import { PanelBox, PanelBoxHead } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelBox.tsx",
  status: "beta",
  tags: ["panel", "card"],
  playground: definePlayground({
    layout: "start",
    controls: { tone: { type: "select", label: "Tono", options: ["default", "subtle", "primary", "warning"], default: "default" } },
    render: ({ tone }) => (
      <PanelBox tone={tone as "default"} className="w-full max-w-md">
        <PanelBoxHead leading={<IconTile shape="circle" icon={<ThemaIcon name="wallet" />} />} title="Saldo a favor" description="$ 20.000 disponibles" action={<Button size="sm" variant="outline">Usar</Button>} />
      </PanelBox>
    ),
    code: ({ tone }) => `<PanelBox${tone === "default" ? "" : ` tone="${tone}"`}>
  <PanelBoxHead leading={<IconTile … />} title="Saldo a favor" description="$ 20.000 disponibles" action={<Button size="sm" variant="outline">Usar</Button>} />
</PanelBox>`,
  }),
  examples: [
    {
      id: "list",
      title: "Una lista",
      description: "`divided` pone el separador y el relleno de cada fila. Para filas que se tocan está ListItem.",
      layout: "start",
      code: `<PanelBox as="ul" divided>
  <li><PanelBoxHead title="Corte clásico" description="29 nov · Mateo" action="$ 45.000" /></li>
</PanelBox>`,
      render: () => <Visits />,
    },
    {
      id: "switch",
      title: "Con un interruptor",
      description: "`as=\"label\"`: tocar cualquier parte de la caja lo enciende.",
      layout: "start",
      code: `<PanelBox as="label">
  <PanelBoxHead title="Agendar también a su hijo" description="La misma hora, con otro barbero" action={<Switch />} />
</PanelBox>`,
      render: () => (
        <PanelBox as="label" className="w-full max-w-md">
          <PanelBoxHead title="Agendar también a su hijo" description="La misma hora, con otro barbero" action={<Switch defaultChecked />} />
        </PanelBox>
      ),
    },
  ],
  props: [
    { name: "PanelBox.as", type: '"div" | "section" | "ul" | "form" | "label"', default: '"div"', description: "La etiqueta: `ul` para una lista, `form` si se envía, `label` si toda la caja acciona su control." },
    { name: "PanelBox.tone", type: '"default" | "subtle" | "primary" | "warning"', default: '"default"', description: "`subtle` para un resumen que no se edita, `primary` para lo que hay a favor, `warning` para lo que falta." },
    { name: "PanelBox.divided", type: "boolean", default: "false", description: "Cada hijo es una fila con su separador y su relleno." },
    { name: "PanelBoxHead.leading", type: "ReactNode", description: "Un IconTile o una foto." },
    { name: "PanelBoxHead.title / description", type: "ReactNode", description: "De qué es y su detalle." },
    { name: "PanelBoxHead.action", type: "ReactNode", description: "A la derecha: quitarlo, un interruptor, un botón." },
  ],
  choose: {
    when: ["En un cajón o un panel hay datos que se leen juntos y necesitan un marco: el contacto, la cuenta, un descuento."],
    instead: [
      { need: "Es lo principal del panel", use: "panel-card" },
      { need: "Es un campo que se abre para elegir", use: "panel-field" },
      { need: "Son opciones para escoger una", use: "inline-list" },
      { need: "Está en una pantalla, no en un panel", use: "info-card" },
    ],
    pitfalls: ["Con `divided` la caja no pone relleno: lo pone cada hijo directo, así que no los envuelvas en otro `div`."],
  },
  guidelines: {
    do: ["Úsala dentro de PanelQuestion o de una página del panel, para lo que se lee junto."],
    dont: ["No la metas dentro de otra caja ni dentro de InlineList: el borde lo pone la pieza pequeña.", "No la uses para lo principal del panel (PanelCard) ni en una pantalla (InfoCard)."],
  },
  visual: panelBoxVisual,
  related: ["panel-card", "panel-field", "info-card", "list-item"],
});
