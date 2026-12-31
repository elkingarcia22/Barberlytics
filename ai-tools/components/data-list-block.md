# DataListBlock

Una lista de datos con todo lo que se le pide a una. Trae buscador y configuración de columnas (orden, visibilidad y fijado). También vista de tabla o de lista, filas por página o carga al bajar, selección múltiple y estado vacío. Quien lo usa declara qué se lista —filas, columnas y celdas— y no cómo se opera. Las preferencias se recuerdan por `tableId` entre sesiones.

Familia: Bloques · Doc: `/docs#/components/data-list-block` · Fuente: `src/components/blocks/DataListBlock.tsx`

```ts
import { DataListBlock } from "@/components/blocks"
```

## Props

### Las filas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `tableId` | `string` |  | Identidad de la lista: con ella se recuerdan columnas, vista y modo de filas. Si cambia, quien la usaba pierde sus ajustes. |
| `rows` | `readonly T[]` |  | Las filas ya filtradas por lo que decida la pantalla. El buscador del bloque filtra encima. |
| `columns` | `TableColumnSpec[]` |  | Las columnas declaradas una sola vez: id, etiqueta y si es fija u oculta por defecto. |
| `cells` | `TableColumnCells<T>` |  | Encabezado y celda de cada columna, juntos, para que mover una no desalinee la otra. |
| `getRowId` | `(row: T) => string` |  | La clave estable de cada fila. Es lo que guarda la selección. |
| `getRowLabel` | `(row: T) => string` |  | Cómo se nombra una fila en la casilla que la selecciona. Sin ella se usa el id. |
| `noun` | `string` |  | El sustantivo en plural —«clientes»— para los textos de estado, resumen y etiquetas. |
| `gender` | `"f" \| "m"` | `"m"` | Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados». |

### Cómo se ven

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `ReactNode` |  | El título de la lista, en la cabecera del marco. |
| `description` | `string` |  | Línea secundaria bajo el título. |
| `showCount` | `boolean` | `true` | El total tras filtrar, en una insignia junto al título. |
| `renderListItem` | `(row, state) => ReactNode` |  | El dibujo de una fila en la vista lista. Sin ella el bloque se queda siempre en tabla. El `state` trae ya construidos `checkbox` y `menu` —uno u otro, según la preferencia—: colócalos, no los construyas. |
| `DataListRowState` | `{ selected; toggle; checkbox; detailToggle; menu }` |  | Lo que el bloque pasa a `renderListItem`. `checkbox` va en `leading`; `detailToggle` y `menu`, al final. El que no aplique llega como `null`. |
| `renderDetail` | `(row: T) => ReactNode` |  | El detalle que se abre debajo de la fila: lo que compone una cuenta, las visitas de un cliente. `null` en las filas que no tienen, y ahí no sale el botón. En la vista de lista, coloca `state.detailToggle`. |
| `cells[id].foot` | `ReactNode \| (rows: readonly T[]) => ReactNode` |  | El total de la columna, al pie. Como función recibe todas las filas que se listan; con `server` no se llama mientras falten por llegar, y ahí se pasa el total ya calculado. |
| `fit` | `boolean` | `false` | La tabla cabe en su marco y nunca pide scroll horizontal. Las columnas con ancho en `headClassName` lo guardan y la que no lo declara se queda con el resto. El texto que no cabe se corta con elipsis (el tooltip global lo enseña entero). Si el marco es más angosto que `fitMinWidth` y hay `renderListItem`, se lee como lista. |
| `fitMinWidth` | `number` | `720` | Con `fit`: el ancho del marco, en px, por debajo del cual la tabla pasa a lista. Súmale a los anchos fijos lo mínimo que necesita la columna flexible. |

