import * as React from "react";
import { Field, MultiSelect, type MultiSelectOption } from "@/components/forms";
import { defineEntry, definePlayground } from "../types";
import { multiSelectRecipe } from "../recipes/formRecipes";
import { multiSelectVisual } from "./visuals/selectVisuals";

const SERVICES: MultiSelectOption[] = [
  { value: "cut", label: "Corte clásico" },
  { value: "beard", label: "Perfilado de barba" },
  { value: "combo", label: "Corte + barba" },
  { value: "kid", label: "Corte de niño" },
];

const BRANCHES: MultiSelectOption[] = [
  { value: "centro", label: "Centro", description: "8 barberos" },
  { value: "norte", label: "Norte", description: "5 barberos" },
  { value: "chapinero", label: "Chapinero", description: "Cerrada por obras", disabled: true },
];

function useSelection(initial: string[] = []) {
  return React.useState<string[]>(initial);
}

function PlaygroundDemo({ placeholder, disabled }: { placeholder: string; disabled: boolean }) {
  const [value, setValue] = useSelection(["cut"]);
  return <MultiSelect options={SERVICES} value={value} onValueChange={setValue} placeholder={placeholder} disabled={disabled} />;
}

function BasicDemo() {
  const [value, setValue] = useSelection([]);
  return (
    <div className="w-full space-y-3">
      <MultiSelect options={SERVICES} value={value} onValueChange={setValue} />
      <p className="text-xs text-text-muted">{value.length === 0 ? "Nada elegido" : `${value.length} servicio(s): ${value.join(", ")}`}</p>
    </div>
  );
}

function DescriptionsDemo() {
  const [value, setValue] = useSelection(["centro"]);
  return (
    <Field label="Sucursales del cupón" description="Chapinero no se puede elegir: está cerrada.">
      <MultiSelect options={BRANCHES} value={value} onValueChange={setValue} placeholder="Elige una o varias sucursales" />
    </Field>
  );
}

function LimitDemo() {
  const MAX = 2;
  const [value, setValue] = useSelection([]);
  const handleChange = (next: string[]) => setValue(next.slice(0, MAX));
  return (
    <Field label="Servicios destacados" error={value.length >= MAX ? "Son dos como máximo." : undefined}>
      <MultiSelect options={SERVICES} value={value} onValueChange={handleChange} placeholder="Hasta dos servicios" />
    </Field>
  );
}

