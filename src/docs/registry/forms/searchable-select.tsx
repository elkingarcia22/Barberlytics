import * as React from "react";
import { Field, SearchableSelect, type SearchableSelectOption } from "@/components/forms";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { defineEntry, definePlayground } from "../types";
import { searchableSelectVisual } from "./visuals/selectVisuals";

const SERVICES: SearchableSelectOption[] = [
  { value: "cut", label: "Corte clásico", description: "30 min · $35.000" },
  { value: "fade", label: "Degradado", description: "45 min · $42.000" },
  { value: "kid", label: "Corte de niño", description: "25 min · $25.000" },
  { value: "scissors", label: "Corte a tijera", description: "45 min · $45.000" },
  { value: "beard", label: "Perfilado de barba", description: "20 min · $20.000" },
  { value: "shave", label: "Afeitado con toalla", description: "30 min · $30.000" },
  { value: "combo", label: "Corte + barba", description: "45 min · $45.000" },
];

const CLIENT_PHOTO = "https://randomuser.me/api/portraits/men/32.jpg";

const CLIENTS: SearchableSelectOption[] = [
  {
    value: "santiago",
    label: "Santiago Pérez",
    description: "300 123 4567",
    leading: (
      <Avatar size="sm">
        <AvatarImage src={CLIENT_PHOTO} alt="" />
        <AvatarFallback>SP</AvatarFallback>
      </Avatar>
    ),
  },
  { value: "mateo", label: "Mateo Rojas", description: "311 222 3344", leading: <Avatar size="sm"><AvatarFallback>MR</AvatarFallback></Avatar> },
  { value: "andres", label: "Andrés Gómez", description: "320 555 1020", leading: <Avatar size="sm"><AvatarFallback>AG</AvatarFallback></Avatar> },
];

function LeadingDemo() {
  const [value, setValue] = React.useState("santiago");
  return <SearchableSelect options={CLIENTS} value={value} onValueChange={setValue} placeholder="Elige el cliente" searchPlaceholder="Nombre o celular" />;
}

const BARBERS: SearchableSelectOption[] = [
  { value: "daniela", label: "Daniela Osorio", description: "Libre a las 3:30 p. m." },
  { value: "julian", label: "Julián Mejía", description: "Libre a las 4:00 p. m." },
  { value: "santiago", label: "Santiago Ríos", description: "Sin huecos hoy", disabled: true },
];

function CreateDemo() {
  const [brand, setBrand] = React.useState("");
  const [brands, setBrands] = React.useState(["Johnny B", "Tec Italy"]);
  return (
    <SearchableSelect
      options={brands.map((name) => ({ value: name, label: name }))}
      value={brand}
      onValueChange={setBrand}
      onCreate={(text) => {
        setBrands((current) => [...current, text]);
        return text;
      }}
      placeholder="Elige o escribe una marca"
    />
  );
}

function PlaygroundDemo({ placeholder, searchPlaceholder, disabled }: { placeholder: string; searchPlaceholder: string; disabled: boolean }) {
  const [value, setValue] = React.useState<string | undefined>(undefined);
  return <SearchableSelect options={SERVICES} value={value} onValueChange={setValue} placeholder={placeholder} searchPlaceholder={searchPlaceholder} disabled={disabled} />;
}

function BasicDemo() {
  const [value, setValue] = React.useState<string | undefined>("fade");
  const selected = SERVICES.find((option) => option.value === value);
  return (
    <div className="w-full space-y-3">
      <SearchableSelect options={SERVICES} value={value} onValueChange={setValue} placeholder="Elige un servicio" searchPlaceholder="Buscar servicio" />
      <p className="text-xs text-text-muted">Elegido: {selected ? selected.label : "ninguno"}</p>
    </div>
  );
}

function BarberDemo() {
  const [value, setValue] = React.useState<string | undefined>(undefined);
  return (
    <Field label="Barbero" required error={value ? undefined : "Elige un barbero para continuar."}>
      <SearchableSelect options={BARBERS} value={value} onValueChange={setValue} placeholder="Elige un barbero" emptyMessage="Ningún barbero coincide" />
    </Field>
  );
}

