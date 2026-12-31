import * as React from "react";
import { InlineList } from "@/components/panel";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { inlineListVisual } from "./visuals/listVisuals";

function Demo() {
  const [open, setOpen] = React.useState(true);
  const [picked, setPicked] = React.useState("Corte clásico");
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>Abrir la lista</Button>;
  return (
    <div className="w-full max-w-sm">
      <InlineList title="¿Qué se va a hacer?" description="Los servicios de la sucursal." onClose={() => setOpen(false)} footer={<Button className="flex-1" onClick={() => setOpen(false)}>Listo</Button>}>
        <div role="radiogroup" className="flex flex-col gap-1">
          {["Corte clásico", "Fade", "Barba"].map((name) => (
            <SelectableRow key={name} role="radio" checked={picked === name} label={name} onClick={() => setPicked(name)}>
              <Text as="span" weight="medium">{name}</Text>
            </SelectableRow>
          ))}
        </div>
      </InlineList>
    </div>
  );
}

const PLAY_SERVICES = ["Corte clásico", "Fade", "Arreglo de barba", "Corte de niño", "Cejas"] as const;

/** La lista del playground: lo que cambia son la cabecera, el número de filas y el pie. */
function PlaygroundList({ title, description, rows, withFooter }: { title: string; description: string; rows: number; withFooter: boolean }) {
  const [open, setOpen] = React.useState(true);
  const [picked, setPicked] = React.useState<string>(PLAY_SERVICES[0]);
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>Abrir la lista</Button>;
  return (
    <div className="w-full max-w-sm">
      <InlineList
        title={title}
        description={description || undefined}
        onClose={() => setOpen(false)}
        footer={withFooter ? <Button className="flex-1" onClick={() => setOpen(false)}>Agregar {picked.toLowerCase()}</Button> : undefined}
      >
        <div role="radiogroup" aria-label={title} className="flex flex-col gap-1">
          {PLAY_SERVICES.slice(0, rows).map((name) => (
            <SelectableRow key={name} role="radio" checked={picked === name} label={name} onClick={() => setPicked(name)}>
              <Text as="span" weight="medium">{name}</Text>
            </SelectableRow>
          ))}
        </div>
      </InlineList>
    </div>
  );
}

export const inlineListEntry = defineEntry({
  id: "inline-list",
  name: "InlineList",
  group: "selection",
  description: "La lista que se abre en su sitio, dentro de su campo (PanelField) o bajo su fila. En un campo sigue la misma tarjeta, sin otra cabecera. Suelta, trae título y cierre. El pie, con la acción que confirma, queda siempre a la vista. Reemplaza al modal o al drawer cuando lo que se elige es parte de lo que se está viendo.",
  importPath: 'import { InlineList } from "@/components/panel"',
  sourcePath: "src/components/panel/InlineList.tsx",
  status: "beta",
  tags: ["panel", "inline", "list"],
  playground: definePlayground({
    layout: "start",
    controls: {
      title: { type: "text", label: "Título", default: "¿Qué se va a hacer?" },
      description: { type: "text", label: "Descripción", default: "Los servicios de la sucursal." },
      rows: { type: "number", label: "Filas", default: 3, min: 1, max: 5, step: 1 },
      withFooter: { type: "boolean", label: "Con pie", default: true },
    },
    render: ({ title, description, rows, withFooter }) => <PlaygroundList title={title} description={description} rows={rows} withFooter={withFooter} />,
    code: ({ title, description, withFooter }) =>
      [
        "<InlineList",
        `  title="${title}"`,
        description ? `  description="${description}"` : "",
        "  onClose={() => setOpen(false)}",
        withFooter ? '  footer={<Button className="flex-1">Agregar {picked}</Button>}' : "",
        ">",
        '  <div role="radiogroup" className="flex flex-col gap-1">',
        "    {services.map((name) => <SelectableRow key={name} role=\"radio\" checked={picked === name} label={name} onClick={() => setPicked(name)} />)}",
        "  </div>",
        "</InlineList>",
      ]
        .filter(Boolean)
        .join("\n"),
  }),
  examples: [
    {
      id: "basic",
      title: "Con su acción al pie",
      layout: "start",
      code: `<InlineList title="¿Qué se va a hacer?" onClose={close} footer={<Button className="flex-1">Listo</Button>}>…</InlineList>`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "Qué se elige, como pregunta o nombre." },
    { name: "description", type: "string", description: "Una línea de ayuda. Dentro de un PanelField no se pinta: la lee el lector de pantalla." },
    { name: "note", type: "string", description: "Lo que hay que saber antes de elegir. Se ve siempre, también dentro de un campo." },
    { name: "onClose", type: "() => void", description: "La cruz de la cabecera. Dentro de un campo, se cierra tocando el campo." },
    { name: "footer", type: "ReactNode", description: "La acción que confirma, con el verbo y lo elegido." },
  ],
  choose: {
    when: ["Lo que se elige es parte de lo que ya se está viendo: el barbero de una cita, un servicio más."],
    instead: [
      { need: "Es un campo de un formulario normal", use: "single-select" },
      { need: "La tarea pide su propio espacio", use: "drawer-shell" },
      { need: "Son acciones, no valores", use: "dropdown-menu" },
    ],
  },
  guidelines: { do: ["Ábrela bajo lo que la abrió: se lleva a la vista sola."], dont: ["No anides una dentro de otra.", "No le pongas un scroll propio: con el del panel basta."] },
  visual: inlineListVisual,
  related: ["panel-field", "selectable-row"],
});
