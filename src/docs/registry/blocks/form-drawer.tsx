import * as React from "react";
import { FormDrawer } from "@/components/blocks";
import { Field } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { defineEntry, definePlayground } from "../types";
import { formDrawerRecipe } from "../recipes/formRecipes";
import { FormScene, formDrawerVisual } from "./visuals/formDrawerVisuals";

interface PlayProps {
  as: string;
  title: string;
  submitLabel: string;
  disabled: boolean;
}

function Play({ as, title, submitLabel, disabled }: PlayProps) {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Abrir</Button>
      <FormDrawer as={as === "modal" ? "modal" : "drawer"} open={open} onClose={close} title={title} submitLabel={submitLabel} disabled={disabled} onSubmit={close}>
        <Field label="Nota"><Input placeholder="Qué hay que saber" /></Field>
      </FormDrawer>
    </>
  );
}

export const formDrawerEntry = defineEntry({
  id: "form-drawer",
  name: "FormDrawer",
  group: "blocks",
  description: "Una tarea corta en un cajón o en un modal: unos campos, Cancelar y un botón que dice lo que hace. Envía con Enter, se bloquea mientras guarda y no se cierra a la mitad.",
  importPath: 'import { FormDrawer } from "@/components/blocks"',
  sourcePath: "src/components/blocks/FormDrawer.tsx",
  status: "beta",
  tags: ["bloque", "formulario", "cajón", "modal"],
  playground: definePlayground({
    controls: {
      as: { type: "select", label: "Ventana", options: ["drawer", "modal"], default: "drawer" },
      title: { type: "text", label: "Título", default: "Agregar nota" },
      submitLabel: { type: "text", label: "Botón", default: "Guardar nota" },
      disabled: { type: "boolean", label: "Falta algo", default: false },
    },
    render: ({ as, title, submitLabel, disabled }) => <Play as={as} title={title} submitLabel={submitLabel} disabled={disabled} />,
    code: ({ as, title, submitLabel, disabled }) => `<FormDrawer${as === "modal" ? '\n  as="modal"' : ""}
  open={open}
  onClose={cerrar}
  title="${title}"
  submitLabel="${submitLabel}"${disabled ? "\n  disabled" : ""}
  pending={guardar.isPending}
  onSubmit={() => guardar.mutate(nota, { onSuccess: cerrar, onError: toastError })}
>
  <Field label="Nota"><Input … /></Field>
</FormDrawer>`,
  }),
  examples: [
    {
      id: "modal",
      title: "Una pregunta, en modal",
      description: "Escribe y pulsa Enter. Mientras guarda no se puede cerrar.",
      code: `<FormDrawer
  as="modal"
  open={open}
  onClose={cerrar}
  title="Agregar etiqueta"
  description="Julián Torres"
  submitLabel="Guardar etiqueta"
  disabled={!texto.trim()}
  pending={guardar.isPending}
  onSubmit={guardarEtiqueta}
>
  <Field label="Etiqueta" required><Input value={texto} onChange={…} /></Field>
</FormDrawer>`,
      render: () => <FormScene as="modal" />,
    },
    {
      id: "rhf",
      title: "Con un formulario propio",
      description: "Con React Hook Form el `<form>` es tuyo. El bloque solo necesita su `id`.",
      code: `<FormDrawer open={open} onClose={cerrar} title="Crear cliente" submitLabel="Crear cliente" formId="cliente" pending={crear.isPending}>
  <form id="cliente" onSubmit={form.handleSubmit(enviar)} className="flex flex-col gap-5">
    …
  </form>
</FormDrawer>`,
      render: () => <FormScene />,
    },
  ],
  recipes: [formDrawerRecipe],
  props: [
    { name: "open", type: "boolean", description: "Si la ventana está abierta." },
    { name: "onClose", type: "() => void", description: "Cancelar, la X, Escape o un toque fuera. Aquí se limpia lo escrito." },
    { name: "as", type: '"drawer" | "modal"', default: '"drawer"', description: "Cajón para varios campos; modal para una o dos preguntas." },
    { name: "title", type: "string", description: "La acción, con su verbo." },
    { name: "description", type: "string", description: "Sobre quién o sobre qué." },
    { name: "submitLabel", type: "string", description: "Lo que hace el botón principal: «Guardar nota»." },
    { name: "submitIcon", type: "ReactNode", description: "Su icono. Al guardar lo reemplaza el giro." },
    { name: "tone", type: '"danger"', description: "Lo que hace no se puede deshacer, o quita algo: el principal va en rojo y Enter no envía." },
    { name: "onSubmit", type: "() => void", description: "Enviar, con el botón o con Enter. Con `formId` lo hace el formulario de dentro." },
    { name: "formId", type: "string", description: "El `id` de un `<form>` que ya está dentro. Sin él, el bloque pone el suyo." },
    { name: "disabled", type: "boolean", default: "false", description: "Falta algo: el principal se apaga." },
    { name: "pending", type: "boolean", default: "false", description: "Se está guardando: el pie no responde y la ventana no se cierra." },
    { name: "dirty", type: "boolean", description: "Hay algo escrito. Bajo 1024 px, cerrar pregunta antes de perderlo. Sin esto lo nota solo: basta con escribir o elegir algo." },
    { name: "cancelLabel", type: "string", default: '"Cancelar"', description: "El otro botón." },
    { name: "size", type: "DrawerShellProps[\"size\"]", default: '"md"', description: "El ancho de la ventana. En un modal no hay `full`." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) del cuerpo." },
    { name: "submitTestId", type: "string", description: "El del botón principal." },
    { name: "children", type: "ReactNode", description: "Los campos, con `Field`." },
  ],
  choose: {
    when: ["Crear o cambiar algo con pocos campos, sin dejar la pantalla."],
    instead: [
      { need: "Ajustes que se guardan todos juntos", use: "settings-drawer" },
      { need: "Armar algo mirando la agenda", use: "task-panel" },
      { need: "Solo confirmar", use: "confirm-dialog" },
      { need: "Pasos que dependen uno de otro", use: "stepper" },
    ],
    pitfalls: ["En el teléfono, deslizar o cancelar con algo escrito pregunta «¿Descartar los cambios?». Lo nota solo; pasa `dirty` si tu campo no es un `input`.", "No cierra al enviar: ciérralo tú cuando el guardado salga bien.", "Un botón de dentro sin `type=\"button\"` no envía el formulario: solo el del pie, o Enter."],
  },
  guidelines: {
    do: ["Deja lo escrito si el guardado falla."],
    dont: ["No lo abras encima de otro cajón: dentro de un panel, es una página suya."],
  },
  visual: formDrawerVisual,
  related: ["drawer-shell", "modal-shell", "field", "settings-drawer", "task-panel"],
});
