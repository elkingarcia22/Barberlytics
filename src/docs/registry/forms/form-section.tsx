import * as React from "react";
import { Plus } from "@/icons/glyphs/Plus";
import { Field, FormSection } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { defineEntry, definePlayground } from "../types";
import { formSectionVisual } from "./visuals/inputVisuals";

function SaveDemo() {
  const [name, setName] = React.useState("Barbería Centro");
  const [saved, setSaved] = React.useState(true);
  return (
    <FormSection
      title="Datos de la sucursal"
      description="Los clientes los ven al reservar."
      actions={
        <Button size="sm" disabled={saved} onClick={() => setSaved(true)}>
          {saved ? "Guardado" : "Guardar"}
        </Button>
      }
    >
      <Field label="Nombre" required>
        <Input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSaved(false);
          }}
        />
      </Field>
      <Field label="Cómo llegar">
        <Textarea placeholder="Al lado del parque, segundo piso." onChange={() => setSaved(false)} />
      </Field>
    </FormSection>
  );
}

function SettingsDemo() {
  const [remind, setRemind] = React.useState(true);
  const [receipt, setReceipt] = React.useState(false);
  const rows = [
    { id: "remind", label: "Recordatorio de la cita", checked: remind, onChange: setRemind },
    { id: "receipt", label: "Recibo por correo", checked: receipt, onChange: setReceipt },
  ];
  return (
    <FormSection title="Avisos">
      {rows.map((row) => (
        <label key={row.id} htmlFor={row.id} className="flex items-center justify-between text-sm text-text-primary">
          {row.label}
          <Switch id={row.id} checked={row.checked} onCheckedChange={row.onChange} />
        </label>
      ))}
    </FormSection>
  );
}

export const formSectionEntry = defineEntry({
  id: "form-section",
  name: "FormSection",
  group: "forms",
  description:
    "Una tarjeta que agrupa campos relacionados bajo un título, una descripción y un slot de acciones. Úsala para dividir formularios largos en bloques con sentido propio: datos generales, configuración, permisos.",
  importPath: 'import { FormSection } from "@/components/forms"',
  sourcePath: "src/components/forms/FormSection.tsx",
  status: "stable",
  tags: ["card", "layout"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      title: { type: "text", label: "Título", default: "Horario de la sucursal" },
      description: { type: "text", label: "Descripción", default: "Lo que ve el cliente al reservar." },
      withActions: { type: "boolean", label: "Con acciones", default: true },
    },
    render: ({ title, description, withActions }) => (
      <FormSection
        title={title || undefined}
        description={description || undefined}
        actions={
          withActions ? (
            <Button size="sm" variant="outline">
              <Plus /> Copiar de Norte
            </Button>
          ) : undefined
        }
      >
        <Field label="Abre">
          <Input defaultValue="9:00" />
        </Field>
        <Field label="Cierra">
          <Input defaultValue="19:00" />
        </Field>
      </FormSection>
    ),
    code: ({ title, description, withActions }) => {
      const attrs = [title ? `title="${title}"` : "", description ? `description="${description}"` : ""].filter(Boolean);
      const actions = withActions ? `  actions={<Button size="sm" variant="outline"><Plus /> Copiar de Norte</Button>}\n` : "";
      const open = attrs.length || actions ? `<FormSection\n${attrs.map((a) => `  ${a}\n`).join("")}${actions}>` : "<FormSection>";
      return `${open}
  <Field label="Abre">
    <Input defaultValue="9:00" />
  </Field>
  <Field label="Cierra">
    <Input defaultValue="19:00" />
  </Field>
</FormSection>`;
    },
  }),
  examples: [
    {
      id: "with-actions",
      title: "Con acción de guardado",
      description: "El slot de acciones queda alineado con el título. Edita un campo para habilitar el botón.",
      layout: "stretch",
      code: `<FormSection
  title="Datos de la sucursal"
  description="Los clientes los ven al reservar."
  actions={<Button size="sm" disabled={saved} onClick={save}>{saved ? "Guardado" : "Guardar"}</Button>}
>
  <Field label="Nombre" required>
    <Input value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
  </Field>
  <Field label="Cómo llegar">
    <Textarea placeholder="Al lado del parque, segundo piso." />
  </Field>
</FormSection>`,
      render: () => <SaveDemo />,
    },
    {
      id: "settings",
      title: "Filas de configuración",
      description: "El contenido no tiene por qué ser inputs: cualquier fila con space-y-6 encaja.",
      layout: "stretch",
      code: `<FormSection title="Avisos">
  <label className="flex items-center justify-between text-sm">
    Recordatorio de la cita
    <Switch checked={remind} onCheckedChange={setRemind} />
  </label>
  <label className="flex items-center justify-between text-sm">
    Recibo por correo
    <Switch checked={receipt} onCheckedChange={setReceipt} />
  </label>
</FormSection>`,
      render: () => <SettingsDemo />,
    },
    {
      id: "headless",
      title: "Sin encabezado",
      description: "Sin título ni acciones, la tarjeta añade el padding superior por sí sola.",
      layout: "stretch",
      code: `<FormSection>
  <Field label="Código de invitación">
    <Input placeholder="BRB-2026" />
  </Field>
</FormSection>`,
      render: () => (
        <FormSection>
          <Field label="Código de invitación">
            <Input placeholder="BRB-2026" />
          </Field>
        </FormSection>
      ),
    },
  ],
  props: [
    { name: "title", type: "string", description: "Título del bloque, en 18px bold." },
    { name: "description", type: "string", description: "Texto secundario bajo el título." },
    { name: "actions", type: "React.ReactNode", description: "Botones o menús alineados a la derecha del encabezado." },
    { name: "children", type: "React.ReactNode", description: "Los campos; se separan con space-y-6." },
    { name: "...props", type: 'React.HTMLAttributes<HTMLDivElement>', description: "Atributos de la Card contenedora." },
  ],
  choose: {
    when: ["Un formulario largo se divide en bloques con sentido propio."],
    instead: [
      { need: "Son ajustes que se aplican al instante", use: "settings" },
      { need: "El formulario vive en un cajón", use: "drawer-section" },
      { need: "Es un bloque de contenido, no de campos", use: "card" },
    ],
  },
  guidelines: {
    do: ["Agrupa de 2 a 6 campos por sección; más de eso, divide.", "Usa el título para nombrar el bloque, no la pantalla completa.", "Reserva las acciones para operaciones locales al bloque (añadir fila, restablecer)."],
    dont: ["No anides FormSection dentro de FormSection.", "No pongas el botón de envío global dentro de una sección: va al pie del formulario."],
  },
  visual: formSectionVisual,
  related: ["field", "card", "section-header", "button"],
});