export const multiSelectEntry = defineEntry({
  id: "multi-select",
  name: "MultiSelect",
  group: "forms",
  description:
    "Un combobox controlado para elegir varias opciones, que muestra lo elegido como chips removibles dentro del trigger. Úsalo cuando haga falta combinar etiquetas, servicios o sucursales sin abandonar el formulario.",
  importPath: 'import { MultiSelect } from "@/components/forms"',
  sourcePath: "src/components/forms/MultiSelect.tsx",
  status: "stable",
  tags: ["popover", "command", "controlled"],
  playground: definePlayground({
    layout: "start",
    controls: {
      placeholder: { type: "text", default: "Seleccionar opciones" },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ placeholder, disabled }) => (
      <div className="w-full max-w-md">
        <PlaygroundDemo placeholder={placeholder} disabled={disabled} />
      </div>
    ),
    code: ({ placeholder, disabled }) => {
      const attrs = [placeholder !== "Seleccionar opciones" ? `placeholder="${placeholder}"` : "", disabled ? "disabled" : ""].filter(Boolean).join(" ");
      return `const [value, setValue] = React.useState<string[]>(["cut"]);

<MultiSelect options={options} value={value} onValueChange={setValue}${attrs ? ` ${attrs}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Controlado",
      description: "El valor es un arreglo de strings; cada chip tiene su propia X para quitarlo.",
      layout: "start",
      frameClassName: "min-h-[320px]",
      code: `const [value, setValue] = React.useState<string[]>([]);

<MultiSelect
  options={[
    { value: "cut", label: "Corte clásico" },
    { value: "beard", label: "Perfilado de barba" },
    { value: "combo", label: "Corte + barba" },
  ]}
  value={value}
  onValueChange={setValue}
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <BasicDemo />
        </div>
      ),
    },
    {
      id: "descriptions",
      title: "Con descripciones y opción deshabilitada",
      layout: "start",
      frameClassName: "min-h-[340px]",
      code: `<Field label="Sucursales del cupón" description="Chapinero no se puede elegir: está cerrada.">
  <MultiSelect
    options={[
      { value: "centro", label: "Centro", description: "8 barberos" },
      { value: "chapinero", label: "Chapinero", description: "Cerrada por obras", disabled: true },
    ]}
    value={value}
    onValueChange={setValue}
    placeholder="Elige una o varias sucursales"
  />
</Field>`,
      render: () => (
        <div className="w-full max-w-md">
          <DescriptionsDemo />
        </div>
      ),
    },
    {
      id: "limit",
      title: "Con límite de selección",
      description: "El límite vive en el onValueChange del consumidor; el componente no lo impone.",
      layout: "start",
      frameClassName: "min-h-[320px]",
      code: `const MAX = 2;
const handleChange = (next: string[]) => setValue(next.slice(0, MAX));

<Field label="Servicios destacados" error={value.length >= MAX ? "Son dos como máximo." : undefined}>
  <MultiSelect options={options} value={value} onValueChange={handleChange} placeholder="Hasta dos servicios" />
</Field>`,
      render: () => (
        <div className="w-full max-w-md">
          <LimitDemo />
        </div>
      ),
    },
  ],
  recipes: [multiSelectRecipe],
  props: [
    { name: "options", type: "MultiSelectOption[]", description: "Lista de opciones: value, label y, opcionales, description, leading (avatar o miniatura), meta (un dato corto a la derecha, como cuántas hay) y disabled. Se filtra por label y description." },
    { name: "value", type: "string[]", default: "[]", description: "Valores seleccionados (controlado)." },
    { name: "onValueChange", type: "(value: string[]) => void", description: "Se llama con el arreglo completo al añadir o quitar una opción." },
    { name: "placeholder", type: "string", default: '"Seleccionar opciones"', description: "Texto del trigger cuando no hay selección." },
    { name: "searchPlaceholder", type: "string", default: '"Buscar..."', description: "Placeholder del campo de búsqueda del popover." },
    { name: "emptyMessage", type: "string", default: '"No se encontraron resultados."', description: "Mensaje cuando la lista queda vacía." },
    { name: "disabled", type: "boolean", default: "false", description: "Deshabilita el trigger completo." },
    { name: "className", type: "string", description: "Clases extra para el trigger." },
    { name: "ariaLabel", type: "string", description: "Nombre accesible del trigger cuando no va dentro de un Field con etiqueta." },
    { name: "id", type: "string", description: "Id del trigger, para enlazarlo con su etiqueta." },
    { name: "onCreate", type: "(text: string) => string | null", description: "Deja crear una opción con lo escrito en el buscador (fila «Crear «texto»» o Enter). Devuelve el valor que se agrega, ya normalizado, o null si no vale. Sin ella no se puede crear." },
    { name: "createLabel", type: "(text: string) => string", default: '(text) => `Crear «${text}»`', description: "El texto de la fila para crear." },
    { name: "data-testid", type: "string", description: "Identificador para pruebas (`data-testid`) del botón que abre la lista." },
  ],
  choose: {
    when: ["Se eligen varias opciones de una lista de 5 o más, dentro de un formulario."],
    instead: [
      { need: "Solo se elige una", use: "single-select" },
      { need: "Son pocas y merecen descripción", use: "checkbox-card-group" },
      { need: "Son pocas y solo nombres", use: "checkbox" },
    ],
    pitfalls: ["Los chips hacen crecer el campo: con muchos elegidos, resume con `+N`."],
  },
  guidelines: {
    do: ["Úsalo a partir de 5 opciones; con menos, un CheckboxCardGroup se lee mejor.", "Envuélvelo en un Field para etiqueta, ayuda y error.", "Ordena las opciones por frecuencia de uso o alfabéticamente.", "Para etiquetas libres (las del cliente), pasa `onCreate` y normaliza ahí (minúsculas, sin espacios dobles): así no se usa un `<datalist>` del navegador."],
  },
  visual: multiSelectVisual,
  related: ["single-select", "searchable-select", "checkbox-card-group", "field", "badge"],
});
