import * as React from "react";
import { Download } from "@/icons/glyphs/Download";
import { Plus } from "@/icons/glyphs/Plus";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { MultiSelect } from "@/components/forms";
import { SearchableSelect } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { filterBarVisual } from "./visuals/inputVisuals";

const BARBERS = [
  { value: "mateo", label: "Mateo" },
  { value: "daniela", label: "Daniela" },
  { value: "camilo", label: "Camilo" },
];

const BRANCHES = [
  { value: "centro", label: "Centro" },
  { value: "norte", label: "Norte" },
  { value: "chapinero", label: "Chapinero" },
];

const BARBER_LABEL = Object.fromEntries(BARBERS.map((barber) => [barber.value, barber.label]));
const BRANCH_LABEL = Object.fromEntries(BRANCHES.map((branch) => [branch.value, branch.label]));

/**
 * La barra con su estado: búsqueda, dos selects y los chips que salen de
 * ellos. `FilterBar` no guarda nada; todo vive aquí y se le pasa ya resuelto.
 */
function FilterBarDemo({
  withSearch = true,
  withActions = false,
  searchPlaceholder = "Nombre o celular",
  variant = "card",
}: {
  withSearch?: boolean;
  withActions?: boolean;
  searchPlaceholder?: string;
  variant?: "card" | "inset";
}) {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState<string | undefined>("daniela");
  const [branches, setBranches] = React.useState<string[]>(["norte"]);

  const activeFilters: ActiveFilter[] = [
    ...(barber ? [{ id: "barber", label: "Barbero", value: BARBER_LABEL[barber], onRemove: () => setBarber(undefined) }] : []),
    ...branches.map((branch) => ({
      id: `branch-${branch}`,
      label: "Sucursal",
      value: BRANCH_LABEL[branch],
      onRemove: () => setBranches((items) => items.filter((item) => item !== branch)),
    })),
  ];

  const clear = () => {
    setBarber(undefined);
    setBranches([]);
  };

  return (
    <FilterBar
      variant={variant}
      searchValue={withSearch ? search : undefined}
      onSearchChange={withSearch ? setSearch : undefined}
      searchPlaceholder={searchPlaceholder}
      filters={
        <>
          <SearchableSelect options={BARBERS} value={barber} onValueChange={setBarber} placeholder="Barbero" className="w-44" />
          <MultiSelect options={BRANCHES} value={branches} onValueChange={setBranches} placeholder="Sucursal" className="w-52" />
        </>
      }
      actions={
        withActions ? (
          <>
            <Button variant="outline" size="sm">
              <Download /> Exportar
            </Button>
            <Button size="sm">
              <Plus /> Crear cliente
            </Button>
          </>
        ) : undefined
      }
      activeFilters={activeFilters}
      onClearFilters={clear}
    />
  );
}

/** El alcance de un tablero: sin búsqueda, con el resumen de lo que queda dentro. */
function ScopeDemo() {
  const [branch, setBranch] = React.useState<string | undefined>("centro");
  return (
    <FilterBar
      title="Filtros"
      filters={<SearchableSelect options={BRANCHES} value={branch} onValueChange={setBranch} placeholder="Todas las sucursales" className="w-full sm:w-52" />}
      summary={branch ? "28 respuestas de 140 visitas" : undefined}
      onClearFilters={() => setBranch(undefined)}
      clearLabel="Limpiar"
    />
  );
}

/** Solo búsqueda, sin chips: el caso de una lista corta. */
function SearchOnlyDemo() {
  const [search, setSearch] = React.useState("");
  return <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Buscar servicio" />;
}