### Buscar, filtrar y vistas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `searchBy` | `(row: T) => string` |  | Sobre qué texto busca el buscador. Sin ella no hay buscador. |
| `searchPlaceholder` | `string` | `"Buscar por nombre"` | Texto del buscador; también es su nombre accesible. |
| `filters` | `ReactNode` |  | Los filtros: el botón «Filtros» con su panel y, si hace falta, uno a la vista (un rango de fechas con `size="sm"`, una categoría con `h-8`). Van después del buscador y de las vistas. |
| `filterCount` | `number` |  | Cuántos filtros hay puestos, para la cifra de «Filtros» en pantalla chica. Solo si no usas `FilterPanel`, que ya los cuenta. |
| `views` | `DataListView[]` |  | Las vistas de la lista (`{ id, label, count?, icon? }`): pestañas en la cabecera, entre el buscador y los filtros, de 32 px como el resto. Con una sola, no se pintan. Nunca encima de la tabla. |
| `view` | `string` |  | La vista activa. |
| `onViewChange` | `(id: string) => void` |  | Al cambiar de vista; el bloque vuelve a la primera página. |
| `viewsVariant` | `"tabs" \| "select"` | `"tabs"` | Cómo se eligen las vistas: pestañas a la vista o un desplegable que dice la elegida y su cuenta. El desplegable, cuando hay muchas vistas o la cabecera no cabe en una línea (Satisfacción). |
| `viewsLabel` | `string` | `"Vista"` | Qué eligen las vistas, para lectores de pantalla. |

### Selección y acciones

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `selectable` | `boolean` | `false` | Añade la casilla por fila y la de «seleccionar la página». |
| `selected` | `ReadonlySet<string>` |  | Con ella la selección la manda quien llama; sin ella, el bloque. Pásala cuando la pantalla necesite leerla —por ejemplo para abrir el action rail. |
| `onSelectedChange` | `(next: ReadonlySet<string>) => void` |  | Se avisa en cada cambio de selección, mande quien mande. |
| `recordActions` | `RailActionSpec[]` |  | Lo que se puede hacer con los registros, con el mismo modelo declarativo que la barra flotante. Cada acción dice su `scope` (`single`, `bulk`) y se pintan las que apliquen. Dónde se pintan lo decide quien mira desde el panel. |
| `onActionsPlacementChange` | `(placement: "rail" \| "inline") => void` |  | Avisa de dónde quiere las acciones quien mira. La pantalla lo usa para decidir también las suyas: con `rail` monta la barra flotante y deja su cabecera sin botones; con `inline` los devuelve arriba y no monta la barra. |
| `actions` | `ReactNode` |  | Acciones propias de la lista (agrupar, exportar, información): después de los filtros y antes de «Columnas». `size="sm"`. |
| `hostsScreenActions` | `boolean` | `false` | En pantalla chica, las acciones que publica la pantalla salen aquí, en iconos junto al título, con buscar y los filtros. Es para la lista principal de la pantalla: solo una. |

### Servidor y estados

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `server` | `DataListServer` |  | La colección vive en el servidor: buscar, bajar y pasar de página se lo piden a él. Sale de `useServerList` (`@/lib/query`); `rows` es lo que ya llegó y `searchBy` no hace falta. |
| `pageSize` | `number` | `10` | Filas por página, y también el tamaño del salto al cargar bajando. |
| `loading` | `boolean` | `false` | Mientras llegan las filas: la cabecera se queda y el cuerpo muestra filas de skeleton. Pásale `query.isPending`. |
| `emptyState` | `ReactNode` |  | Reemplaza el texto de lista vacía. |
| `noMatch` | `{ title, description?, onClear?, clearLabel?, testId?, action?: (query) => ReactNode }` |  | Hay datos, pero el buscador o los filtros no dejan ninguno: qué decir y «Quitar filtros». `action` suma otra salida con lo buscado, como crear a quien no apareció. Gana a `emptyState`; pásalo solo si hay datos detrás. |

## Cuándo usarlo

- Cualquier lista de registros de una pantalla: clientes, servicios, gastos.

Es otra pieza si:

- Es una tabla corta y fija, o va en un panel → `table-shell`
- Son pocas filas sin columnas → `list-item`
- Se cambian de etapa arrastrando → `kanban`
- Se cruzan dos ejes → `heatmap-explorer`

