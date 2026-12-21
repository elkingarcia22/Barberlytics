import * as React from "react";
import { SearchField } from "@/components/search";
import { defineEntry, definePlayground } from "../types";
import { searchFieldVisual } from "./visuals/searchFieldVisuals";

const SERVICES = ["Corte clásico", "Corte y barba", "Afeitado con toalla", "Diseño de barba", "Corte infantil"];

function FilterDemo({ size = "md" }: { size?: "sm" | "md" }) {
  const [query, setQuery] = React.useState("");
  const shown = SERVICES.filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SearchField size={size} value={query} onChange={setQuery} placeholder="Buscar servicio" />
      <ul className="flex flex-col gap-1 text-sm text-text-primary">
        {shown.map((item) => (
          <li key={item} className="rounded-md border border-border/60 px-3 py-2">
            {item}
          </li>
        ))}
        {shown.length === 0 && <li className="py-2 text-center text-text-muted">Ningún servicio con «{query}».</li>}
      </ul>
    </div>
  );
}

export const searchFieldEntry = defineEntry({
  id: "search-field",
  name: "SearchField",
  group: "navigation",
  description:
    "El buscador de un trozo de pantalla: la lista de un cajón, los servicios de una ficha, el cliente al crear una cita. Lleva lupa a la izquierda, lo escrito y, cuando hay algo, el botón que lo borra. Escape también lo borra antes de cerrar lo que lo contiene.",
  importPath: 'import { SearchField } from "@/components/search"',
  sourcePath: "src/components/search/SearchField.tsx",
  status: "beta",
  tags: ["search", "input"],
  playground: definePlayground({
    controls: {
      size: { type: "select", label: "Tamaño", options: ["md", "sm"], default: "md" },
    },
    layout: "start",
    render: ({ size }) => <FilterDemo size={size as "sm" | "md"} />,
    code: ({ size }) => `const [query, setQuery] = React.useState("");
<SearchField${size === "sm" ? ' size="sm"' : ""} value={query} onChange={setQuery} placeholder="Buscar servicio" />`,
  }),
  examples: [
    {
      id: "drawer",
      title: "En un cajón",
      description: "`size=\"sm\"` (32 px), la altura de las cabeceras de tabla y de lo que va dentro de un cajón.",
      layout: "start",
      code: `<SearchField size="sm" value={query} onChange={setQuery} placeholder="Buscar servicio" />`,
      render: () => <FilterDemo size="sm" />,
    },
  ],
  props: [
    { name: "value", type: "string", description: "Lo escrito. Controlado." },
    { name: "onChange", type: "(value: string) => void", description: "Recibe el texto, no el evento. Al borrar recibe `\"\"`." },
    { name: "placeholder", type: "string", description: "Qué se busca. También es el nombre accesible si no se pasa `aria-label`." },
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "`sm` (32 px) en cajones, cabeceras de tabla y listas dentro de una tarjeta; `md` (40 px) junto a otros campos." },
    { name: "clearLabel", type: "string", default: '"Borrar búsqueda"', description: "El nombre del botón que borra." },
    { name: "onClear", type: "() => void", description: "En un buscador que se despliega (el de la agenda): el botón está siempre y cierra en vez de solo borrar. Ponle `clearLabel=\"Cerrar\"`." },
    { name: "...props", type: "React.InputHTMLAttributes<HTMLInputElement>", description: "Atributos del campo (`autoFocus`, `data-testid`…). Acepta `ref`." },
  ],
  choose: {
    when: ["Se filtra una lista que ya se ve: los servicios de una ficha, los clientes de un cajón."],
    instead: [
      { need: "Se busca en todo el producto", use: "global-search" },
      { need: "La lista usa el bloque, que trae el suyo", use: "data-list-block" },
      { need: "Se elige un valor", use: "searchable-select" },
    ],
    pitfalls: ["Con `onClear` la cruz sale siempre, aunque no haya nada escrito, y borrar queda por tu cuenta.", "Escape borra primero: hace falta otro para cerrar el cajón que lo contiene."],
  },
  guidelines: {
    do: ["Úsalo para filtrar una lista que ya se ve; los resultados cambian mientras se escribe.", "Di en el placeholder qué se busca: «Buscar servicio», no «Buscar…»."],
    dont: [
      "No armes un buscador con `Input` y una lupa con `absolute`: es este.",
    ],
  },
  visual: searchFieldVisual,
  related: ["global-search", "input", "data-list-block"],
});
