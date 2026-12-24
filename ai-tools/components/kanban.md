# Kanban

Tablero de columnas con tarjetas que cambian de etapa arrastrando. Sirve para las citas del día por etapa (Por confirmar → Confirmada → En la silla → Cobrada) o cualquier flujo por estados. Es controlado —`onItemMove` decide el nuevo orden— y comparte el motor de arrastre con `Sortable`, incluido el movimiento por teclado entre columnas.

Familia: Datos · Doc: `/docs#/components/kanban` · Fuente: `src/components/data-display/Kanban.tsx`

```ts
import { Kanban } from "@/components/data-display/Kanban"
```

## Props

### `Kanban`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `columns` | `KanbanColumn[]` |  | Las columnas, en el orden en que se dibujan. |
| `items` | `KanbanItem[]` |  | Todas las tarjetas del tablero; `columnId` decide en cuál aparece cada una. |
| `onItemMove` | `(itemId: string, toColumnId: string, toIndex: number) => void` |  | `toIndex` ya es la posición dentro de la columna destino, sin contar la tarjeta movida. |
| `renderItem` | `(item: KanbanItem) => React.ReactNode` |  | Sustituye el cuerpo de la tarjeta; el envoltorio arrastrable se mantiene. |
| `columnWidth` | `number` | `288` | Ancho de cada columna en píxeles. |
| `emptyColumnLabel` | `string` | `"Sin tarjetas"` | Texto cuando una columna no tiene tarjetas. |

### `KanbanColumn`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `id` | `string` |  | Identificador estable de la columna. |
| `title` | `string` |  | Título visible en la cabecera. |
| `description` | `string` |  | Línea de contexto bajo el título. |
| `tone` | `"default" \| "primary" \| "positive" \| "warning" \| "negative"` | `"default"` | Color del punto junto al título y del contador. |
| `limit` | `number` |  | Umbral de WIP; al superarlo aparece el aviso y el contador pasa a «x/y». |

### `KanbanItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `id` | `string` |  | Identificador estable de la tarjeta. |
| `columnId` | `string` |  | Columna a la que pertenece la tarjeta. |
| `title` | `string` |  | Título de la tarjeta. |
| `description` | `string` |  | Línea de contexto bajo el título. |
| `meta` | `React.ReactNode` |  | Texto corto al pie: una fecha, un responsable. |
| `avatar` | `React.ReactNode` |  | Avatar mostrado junto al título en la tarjeta por defecto. |
| `badges` | `React.ReactNode` |  | Fila de badges bajo la descripción, en la tarjeta por defecto. |

## Cuándo usarlo

- Los registros avanzan por etapas y se cambian arrastrando.

Es otra pieza si:

- Solo cambia el orden, en una lista → `sortable`
- Importa comparar datos en columnas → `data-list-block`

Trampas:

- Es controlado: si no actualizas el estado en `onItemMove`, la tarjeta vuelve a su sitio.

## Guías

- Sí: Confirma el movimiento en tu backend antes de repintar; el tablero es controlado y el estado que devuelves es el que se ve.
- Sí: Pon `limit` solo en las columnas donde el exceso importa de verdad (las sillas), no en todas.
- Sí: Prueba el flujo completo con teclado: Espacio levanta, ↑/↓ mueve dentro de la columna, ←/→ cambia de columna.
- No: No quites el contador de tarjetas por columna: es lo primero que se lee al mirar el día.
- No: No conviertas `renderItem` en un formulario; dispara una acción que abra el detalle en otro lado.

Relacionados: sortable, status-badge, card

## Ejemplos

### Citas del día por etapa

Espacio levanta la tarjeta, ↑/↓ la mueve dentro de la columna y ←/→ la pasa a la columna vecina. El contador de «En la silla» se pone en rojo al superar el límite de 3.

```tsx
const columns = [
  { id: "porconfirmar", title: "Por confirmar" },
  { id: "confirmada", title: "Confirmada", tone: "primary" },
  { id: "silla", title: "En la silla", tone: "warning", limit: 3 },
  { id: "cobrada", title: "Cobrada", tone: "positive" },
];

<Kanban columns={columns} items={items} onItemMove={(itemId, toColumnId, toIndex) => setItems(moveItem(items, itemId, toColumnId, toIndex))} />
```

### Tarjeta con renderItem

`renderItem` sustituye el cuerpo de la tarjeta; el envoltorio arrastrable y el foco se mantienen. Aquí cada tarjeta muestra un avatar con iniciales y un badge de tiempo.

```tsx
<Kanban
  columns={columns}
  items={items}
  onItemMove={onItemMove}
  renderItem={(item) => (
    <div>
      <Avatar><AvatarFallback>{initials(item.title)}</AvatarFallback></Avatar>
      <p>{item.title}</p>
      <p>{item.description}</p>
      <Badge variant="secondary">{item.meta}</Badge>
    </div>
  )}
/>
```

### Aviso de límite (WIP)

Al pasar `limit` en una columna, el contador se vuelve `x/y` y aparece un aviso en cuanto la columna lo supera.

```tsx
<Kanban
  columns={[
    { id: "silla", title: "En la silla", tone: "warning", limit: 2 },
    { id: "cobrada", title: "Cobrada" },
  ]}
  items={items}
/>
```

### Columna vacía

Sin tarjetas, la columna muestra `emptyColumnLabel` en vez de quedar en blanco.

```tsx
<Kanban
  columns={[{ id: "cobrada", title: "Cobrada" }]}
  items={[]}
  emptyColumnLabel="Aún no cobras ninguna cita"
/>
```

## Con datos reales

### Mover una tarjeta y deshacer si falla

Arrastra una tarjeta a otra columna. Con «Que falle», regresa a la que tenía.

- El tablero es controlado: `cases` es el estado anterior hasta que tú lo cambias.
- Mientras se guarda un movimiento no se acepta otro: si no, deshacer el primero borraría el segundo.
- Que salga bien no necesita aviso: la tarjeta ya está en su sitio.

```tsx
const [cases, setCases] = React.useState(initial);

const move = useMutation({
  mutationFn: ({ id, columnId, index }) => moveCase(id, { columnId, index }),
  onMutate: ({ next }) => setCases(next),
  onError: (error, { previous }) => {
    setCases(previous);
    toastError(error);
  },
});

<Kanban
  columns={stages}
  items={cases}
  onItemMove={(id, columnId, index) => {
    if (move.isPending) return;
    move.mutate({ id, columnId, index, next: moveCard(cases, id, columnId, index), previous: cases });
  }}
/>

/** Una copia con la tarjeta en su nueva columna y posición. */
function moveCard(items, id, columnId, index) {
  const moving = items.find((item) => item.id === id);
  if (!moving) return [...items];
  const rest = items.filter((item) => item.id !== id);
  const target = rest.filter((item) => item.columnId === columnId);
  const others = rest.filter((item) => item.columnId !== columnId);
  return [...others, ...target.slice(0, index), { ...moving, columnId }, ...target.slice(index)];
}
```