Trampas:

- Sin `server`, busca y pagina en el navegador con las filas que recibe: con miles de registros, usa `useServerList`.
- El bloque no ordena: el orden lo pone la pantalla, o `setSort` de `useServerList`.
- Un total que se suma aquí con `server` sería parcial: mándalo calculado.
- Cambiar `tableId` borra las preferencias de quien ya usaba la lista.
- Sin `renderListItem` no hay vista de lista, y con `fit` tampoco se adapta a un ancho angosto.

## Guías

- Sí: La cabecera es igual en todas las listas: a la izquierda el título y, si hace falta, una descripción debajo (el total, un resumen); a la derecha, en la misma línea y en este orden, el buscador, las vistas (`views`), los filtros, las acciones y «Columnas». Todo de 32 px de alto.
- Sí: Las pestañas que cambian lo que lista la tabla van en `views`, nunca encima de la tabla. Por ejemplo, «Todos · Fijos · Variables» o «Por hacer · Resultados». Si cambian entre dos tablas distintas, las dos las llevan en su cabecera.
- Sí: Con filas marcadas la cabecera no se sustituye: conserva título y descripción, suma las acciones de lo marcado como iconos (el nombre, al pasar por encima; lo que no cabe tras «⋮») y «Ver seleccionados (N)», que ya dice cuántos hay, filtra la lista a lo marcado y se lee «Ver todos» puesto. Se apartan las vistas y las acciones propias de la lista.
- Sí: Con varios marcados solo salen las acciones que comparten todos (`sharedBy`): una que vale para unos y no para otros no se ofrece. Si no queda ninguna, la cabecera dice «Sin acciones en común».
- Sí: Toda tabla con acciones de registro lleva su columna «Acciones», fija a la derecha. Lleva el «⋮» si son varias y la acción misma si es una sola.
- Sí: Dale un `tableId` estable y único por pantalla: es la llave de las preferencias de quien la usa.
- Sí: Declara `recordActions` una sola vez y pásaselas también a la barra: son la misma lista, y así los dos sitios se comportan igual.
- Sí: Escucha `onActionsPlacementChange`: si la pantalla monta la barra sin hacerlo, las acciones se ven dos veces.
- Sí: Con `fit`, da ancho en `rem` a las columnas cortas: mide lo que pide su título con orden y filtro. Deja sin ancho la principal y pon `truncate` en sus textos. Así se reduce la más grande y nada empuja la tabla.
- Sí: En la barra flotante, que la selección *sustituya* las acciones de la pantalla en vez de sumarse. Las que solo valen para un registro se caen en cuanto haya más de uno marcado.
- Sí: Pon `foot` solo donde sumar tenga sentido: un importe semanal y uno anual no se suman tal cual.
- Sí: Usa `renderDetail` para lo que compone la fila y cabe en unas líneas; para editar o ver mucho, un cajón.
- Sí: Filtra fuera lo que sea una decisión de la pantalla —una alerta, un periodo— y deja que el bloque se ocupe de la búsqueda.
- Sí: Pasa `selected` y `onSelectedChange` cuando la pantalla tenga que reaccionar a la selección; si no, deja que el bloque la lleve.
- Sí: Da `renderListItem` siempre que la lista se vaya a leer en móvil: la vista de lista es la que aguanta el ancho estrecho.
- No: No repitas el buscador por fuera: si necesitas buscar sobre otro campo, cambia `searchBy`.
- No: No metas el contador a mano en el `title`; para eso está `showCount`.

Relacionados: table-shell, list-item, status-badge, heatmap-matrix

## Ejemplos

### Con todo puesto

El caso habitual. El botón de configuración cambia entre tabla y lista, ordena y oculta columnas, y alterna entre paginación y carga al bajar; todo se recuerda por `tableId`.

```tsx
<DataListBlock
  tableId="clientes"
  title="Clientes"
  noun="clientes"
  rows={clientes}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
  searchBy={(row) => row.name}
  renderListItem={renderListItem}
  selectable
/>
```

