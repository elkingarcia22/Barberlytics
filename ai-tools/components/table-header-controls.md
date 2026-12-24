# TableHeaderControls

Los controles que viven en los encabezados de toda tabla seleccionable. Son el menú de selección masiva, el encabezado que ordena y filtra por valores, y el que solo ordena. Una sola copia para que la lista de citas y la de clientes se comporten igual.

Familia: Datos · Doc: `/docs#/components/table-header-controls` · Fuente: `src/components/data-display/TableHeaderControls.tsx`

```ts
import { SelectionHeaderMenu, FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls"
```

## Props

### `SelectionHeaderMenu`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `state` | `boolean \| "indeterminate"` |  | Cuántas filas están marcadas: ninguna, algunas o todas. |
| `paged` | `boolean` |  | Si la tabla se lee por páginas. Solo entonces hay menú; en scroll infinito es una casilla. |
| `pageCount / matchCount` | `number` |  | Filas en la página actual y filas que coinciden con búsqueda y filtros. |
| `show*` | `boolean` |  | Qué opciones del menú se ofrecen (seleccionar/deseleccionar página o todos). |
| `on*` | `() => void` |  | Las cuatro acciones del menú. |
| `align` | `"center" \| "start"` | `"center"` | Dónde cae la marca; debe coincidir con la casilla de las filas. |
| `formatCount` | `(n: number) => string` |  | Cómo se escriben los conteos del menú. |

### `TableHeaderControls`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `HeaderSelectAllCheckbox` | `component` |  | La casilla sola, para tablas sin páginas; `SelectionHeaderMenu` la usa cuando `paged` es falso. |
| `sortActive / onSort` | `boolean / () => void` |  | Si esta columna manda el orden y qué hacer al pulsar. |
| `align` | `"left" \| "right"` | `"left"` | Alineación del encabezado; a la derecha en columnas numéricas. |
| `sortDirection` | `"asc" \| "desc"` |  | Hacia dónde ordena la columna activa: la flecha apunta arriba o abajo en vez de la doble. |
| `labelStyle` | `"caps" \| "inherit"` | `"caps"` | `caps` en versalitas; `inherit` toma el estilo de los demás encabezados de la tabla (`DataListBlock`). |

### `FilterSortHeader`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options / selected` | `readonly string[] / ReadonlySet<string>` |  | Los valores filtrables y los marcados. |
| `defaultAllSelected` | `boolean` | `false` | Cierto cuando un conjunto vacío significa «nada excluido» en vez de «nada elegido». |
| `filterLabel` | `string` |  | Nombre del embudo para el lector de pantalla si difiere del título. |
| `single` | `boolean` | `false` | Un solo valor a la vez: visto en vez de casillas y el menú se cierra al elegir. |
| `optionLabel` | `(value: string) => ReactNode` |  | Cómo se nombra cada valor cuando `options` son claves; admite el recuento al lado. |
| `sortActive / onSort` | `boolean / () => void` |  | Opcionales: sin `onSort` la columna solo filtra y el título queda con el estilo de los demás encabezados. |

### `SortOnlyHeader`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `ReactNode` |  | Título de la columna; admite nodos para alternar nombre largo y abreviatura. |

## Cuándo usarlo

- Armas una tabla seleccionable a mano y necesitas sus encabezados: seleccionar, ordenar, filtrar.

Es otra pieza si:

- Es una lista normal de registros: ya los trae → `data-list-block`
- El filtro no corresponde a una columna → `filter-panel`

Trampas:

- El menú de selección ya es un botón: una casilla real dentro sería un botón dentro de otro.

## Guías

- Sí: Filtra dentro de la columna lo que es un valor de esa columna (condición, sucursal); deja en la barra de filtros lo que no tiene columna (origen, restricción).
- Sí: Alinea `align` del menú con la casilla de las filas; si no, la columna se lee como dos.
- Sí: Usa `SortOnlyHeader` en cifras, porcentajes y fechas.
- Sí: Recalcula los `show*` desde el estado real: el menú solo ofrece lo que tiene sentido.
- No: No ofrezcas «esta página» en scroll infinito; pasa `paged={false}`.

Relacionados: table, table-config, checkbox, dropdown-menu

## Ejemplos

### Selección masiva

Con `paged` el encabezado es un menú (esta página / todos); en scroll infinito vuelve a ser una casilla que marca todo lo que hay.

```tsx
<SelectionHeaderMenu
  state={headerState}            // false | true | "indeterminate"
  paged={paged}
  pageCount={pageIds.length}
  matchCount={allIds.length}
  showSelectPage={pageSelectedCount < pageIds.length}
  showSelectAll={selected.size < allIds.length}
  showDeselectPage={pageSelectedCount > 0}
  showDeselectAll={selected.size > 0}
  onSelectPage={() => select(pageIds)}
  onSelectAll={() => select(allIds)}
  onDeselectPage={() => deselect(pageIds)}
  onDeselectAll={() => setSelected(new Set())}
  formatCount={(n) => n.toLocaleString("es-CO")}
/>
```

### Ordenar y filtrar

`FilterSortHeader` para columnas con un conjunto de valores; `SortOnlyHeader` para cifras y fechas, donde filtrar por valor exacto no tiene sentido.

```tsx
<FilterSortHeader
  label="Barbero"
  options={BARBERS}
  selected={barbers}
  onToggleFilter={toggleBarber}
  onClearFilter={() => setBarbers(new Set())}
  sortActive={sort?.key === "barber"}
  onSort={() => sortBy("barber")}
/>
<SortOnlyHeader label="Visitas" align="right" sortActive={sort?.key === "visits"} onSort={() => sortBy("visits")} />
```

### Solo filtrar, un valor a la vez

Sin `onSort` el encabezado queda como texto normal y solo lleva el embudo. Con `single` el menú marca un valor con un visto y se cierra al elegir; `optionLabel` nombra las claves y puede llevar el recuento. Es el filtro de columna de «Clientes 2».

```tsx
<FilterSortHeader
  single
  label="Condición"
  options={["onRhythm", "late", "lost"]}
  selected={new Set(condition ? [condition] : [])}
  optionLabel={(value) => LABELS[value]}
  onToggleFilter={(value) => setCondition(condition === value ? null : value)}
  onClearFilter={() => setCondition(null)}
/>
```
