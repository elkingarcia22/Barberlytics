import * as React from "react";
import { PickerField } from "@/components/blocks";
import { defineEntry, definePlayground } from "../types";
import { BARBERS, pickerFieldVisual, PickerScene } from "./visuals/pickerFieldVisuals";

function Play({ eyebrow, placeholder, title, locked }: { eyebrow: string; placeholder: string; title: string; locked: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<string | null>(null);
  const chosen = BARBERS.find((item) => item.id === value);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PickerField
        field={{ eyebrow, placeholder, value: chosen?.label ?? "", detail: chosen?.detail, leading: chosen?.leading, icon: "users", round: true, locked, lockedHint: "Solo puedes agendar en tu columna" }}
        open={open}
        onOpenChange={setOpen}
        list={{ title, options: BARBERS, value, onPick: (id) => { setValue(id); setOpen(false); } }}
      />
    </div>
  );
}

export const pickerFieldEntry = defineEntry({
  id: "picker-field",
  name: "PickerField",
  group: "blocks",
  description: "Elegir dentro de un panel sin abrir otra ventana: un campo con foto que dice qué hay elegido y, al tocarlo, su lista en la misma tarjeta. Una o varias opciones, con buscador y con lo que va sumando. PickerList es la lista sola.",
  importPath: 'import { PickerField, PickerList } from "@/components/blocks"',
  sourcePath: "src/components/blocks/PickerField.tsx",
  status: "beta",
  tags: ["bloque", "panel", "selección", "lista"],
  playground: definePlayground({
    layout: "start",
    controls: {
      eyebrow: { type: "text", label: "Qué es", default: "Barbero" },
      placeholder: { type: "text", label: "Sin elegir", default: "Elige un barbero" },
      title: { type: "text", label: "Pregunta", default: "¿Con quién?" },
      locked: { type: "boolean", label: "Con candado", default: false },
    },
    render: ({ eyebrow, placeholder, title, locked }) => <Play eyebrow={eyebrow} placeholder={placeholder} title={title} locked={locked} />,
    code: ({ eyebrow, placeholder, title, locked }) => `<PickerField
  field={{ eyebrow: "${eyebrow}", value: barbero?.name ?? "", placeholder: "${placeholder}", leading: <Avatar … />, round: true${locked ? ', locked: true, lockedHint: "Solo puedes agendar en tu columna"' : ""} }}
  open={abierto === "barbero"}
  onOpenChange={(open) => setAbierto(open ? "barbero" : null)}
  list={{ title: "${title}", options: barberos, value: barberoId, onPick: elegir }}
/>`,
  }),
  examples: [
    {
      id: "chain",
      title: "Un dato lleva al siguiente",
      description: "Cliente con buscador, servicios con su total y barbero.",
      layout: "start",
      code: `const campo = (id) => ({ open: abierto === id, onOpenChange: (open) => setAbierto(open ? id : null) });

<PickerField
  field={{ eyebrow: "Cliente", value: cliente?.name ?? "", placeholder: "Elige al cliente", round: true }}
  {...campo("cliente")}
  list={{
    title: "¿Quién viene?",
    options: clientes,
    value: clienteId,
    search: { placeholder: "Nombre, celular o correo", empty: (q) => \`Nadie coincide con «\${q}»\` },
    onPick: (id) => { setCliente(id); setAbierto("servicios"); },
    footer: <Button variant="outline">Crear cliente</Button>,
  }}
/>
<PickerField
  field={{ eyebrow: "Servicios", value: nombres, icon: "scissors" }}
  {...campo("servicios")}
  list={{ multiple: true, title: "¿Qué se va a hacer?", options: servicios, value: elegidos, onPick: marcar, summary, done }}
/>`,
      render: () => <PickerScene search />,
    },
  ],
  props: [
    { name: "field", type: 'Omit<PanelFieldProps, "open" | "onOpen" | "children">', description: "El campo cerrado: `eyebrow`, `value`, `placeholder`, `detail`, `leading` o `icon`, `round`, `locked` y `lockedHint`." },
    { name: "open", type: "boolean", description: "Si la lista está abierta. Con varios campos, deja abierto uno solo." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Al tocar el campo o cerrar la lista." },
    { name: "list", type: 'Omit<PickerListProps, "onClose">', description: "La lista. Sus props son las de PickerList, debajo." },
    { name: "children", type: "ReactNode", description: "Lo que se abre cuando no es una lista de opciones. Sustituye a `list`." },
    { name: "title", type: "string", description: "De PickerList: la pregunta." },
    { name: "description", type: "string", description: "De PickerList: una línea bajo la pregunta. Dentro del campo solo la lee el lector de pantalla." },
    { name: "note", type: "string", description: "De PickerList: lo que hay que saber antes de elegir. Se ve siempre." },
    { name: "options", type: "{ id, label, detail?, leading?, disabled? }[]", description: "De PickerList: entre qué se elige." },
    { name: "multiple", type: "boolean", default: "false", description: "De PickerList: se pueden marcar varias. `value` pasa a ser una lista." },
    { name: "value", type: "string | null | readonly string[]", description: "De PickerList: la elegida o las elegidas." },
    { name: "onPick", type: "(id: string) => void", description: "De PickerList: al tocar una. No cierra la lista." },
    { name: "search", type: "{ placeholder, empty, filter?, testId? }", description: "De PickerList: el buscador. Sin `filter` busca en el nombre y el detalle, sin tildes. Con `filter`, la lista es lo que devuelva." },
    { name: "summary", type: "{ label, value? }", description: "De PickerList: en el pie, lo que va sumando." },
    { name: "done", type: "{ label, onClick, disabled?, testId? }", description: "De PickerList: el botón que termina cuando se eligen varias." },
    { name: "footer", type: "ReactNode | (query: string) => ReactNode", description: "De PickerList: algo propio en el pie, como «Crear cliente». Como función recibe lo buscado, para crearlo con eso ya puesto." },
    { name: "onClose", type: "() => void", description: "De PickerList, cuando se usa sola: cerrar sin cambiar nada." },
  ],
  choose: {
    when: ["Dentro de un panel o un cajón, elegir entre opciones con foto o con un dato que decide."],
    instead: [
      { need: "Un formulario, con opciones de solo texto", use: "single-select" },
      { need: "Cientos de opciones en un formulario", use: "searchable-select" },
      { need: "Dos a cuatro opciones que conviene ver siempre", use: "radio-card-group" },
      { need: "Solo mostrar el dato, sin cambiarlo", use: "panel-field" },
    ],
    pitfalls: ["`onPick` no cierra la lista: ciérrala tú o abre el campo que sigue.", "Con `search.filter` las `options` no se usan: la función decide qué sale, también sin buscar."],
  },
  guidelines: {
    do: ["Escribe el título de la lista como una pregunta corta."],
    dont: ["No lo uses para ajustes de encendido y apagado."],
  },
  visual: pickerFieldVisual,
  related: ["panel-field", "inline-list", "selectable-row", "task-panel"],
});