export const searchableSelectEntry = defineEntry({
  id: "searchable-select",
  name: "SearchableSelect",
  group: "forms",
  description:
    "Un select de una sola opción con búsqueda integrada en el popover, filtrada por cmdk. Úsalo cuando la lista supera las diez opciones o quien la usa sabe lo que busca y prefiere escribir a desplazarse.",
  importPath: 'import { SearchableSelect } from "@/components/forms"',
  sourcePath: "src/components/forms/SearchableSelect.tsx",
  status: "stable",
  tags: ["popover", "command", "controlled"],
  playground: definePlayground({
    layout: "start",
    controls: {
      placeholder: { type: "text", default: "Selecciona una opción" },
      searchPlaceholder: { type: "text", label: "Placeholder de búsqueda", default: "Buscar…" },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ placeholder, searchPlaceholder, disabled }) => (
      <div className="w-full max-w-sm">
        <PlaygroundDemo placeholder={placeholder} searchPlaceholder={searchPlaceholder} disabled={disabled} />
      </div>
    ),
    code: ({ placeholder, searchPlaceholder, disabled }) => {
      const attrs = [
        placeholder !== "Selecciona una opción" ? `placeholder="${placeholder}"` : "",
        searchPlaceholder !== "Buscar…" ? `searchPlaceholder="${searchPlaceholder}"` : "",
        disabled ? "disabled" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `const [value, setValue] = React.useState<string>();

<SearchableSelect options={services} value={value} onValueChange={setValue}${attrs ? ` ${attrs}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Controlado con filtro",
      description: "Abre el popover y escribe: la lista se filtra por el label y la descripción de cada opción.",
      layout: "start",
      frameClassName: "min-h-[360px]",
      code: `const [value, setValue] = React.useState<string>("fade");

<SearchableSelect
  options={[
    { value: "cut", label: "Corte clásico", description: "30 min · $35.000" },
    { value: "fade", label: "Degradado", description: "45 min · $42.000" },
    { value: "kid", label: "Corte de niño", description: "25 min · $25.000" },
  ]}
  value={value}
  onValueChange={setValue}
  placeholder="Elige un servicio"
  searchPlaceholder="Buscar servicio"
/>`,
      render: () => (
        <div className="w-full max-w-sm">
          <BasicDemo />
        </div>
      ),
    },
    {
      id: "descriptions",
      title: "Con descripciones, requerido y opción deshabilitada",
      description: "El error desaparece al elegir un barbero.",
      layout: "start",
      frameClassName: "min-h-[380px]",
      code: `<Field label="Barbero" required error={value ? undefined : "Elige un barbero para continuar."}>
  <SearchableSelect
    options={[
      { value: "daniela", label: "Daniela Osorio", description: "Libre a las 3:30 p. m." },
      { value: "santiago", label: "Santiago Ríos", description: "Sin huecos hoy", disabled: true },
    ]}
    value={value}
    onValueChange={setValue}
    placeholder="Elige un barbero"
    emptyMessage="Ningún barbero coincide"
  />
</Field>`,
      render: () => (
        <div className="w-full max-w-sm">
          <BarberDemo />
        </div>
      ),
    },
    {
      id: "leading",
      title: "Con avatar o miniatura",
      description: "`leading` pinta la cara del cliente (o la miniatura de un servicio, con `IconTile src`). Sale en cada opción y en el botón con la opción elegida. La búsqueda mira el label y la descripción, no el id.",
      layout: "start",
      frameClassName: "min-h-[320px]",
      code: `<SearchableSelect
  options={clients.map((client) => ({
    value: client.id,
    label: client.name,
    description: client.phone,
    leading: (
      <Avatar size="sm">
        {client.avatarUrl && <AvatarImage src={client.avatarUrl} alt="" />}
        <AvatarFallback>{initials(client.name)}</AvatarFallback>
      </Avatar>
    ),
  }))}
  value={clientId}
  onValueChange={setClientId}
/>`,
      render: () => (
        <div className="w-full max-w-sm">
          <LeadingDemo />
        </div>
      ),
    },
    {
      id: "create",
      title: "Crear lo que no está",
      description: "Con `onCreate` se sugieren los que ya existen y se crea el nuevo al escribirlo. Escribe «Suavecito» y pulsa Enter. No ofrece crear uno que ya está, aunque cambien las mayúsculas.",
      layout: "start",
      frameClassName: "min-h-[320px]",
      code: `const [brand, setBrand] = React.useState("");
const [brands, setBrands] = React.useState(["Johnny B", "Tec Italy"]);

<SearchableSelect
  options={brands.map((name) => ({ value: name, label: name }))}
  value={brand}
  onValueChange={setBrand}
  onCreate={(text) => {
    setBrands((current) => [...current, text]);
    return text;
  }}
  placeholder="Elige o escribe una marca"
/>`,
      render: () => (
        <div className="w-full max-w-sm">
          <CreateDemo />
        </div>
      ),
    },
    {
      id: "disabled",
      title: "Deshabilitado",
      layout: "start",
      code: `<SearchableSelect options={clients} value="andres" disabled />`,
      render: () => (
        <div className="w-full max-w-sm">
          <SearchableSelect options={CLIENTS} value="andres" disabled />
        </div>
      ),
    },
  ],
  props: [
    { name: "options", type: "SearchableSelectOption[]", description: "Opciones con value, label, description, keywords, leading (avatar o miniatura) y disabled. Todas son opcionales salvo las dos primeras. Se filtra por label, description y keywords con la regla de todos los buscadores (`matchesSearchText`). Mira todas las palabras, sin tildes, y un celular escrito como sea." },
    { name: "value", type: "string", description: "Valor seleccionado (controlado)." },
    { name: "onValueChange", type: "(value: string) => void", description: "Se llama al elegir; el popover se cierra solo." },
    { name: "placeholder", type: "string", default: '"Selecciona una opción"', description: "Texto del trigger sin selección." },
    { name: "searchPlaceholder", type: "string", default: '"Buscar…"', description: "Placeholder del CommandInput." },
    { name: "emptyMessage", type: "string", default: '"No se encontraron resultados."', description: "Mensaje cuando el filtro no coincide con nada." },
    { name: "disabled", type: "boolean", default: "false", description: "Deshabilita el trigger." },
    { name: "className", type: "string", description: "Clases extra para el trigger." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Abre la lista al aparecer, cuando lo siguiente es elegir." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Avisa al abrirse y al cerrarse, también al elegir." },
    { name: "onCreate", type: "(text: string) => string | null", description: "Deja crear lo que no está en la lista: al escribir algo nuevo aparece la fila para crearlo. Devuelve el valor que queda elegido; súmalo tú a `options`." },
    { name: "createLabel", type: "(text: string) => string", default: "«Crear «texto»»", description: "El texto de la fila para crear." },
    { name: "id", type: "string", description: "Para enlazarlo con su `<label htmlFor>`." },
    { name: "aria-label", type: "string", description: "El nombre del campo cuando no hay etiqueta visible; sin él ni `id`, el `placeholder`." },
  ],
  choose: {
    when: ["Se elige una entre más de 10 opciones, o entre nombres propios: clientes, ciudades.", "Hay que encontrar por algo que no se ve, como el celular (`keywords`).", "Se repiten nombres que alguien escribe, como una marca: sugiere los que ya hay y crea el nuevo (`onCreate`)."],
    instead: [
      { need: "La lista es corta", use: "single-select" },
      { need: "Se eligen varias", use: "multi-select" },
      { need: "Son 2 o 3 opciones", use: "segmented-control" },
      { need: "Son acciones, no valores", use: "command" },
    ],
    pitfalls: ["Filtra lo que ya está cargado: con miles de opciones, busca en el servidor."],
  },
  guidelines: {
    do: ["Úsalo a partir de ~10 opciones o con nombres propios (personas, ciudades).", "Aprovecha `description` para desambiguar homónimos.", "Si las opciones son personas, pon `keywords: personSearchText(persona)` para que se encuentren por celular y correo aunque no se muestren.", "Personaliza `emptyMessage` con una acción posible cuando exista."],
  },
  visual: searchableSelectVisual,
  related: ["single-select", "multi-select", "select", "field", "popover"],
});
