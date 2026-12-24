# FilterBar

La cabecera de filtros de un listado: una tarjeta con búsqueda, un hueco para los selects y otro para las acciones, y debajo la fila de chips con los filtros activos y «Limpiar filtros». Úsala encima de tablas y grids cuando la persona combina búsqueda y varios criterios; el componente no guarda estado, tú le pasas los filtros ya resueltos.

Familia: Formularios · Doc: `/docs#/components/filter-bar` · Fuente: `src/components/filters/FilterBar.tsx`

```ts
import { FilterBar, type ActiveFilter } from "@/components/filters"
```

## Props

### Buscar

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `searchValue` | `string` |  | Valor controlado del campo de búsqueda. |
| `onSearchChange` | `(value: string) => void` |  | Al escribir. Sin él, el campo de búsqueda no se muestra. |
| `searchPlaceholder` | `string` | `"Buscar..."` | Placeholder del campo de búsqueda. |

### Filtros

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `filters` | `React.ReactNode` |  | Selects y controles de filtro; se colocan en fila con `flex-wrap` junto a la búsqueda. |
| `activeFilters` | `ActiveFilter[]` | `[]` | Chips de filtros activos: `{ id, label, value?, onRemove? }`. Cada uno pinta «label: value» con su botón de quitar. |
| `onClearFilters` | `() => void` |  | Muestra «Limpiar filtros» al final de los chips cuando hay alguno activo. |
| `clearLabel` | `string` | `"Limpiar filtros"` | El texto del botón que quita todo. |
| `removeLabel` | `(filter: ActiveFilter) => string` |  | Nombre accesible del botón que quita un chip. Por defecto, «Quitar filtro» y su nombre. |

### Encabezado

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | El nombre de la barra, a la izquierda; los controles pasan a la derecha. Para el alcance de un tablero. |
| `summary` | `React.ReactNode` |  | De cuánto salen las cifras con lo elegido; va debajo, junto a «Limpiar». |
| `actions` | `React.ReactNode` |  | Botones alineados al final de la tarjeta (exportar, crear…). |
| `variant` | `"card" \| "inset" \| "plain"` | `"card"` | `card` es la tarjeta propia, encima de una tabla. `inset` quita la tarjeta para ponerla dentro de un panel que ya lo es, como los filtros de una lista en su cabecera. Ahí la búsqueda va a lo ancho y los controles debajo. `plain` son solo los controles, sobre el fondo de la página. |

### Accesibilidad y pruebas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `aria-label` | `string` |  | Nombre accesible de la barra; con él se anuncia como un grupo. |
| `className` | `string` |  | Clases extra del contenedor exterior. |
| `data-testid` | `string` |  | Identificador para pruebas (`data-testid`) del contenedor. |
| `clearTestId` | `string` |  | Identificador para pruebas (`data-testid`) del botón que los quita todos. |

## Cuándo usarlo

- Una lista que combina búsqueda con uno o dos selectores y muestra lo aplicado como chips.

Es otra pieza si:

- Hay tres criterios o más → `filter-panel`
- Solo hace falta buscar → `search-field`
- La lista ya usa el bloque, que trae buscador y sitio para filtros → `data-list-block`

Trampas:

- No guarda estado ni filtra: solo acomoda. Los chips salen de lo que le pases en `activeFilters`.

## Guías

- Sí: Deriva `activeFilters` del mismo estado que alimenta los selects, así los chips y los controles nunca se contradicen.
- Sí: Da a cada chip un `onRemove` que quite solo ese criterio; `onClearFilters` es para vaciarlos todos.
- Sí: Aplica la búsqueda con un debounce si la lista consulta al servidor.
- Sí: Dentro de una tarjeta que ya contiene la lista, usa `variant="inset"`: los filtros viven sobre lo que filtran sin una caja dentro de otra.
- No: No uses los chips como navegación ni como estado de selección de filas.

Relacionados: searchable-select, multi-select, field, badge, input

## Ejemplos

### Búsqueda, selects y chips

Cada filtro activo se convierte en un `ActiveFilter` con su `onRemove`; «Limpiar filtros» solo aparece cuando hay chips y `onClearFilters`.

```tsx
const [search, setSearch] = React.useState("");
const [barber, setBarber] = React.useState<string>();
const [branches, setBranches] = React.useState<string[]>([]);

const activeFilters: ActiveFilter[] = [
  ...(barber ? [{ id: "barber", label: "Barbero", value: BARBER_LABEL[barber], onRemove: () => setBarber(undefined) }] : []),
  ...branches.map((branch) => ({
    id: `branch-${branch}`,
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
/>
```

### Con acciones a la derecha

El slot `actions` queda alineado al final de la tarjeta; en móvil baja debajo de los filtros.

```tsx
<FilterBar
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
/>
```

### Dentro de una tarjeta

Con `variant="inset"` la barra pierde su tarjeta y vive en la cabecera del panel que filtra: búsqueda y controles en una sola línea (en el celular se apilan) y los chips activos debajo.

```tsx
<section className="rounded-2xl border border-border/60 bg-surface p-card shadow-card">
  <h3>Clientes</h3>
  <FilterBar variant="inset" searchValue={search} onSearchChange={setSearch} filters={…} activeFilters={activeFilters} onClearFilters={clear} />
  {/* la lista */}
</section>
```

### El alcance de un tablero

Con `title` los controles van a la derecha y `summary` dice de cuánto salen las cifras. Lo que se elige aquí cambia toda la página.

```tsx
<FilterBar title="Filtros" filters={<><SearchableSelect … /></>} summary="28 respuestas de 140 visitas" onClearFilters={clear} clearLabel="Limpiar" />
```

### Solo búsqueda

Sin `activeFilters` ni `onClearFilters` la fila de chips no se renderiza; queda la tarjeta con el campo.

```tsx
<FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Buscar servicio" />
```