export const filterBarEntry = defineEntry({
  id: "filter-bar",
  name: "FilterBar",
  group: "forms",
  description:
    "La cabecera de filtros de un listado: una tarjeta con búsqueda, un hueco para los selects y otro para las acciones, y debajo la fila de chips con los filtros activos y «Limpiar filtros». Úsala encima de tablas y grids cuando la persona combina búsqueda y varios criterios; el componente no guarda estado, tú le pasas los filtros ya resueltos.",
  importPath: 'import { FilterBar, type ActiveFilter } from "@/components/filters"',
  sourcePath: "src/components/filters/FilterBar.tsx",
  status: "stable",
  tags: ["controlled", "slots", "chips"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      withSearch: { type: "boolean", label: "Con búsqueda", default: true },
      searchPlaceholder: { type: "text", label: "Placeholder", default: "Nombre o celular" },
      withActions: { type: "boolean", label: "Con acciones", default: false },
    },
    render: ({ withSearch, searchPlaceholder, withActions }) => (
      <FilterBarDemo key={`${withSearch}-${withActions}`} withSearch={withSearch} searchPlaceholder={searchPlaceholder} withActions={withActions} />
    ),
    code: ({ withSearch, searchPlaceholder, withActions }) => {
      const lines = [
        "<FilterBar",
        withSearch ? `  searchValue={search}\n  onSearchChange={setSearch}\n  searchPlaceholder="${searchPlaceholder}"` : "",
        "  filters={<><SearchableSelect … /><MultiSelect … /></>}",
        withActions ? '  actions={<><Button variant="outline" size="sm">Exportar</Button><Button size="sm">Crear cliente</Button></>}' : "",
        "  activeFilters={activeFilters}",
        "  onClearFilters={clear}",
        "/>",
      ].filter(Boolean);
      return lines.join("\n");
    },
  }),
  examples: [
    {
      id: "complete",
      title: "Búsqueda, selects y chips",
      description:
        "Cada filtro activo se convierte en un `ActiveFilter` con su `onRemove`; «Limpiar filtros» solo aparece cuando hay chips y `onClearFilters`.",
      layout: "stretch",
      code: `const [search, setSearch] = React.useState("");
const [barber, setBarber] = React.useState<string>();
const [branches, setBranches] = React.useState<string[]>([]);

const activeFilters: ActiveFilter[] = [
  ...(barber ? [{ id: "barber", label: "Barbero", value: BARBER_LABEL[barber], onRemove: () => setBarber(undefined) }] : []),
  ...branches.map((branch) => ({
    id: \`branch-\${branch}\`,
    label: "Sucursal",
    value: BRANCH_LABEL[branch],
    onRemove: () => setBranches((items) => items.filter((item) => item !== branch)),
  })),
];

<FilterBar
  searchValue={search}
  onSearchChange={setSearch}
  searchPlaceholder="Nombre o celular"
  filters={
    <>
      <SearchableSelect options={BARBERS} value={barber} onValueChange={setBarber} placeholder="Barbero" className="w-44" />
      <MultiSelect options={BRANCHES} value={branches} onValueChange={setBranches} placeholder="Sucursal" className="w-52" />
    </>
  }
  activeFilters={activeFilters}
  onClearFilters={() => { setBarber(undefined); setBranches([]); }}
/>`,
      render: () => <FilterBarDemo />,
    },
    {
      id: "actions",
      title: "Con acciones a la derecha",
      description: "El slot `actions` queda alineado al final de la tarjeta; en móvil baja debajo de los filtros.",
      layout: "stretch",
      code: `<FilterBar
  searchValue={search}
  onSearchChange={setSearch}
  filters={<SearchableSelect … />}
  actions={
    <>
      <Button variant="outline" size="sm"><Download /> Exportar</Button>
      <Button size="sm"><Plus /> Crear cliente</Button>
    </>
  }
  activeFilters={activeFilters}
  onClearFilters={clear}
/>`,
      render: () => <FilterBarDemo withActions />,
    },
    {
      id: "inset",
      title: "Dentro de una tarjeta",
      description: "Con `variant=\"inset\"` la barra pierde su tarjeta y vive en la cabecera del panel que filtra: búsqueda y controles en una sola línea (en el celular se apilan) y los chips activos debajo.",
      layout: "stretch",
      code: `<section className="rounded-2xl border border-border/60 bg-surface p-card shadow-card">
  <h3>Clientes</h3>
  <FilterBar variant="inset" searchValue={search} onSearchChange={setSearch} filters={…} activeFilters={activeFilters} onClearFilters={clear} />
  {/* la lista */}
</section>`,
      render: () => (
        <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card">
          <h3>Clientes</h3>
          <FilterBarDemo variant="inset" />
        </section>
      ),
    },
    {
      id: "scope",
      title: "El alcance de un tablero",
      description: "Con `title` los controles van a la derecha y `summary` dice de cuánto salen las cifras. Lo que se elige aquí cambia toda la página.",
      layout: "stretch",
      code: `<FilterBar title="Filtros" filters={<><SearchableSelect … /></>} summary="28 respuestas de 140 visitas" onClearFilters={clear} clearLabel="Limpiar" />`,
      render: () => <ScopeDemo />,
    },
    {
      id: "search-only",
      title: "Solo búsqueda",
      description: "Sin `activeFilters` ni `onClearFilters` la fila de chips no se renderiza; queda la tarjeta con el campo.",
      layout: "stretch",
      code: `<FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Buscar servicio" />`,
      render: () => <SearchOnlyDemo />,
    },
  ],
  props: [
    { name: "searchValue", type: "string", description: "Valor controlado del campo de búsqueda." },
    { name: "onSearchChange", type: "(value: string) => void", description: "Al escribir. Sin él, el campo de búsqueda no se muestra." },
    { name: "searchPlaceholder", type: "string", default: '"Buscar..."', description: "Placeholder del campo de búsqueda." },
    { name: "filters", type: "React.ReactNode", description: "Selects y controles de filtro; se colocan en fila con `flex-wrap` junto a la búsqueda." },
    { name: "actions", type: "React.ReactNode", description: "Botones alineados al final de la tarjeta (exportar, crear…)." },
    { name: "activeFilters", type: "ActiveFilter[]", default: "[]", description: "Chips de filtros activos: `{ id, label, value?, onRemove? }`. Cada uno pinta «label: value» con su botón de quitar." },
    { name: "onClearFilters", type: "() => void", description: "Muestra «Limpiar filtros» al final de los chips cuando hay alguno activo." },
    { name: "variant", type: '"card" | "inset" | "plain"', default: '"card"', description: "`card` es la tarjeta propia, encima de una tabla. `inset` quita la tarjeta para ponerla dentro de un panel que ya lo es, como los filtros de una lista en su cabecera. Ahí la búsqueda va a lo ancho y los controles debajo. `plain` son solo los controles, sobre el fondo de la página." },
    { name: "title", type: "string", description: "El nombre de la barra, a la izquierda; los controles pasan a la derecha. Para el alcance de un tablero." },
    { name: "summary", type: "React.ReactNode", description: "De cuánto salen las cifras con lo elegido; va debajo, junto a «Limpiar»." },
    { name: "clearLabel", type: "string", default: '"Limpiar filtros"', description: "El texto del botón que quita todo." },
    { name: "className", type: "string", description: "Clases extra del contenedor exterior." },
    { name: "removeLabel", type: "(filter: ActiveFilter) => string", description: "Nombre accesible del botón que quita un chip. Por defecto, «Quitar filtro» y su nombre." },
    { name: "aria-label", type: "string", description: "Nombre accesible de la barra; con él se anuncia como un grupo." },
    { name: "data-testid", type: "string", description: "Identificador para pruebas (`data-testid`) del contenedor." },
    { name: "clearTestId", type: "string", description: "Identificador para pruebas (`data-testid`) del botón que los quita todos." },
  ],
  choose: {
    when: ["Una lista que combina búsqueda con uno o dos selectores y muestra lo aplicado como chips."],
    instead: [
      { need: "Hay tres criterios o más", use: "filter-panel" },
      { need: "Solo hace falta buscar", use: "search-field" },
      { need: "La lista ya usa el bloque, que trae buscador y sitio para filtros", use: "data-list-block" },
    ],
    pitfalls: ["No guarda estado ni filtra: solo acomoda. Los chips salen de lo que le pases en `activeFilters`."],
  },
  guidelines: {
    do: [
      "Deriva `activeFilters` del mismo estado que alimenta los selects, así los chips y los controles nunca se contradicen.",
      "Da a cada chip un `onRemove` que quite solo ese criterio; `onClearFilters` es para vaciarlos todos.",
      "Aplica la búsqueda con un debounce si la lista consulta al servidor.",
      "Dentro de una tarjeta que ya contiene la lista, usa `variant=\"inset\"`: los filtros viven sobre lo que filtran sin una caja dentro de otra.",
    ],
    dont: [
      "No uses los chips como navegación ni como estado de selección de filas.",
    ],
  },
  visual: filterBarVisual,
  related: ["searchable-select", "multi-select", "field", "badge", "input"],
});