### Totales al pie y filas que se despliegan

`foot` en la columna pinta su total y `renderDetail` abre el detalle debajo de la fila. El total cuenta todas las filas que se listan, también las que aún no se han pintado, y cambia con la búsqueda. El ancho de cada columna se ajusta arrastrando su borde derecho (doble clic para restablecerlo).

```tsx
const cells = {
  // …
  visits: { head: "Visitas", cell: (row) => row.visits, foot: (rows) => totalVisits(rows) },
};

<DataListBlock
  tableId="clientes"
  title="Clientes"
  noun="clientes"
  rows={clientes}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
  searchBy={(row) => row.name}
  renderDetail={(row) => (row.status === "pending" ? null : <p>{row.barber} lo atiende: {row.visits} visitas.</p>)}
/>
```

### Con datos del servidor

Cuando la colección no cabe en el navegador: `useServerList` pide cada tramo con `page`, `pageSize`, `search` y `sort`, como dice el contrato de la API, y el bloque solo lee. Buscar espera a que se deje de escribir; si un tramo falla, lo que ya llegó se queda y se ofrece reintentar.

```tsx
const list = useServerList({
  queryKey: ["clientes", { sucursal }],
  fetchPage: (request, signal) => fetchClientes({ sucursal, ...request }, signal),
  pageSize: 20,
});

<DataListBlock
  tableId="clientes"
  title="Clientes"
  noun="clientes"
  rows={list.rows}
  server={list.server}
  loading={list.isPending}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
  pageSize={20}
/>
```

### Solo lectura

Sin `selectable`, sin `searchBy` y sin `renderListItem`: queda la tabla configurable y su paginación. Es lo mínimo que hay que declarar.

```tsx
<DataListBlock
  tableId="clientes-lectura"
  title="Clientes del mes"
  noun="clientes"
  rows={clientes}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
/>
```

### Sin filas

El bloque distingue «no hay nada» de «nada coincide con la búsqueda». Con `emptyState` se cambia el texto de ambos casos.

```tsx
<DataListBlock
  tableId="clientes-vacio"
  title="Clientes"
  noun="clientes"
  rows={[]}
  columns={columns}
  cells={cells}
  getRowId={(row) => row.id}
/>
```

## Con datos reales

### Archivar una fila, con «Deshacer»

Pulsa «Archivar» en un cupón. Con «Que falle», la fila vuelve sola.

- Se guarda qué filas están archivadas, no una copia de la lista: dos a la vez no se pisan al deshacer.
- Se puede deshacer, así que no pregunta antes: actúa y lo ofrece en el aviso.
- En una pantalla real, «Deshacer» llama también al servidor e invalida la consulta.

```tsx
const [archivedIds, setArchivedIds] = React.useState<readonly string[]>([]);
const restore = (id: string) => setArchivedIds((ids) => ids.filter((other) => other !== id));

const archive = useMutation({
  mutationFn: archiveCoupon,
  onMutate: ({ id }) => setArchivedIds((ids) => [...ids, id]),
  onSuccess: ({ id, code }) => {
    toast.success("Cupón archivado", {
      description: code,
      action: { label: "Deshacer", onClick: () => restore(id) }, // y restoreCoupon.mutate(id)
    });
  },
  onError: (error, { id }) => {
    restore(id);
    toastError(error);
  },
});

<DataListBlock
  tableId="coupons"
  title="Cupones"
  noun="cupones"
  rows={coupons.filter(({ id }) => !archivedIds.includes(id))}
  columns={columns}
  cells={{
    code: { head: "Cupón", cell: (row) => row.code },
    uses: { head: "Usos", cell: (row) => row.uses },
    actions: {
      head: "Acciones",
      cell: (row) => (
        <RowActionsMenu rowLabel={row.code} actions={[{ id: "archive", label: "Archivar", onSelect: () => archive.mutate(row) }]} />
      ),
    },
  }}
  getRowId={(row) => row.id}
  getRowLabel={(row) => row.code}
/>
```
