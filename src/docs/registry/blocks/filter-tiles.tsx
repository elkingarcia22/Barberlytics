import { FilterTiles } from "@/components/blocks";
import { defineEntry, definePlayground } from "../types";
import { CATEGORIES, CatalogScene, filterTilesVisual } from "./visuals/filterTilesVisuals";

export const filterTilesEntry = defineEntry({
  id: "filter-tiles",
  name: "FilterTiles",
  group: "blocks",
  description: "Las fichas que reparten una lista y la filtran de un toque: por categoría, por estado o por rol, cada una con cuántos hay.",
  importPath: 'import { FilterTiles } from "@/components/blocks"',
  sourcePath: "src/components/blocks/FilterTiles.tsx",
  status: "beta",
  tags: ["bloque", "filtro", "categorías", "lista"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      count: { type: "number", label: "Cuántas", default: 5, min: 2, max: 6, step: 1 },
      hint: { type: "boolean", label: "Con contexto", default: true },
      loading: { type: "boolean", label: "Cargando", default: false },
    },
    render: ({ count, hint, loading }) => <FilterTiles title="Categorías" label="Filtrar el catálogo por categoría" hint={hint ? "Todo lo que se vende en la sucursal" : undefined} items={CATEGORIES.slice(0, count)} value="todas" onChange={() => undefined} loading={loading} />,
    code: ({ count, hint, loading }) => `<FilterTiles
  title="Categorías"
  label="Filtrar el catálogo por categoría"${hint ? '\n  hint="Todo lo que se vende en la sede"' : ""}${loading ? "\n  loading" : ""}
  items={[
${CATEGORIES.slice(0, count).map((item) => `    { value: "${item.value}", label: "${item.label}", count: ${item.count} },`).join("\n")}
  ]}
  value={categoria}
  onChange={setCategoria}
/>`,
  }),
  examples: [
    {
      id: "list",
      title: "Encima de su lista",
      description: "Toca una categoría: la lista y la línea de contexto cambian con ella.",
      layout: "stretch",
      code: `const [categoria, setCategoria] = useUrlState("categoria", "todas");

<FilterTiles
  title="Categorías"
  label="Filtrar el catálogo por categoría"
  hint={descripcionDe(categoria)}
  items={fichas}
  value={categoria}
  onChange={setCategoria}
/>
<DataListBlock rows={deLaCategoria} … />`,
      render: () => <CatalogScene />,
    },
    {
      id: "loading",
      title: "Con los nombres ya sabidos",
      description: "Los estados no vienen del servidor: se leen mientras llegan los recuentos.",
      layout: "stretch",
      code: `<FilterTiles
  loading
  title="Estado"
  label="Filtrar las cuentas por estado"
  items={[{ value: "todas", label: "Todas" }, { value: "pagada", label: "Pagada" }, { value: "pendiente", label: "Por cobrar" }]}
  value="todas"
  onChange={setEstado}
/>`,
      render: () => <FilterTiles loading title="Estado" label="Filtrar las cuentas por estado" items={[{ value: "todas", label: "Todas" }, { value: "pagada", label: "Pagada" }, { value: "pendiente", label: "Por cobrar" }]} value="todas" onChange={() => undefined} />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "Por qué se reparte la lista: «Categorías», «Estado»." },
    { name: "label", type: "string", description: "Qué hace el grupo, para el lector de pantalla: «Filtrar el catálogo por categoría»." },
    { name: "hint", type: "string", description: "Qué se está viendo con la ficha elegida, en una línea junto al título." },
    { name: "actions", type: "ReactNode", description: "A la derecha del título: un botón que vale para lo filtrado, como «Descargar»." },
    { name: "items", type: "FilterTile[]", description: "En orden: `{ value, label, count?, icon? }`. La primera es la que quita el filtro. Vacía mientras carga, si aún no se saben." },
    { name: "value", type: "string", description: "La ficha elegida. Siempre hay una." },
    { name: "onChange", type: "(value: string) => void", description: "Al tocar otra. Guarda el filtro en la URL." },
    { name: "loading", type: "boolean", default: "false", description: "Los nombres que ya se saben, con el recuento en silueta. Sin nombres, seis siluetas." },
    { name: "className", type: "string", description: "Clases de la sección, como `mb-section`." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`). El del contexto es el mismo con `-hint`." },
  ],
  choose: {
    when: ["Una lista se reparte en pocos grupos y cuántos hay en cada uno ya dice algo.", "Es el primer filtro que todos usan."],
    instead: [
      { need: "Varios filtros a la vez", use: "filter-panel" },
      { need: "Dos o tres opciones cortas, sin recuento", use: "segmented-control" },
      { need: "Cambiar de pantalla, no de filas", use: "module-shell" },
      { need: "Elegir una opción en un formulario", use: "option-tile" },
    ],
    pitfalls: ["No filtra: dice qué se tocó. Las filas las filtra quien lo usa.", "Los recuentos son del total, no de lo ya filtrado: si cambian al tocar, nadie sabe cuántos hay."],
  },
  guidelines: {
    do: ["Deja siempre la ficha que enseña todo, y de primera.", "Esconde los grupos vacíos, salvo el que está elegido."],
    dont: ["No pases de ocho: con más, es un selector en la cabecera de la tabla."],
  },
  visual: filterTilesVisual,
  related: ["option-tile", "data-list-block", "filter-panel", "segmented-control"],
});
