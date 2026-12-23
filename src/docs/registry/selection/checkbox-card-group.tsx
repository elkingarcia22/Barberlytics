import * as React from "react";
import { Bell } from "@/icons/glyphs/Bell";
import { FileBarChart } from "@/icons/glyphs/FileBarChart";
import { Gift } from "@/icons/glyphs/Gift";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { CheckboxCardGroup, type SelectionOption } from "@/components/selection";
import { defineEntry, definePlayground } from "../types";
import { checkboxCardGroupVisual } from "./visuals/cardVisuals";

const COLUMNS = ["1", "2", "3", "4"] as const;

const MODULES: SelectionOption[] = [
  { value: "reports", label: "Reportes", description: "Ventas y ocupación por barbero.", icon: FileBarChart },
  { value: "reminders", label: "Recordatorios", description: "Un mensaje antes de cada cita.", icon: Bell, badge: "Incluido" },
  { value: "loyalty", label: "Fidelización", description: "Premia a quien vuelve.", icon: Gift },
  { value: "billing", label: "Facturación electrónica", description: "Actívala primero en Configuración.", icon: ShieldCheck, disabled: true },
];

function PlaygroundDemo({ columns, disabled, label }: { columns: 1 | 2 | 3 | 4; disabled: boolean; label: string }) {
  const [value, setValue] = React.useState<string[]>(["reports"]);
  return <CheckboxCardGroup options={MODULES} value={value} onChange={setValue} columns={columns} disabled={disabled} label={label || undefined} />;
}

function BasicDemo() {
  const [value, setValue] = React.useState<string[]>(["reports", "reminders"]);
  return (
    <div className="w-full space-y-3">
      <CheckboxCardGroup options={MODULES} value={value} onChange={setValue} label="Módulos activos" description="Puedes activar varios." />
      <p className="text-xs text-text-muted">{value.length} módulo(s): {value.join(", ") || "ninguno"}</p>
    </div>
  );
}

function MinimumDemo() {
  const [value, setValue] = React.useState<string[]>([]);
  return <CheckboxCardGroup options={MODULES.slice(0, 3)} value={value} onChange={setValue} columns={3} label="Elige al menos un módulo" error={value.length === 0 ? "Elige al menos uno." : undefined} />;
}

const MAX_CHANNELS = 2;

function MaximumDemo() {
  const [value, setValue] = React.useState<string[]>(["reports"]);
  const isFull = value.length >= MAX_CHANNELS;
  const options = MODULES.slice(0, 3).map((option) => ({ ...option, disabled: isFull && !value.includes(option.value) }));
  return <CheckboxCardGroup columns={3} options={options} value={value} onChange={setValue} label="Elige hasta dos" description={`${value.length} de ${MAX_CHANNELS}`} />;
}

export const checkboxCardGroupEntry = defineEntry({
  id: "checkbox-card-group",
  name: "CheckboxCardGroup",
  group: "selection",
  description:
    "La grilla de tarjetas para selección múltiple: cada una alterna su presencia en un arreglo y muestra un checkbox cuadrado en la esquina. Úsala para activar módulos, permisos o funcionalidades cuando cada opción merece una descripción.",
  importPath: 'import { CheckboxCardGroup } from "@/components/selection"',
  sourcePath: "src/components/selection/CheckboxCardGroup.tsx",
  status: "stable",
  tags: ["multiple", "grid", "field"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      columns: { type: "select", label: "Columnas", options: COLUMNS, default: "2" },
      label: { type: "text", label: "Etiqueta", default: "Módulos activos" },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ columns, label, disabled }) => <PlaygroundDemo columns={Number(columns) as 1 | 2 | 3 | 4} disabled={disabled} label={label} />,
    code: ({ columns, label, disabled }) => {
      const attrs = [columns !== "2" ? `columns={${columns}}` : "", label ? `label="${label}"` : "", disabled ? "disabled" : ""].filter(Boolean).join(" ");
      return `const [value, setValue] = React.useState<string[]>(["reports"]);

<CheckboxCardGroup options={modules} value={value} onChange={setValue}${attrs ? ` ${attrs}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Controlado",
      description: "onChange recibe el arreglo completo ya actualizado.",
      layout: "stretch",
      code: `const [value, setValue] = React.useState<string[]>(["reports", "reminders"]);

<CheckboxCardGroup
  label="Módulos activos"
  description="Puedes activar varios."
  options={[
    { value: "reports", label: "Reportes", description: "Ventas y ocupación por barbero.", icon: FileBarChart },
    { value: "reminders", label: "Recordatorios", description: "Un mensaje antes de cada cita.", icon: Bell, badge: "Incluido" },
    { value: "loyalty", label: "Fidelización", description: "Premia a quien vuelve.", icon: Gift },
    { value: "billing", label: "Facturación electrónica", description: "Actívala primero en Configuración.", icon: ShieldCheck, disabled: true },
  ]}
  value={value}
  onChange={setValue}
/>`,
      render: () => <BasicDemo />,
    },
    {
      id: "minimum",
      title: "Con mínimo requerido",
      description: "Desmarca todas para ver el error del Field.",
      layout: "stretch",
      code: `<CheckboxCardGroup
  label="Elige al menos un módulo"
  columns={3}
  options={modules}
  value={value}
  onChange={setValue}
  error={value.length === 0 ? "Elige al menos uno." : undefined}
/>`,
      render: () => <MinimumDemo />,
    },
    {
      id: "maximum",
      title: "Con un máximo",
      description: "Al llegar al tope se apagan las que faltan, pero las marcadas se pueden quitar.",
      layout: "stretch",
      code: `const isFull = value.length >= 2;

<CheckboxCardGroup
  columns={3}
  label="Elige hasta dos"
  description={\`\${value.length} de 2\`}
  options={modules.map((option) => ({ ...option, disabled: isFull && !value.includes(option.value) }))}
  value={value}
  onChange={setValue}
/>`,
      render: () => <MaximumDemo />,
    },
  ],
  props: [
    { name: "options", type: "SelectionOption[]", description: "value, label, description, eyebrow, badge, icon y disabled por opción." },
    { name: "value", type: "string[]", default: "[]", description: "Valores marcados (controlado)." },
    { name: "onChange", type: "(value: string[]) => void", description: "Recibe el arreglo resultante tras alternar una tarjeta." },
    { name: "columns", type: "1 | 2 | 3 | 4", default: "2", description: "Columnas en desktop." },
    { name: "disabled", type: "boolean", default: "false", description: "Deshabilita todo el grupo." },
    { name: "label", type: "string", description: "Etiqueta del Field envolvente." },
    { name: "description", type: "string", description: "Ayuda bajo la grilla." },
    { name: "error", type: "string", description: "Mensaje de error del Field." },
    { name: "className", type: "string", description: "Clases para el contenedor." },
  ],
  choose: {
    when: ["Se eligen varias entre 2 y 8 opciones que merecen una descripción: módulos, permisos."],
    instead: [
      { need: "Solo se puede elegir una", use: "radio-card-group" },
      { need: "Las opciones son solo nombres, o son muchas", use: "multi-select" },
      { need: "Es una lista corta sin descripción", use: "checkbox" },
    ],
  },
  guidelines: {
    do: ["Úsalo para 2 a 8 opciones con descripción.", "Valida mínimos y máximos en la pantalla que lo usa y comunícalos con `error`."],
    dont: ["No superes cuatro columnas: las tarjetas pierden legibilidad."],
  },
  visual: checkboxCardGroupVisual,
  related: ["card-selection", "radio-card-group", "selectable-card", "checkbox", "multi-select"],
});
