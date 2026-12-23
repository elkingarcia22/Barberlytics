# ToggleGroup

Conjunto de Toggle pegados que comparten variante y tamaño por contexto. En modo `single` funciona como selector exclusivo (vista tabla o tablero); en `multiple`, como barra de opciones combinables (negrita + cursiva).

Familia: Primitivos · Doc: `/docs#/components/toggle-group` · Fuente: `src/components/ui/toggle-group.tsx`

```ts
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
```

## Props

### `ToggleGroup`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `type` | `"single" \| "multiple"` |  | Obligatorio. `single` guarda un string; `multiple`, un array. |
| `value / defaultValue` | `string \| string[]` |  | Estado controlado o inicial, según `type`. |
| `onValueChange` | `(value: string \| string[]) => void` |  | En `single`, al deseleccionar llega `""`. |
| `variant` | `"default" \| "outline" \| "segmented"` | `"default"` | Se propaga a todos los ítems por contexto. `segmented` pinta la pista y la ficha del `SegmentedControl` sólido, con las fichas separadas. |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Se propaga a todos los ítems por contexto. |
| `disabled` | `boolean` | `false` | Deshabilita el grupo completo. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Solo afecta a la navegación con flechas; el layout sigue siendo en fila. |

### `ToggleGroupItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | Obligatorio. Identificador del ítem. |

## Cuándo usarlo

- Varias opciones cortas que se pueden activar a la vez, en una barra.

Es otra pieza si:

- Solo se elige una → `segmented-control`
- Cambia de página → `thema-tabs`
- Hay más de 6 → `multi-select`

Trampas:

- En modo `single`, tocar el activo lo apaga y llega `""`: fíltralo si siempre debe haber uno.

## Guías

- Sí: Usa `single` para vistas o alineaciones (exclusivas) y `multiple` para atributos combinables.
- Sí: Pon `aria-label` en el grupo y en cada ítem que solo lleve icono.
- Sí: En el teléfono, deja a la vista todas las opciones: los días de la semana, con una a tres letras, caben en una fila.
- Sí: Fija `variant` y `size` en el grupo, no ítem por ítem.
- Sí: Si va junto a `SegmentedControl` (un formulario de reglas, una configuración), usa `variant="segmented"` para que la elección múltiple se lea de la misma familia.

Relacionados: toggle, segmented-control, tabs, button-group

## Ejemplos

### Selector de vista (single)

Una sola opción activa. Radix permite deseleccionar al volver a pulsar y emite `""`; el ejemplo lo ignora para que siempre haya una vista.

```tsx
const [view, setView] = React.useState("table");

<ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => { if (v) setView(v); }} aria-label="Vista de colaboradores">
  <ToggleGroupItem value="table" aria-label="Tabla"><Table2 /> Tabla</ToggleGroupItem>
  <ToggleGroupItem value="board" aria-label="Tablero"><KanbanSquare /> Tablero</ToggleGroupItem>
  <ToggleGroupItem value="list" aria-label="Lista"><List /> Lista</ToggleGroupItem>
</ToggleGroup>
```

### Barra de formato (multiple)

Varias opciones activas a la vez; el valor es un array de strings.

```tsx
const [format, setFormat] = React.useState<string[]>(["bold"]);

<ToggleGroup type="multiple" value={format} onValueChange={setFormat} aria-label="Formato del texto">
  <ToggleGroupItem value="bold" aria-label="Negrita"><Bold /></ToggleGroupItem>
  <ToggleGroupItem value="italic" aria-label="Cursiva"><Italic /></ToggleGroupItem>
  <ToggleGroupItem value="underline" aria-label="Subrayado"><Underline /></ToggleGroupItem>
</ToggleGroup>
```

### Días laborables (sm, outline)

Siete ítems de ancho fijo con `className="w-8 px-0"`; el tamaño `sm` lo fija el grupo una sola vez.

```tsx
<ToggleGroup type="multiple" variant="outline" size="sm" value={days} onValueChange={setDays} aria-label="Días laborables">
  {["L", "M", "X", "J", "V", "S", "D"].map((day) => (
    <ToggleGroupItem key={day} value={day} aria-label={day} className="w-8 px-0">{day}</ToggleGroupItem>
  ))}
</ToggleGroup>
```

### Varias a la vez junto a segmentados (segmented)

En un formulario donde los demás campos son `SegmentedControl`, la elección múltiple usa `variant="segmented"`: la misma pista y la misma ficha elegida, con un hueco entre fichas para que dos elegidas seguidas no se fundan en un bloque.

```tsx
<ToggleGroup type="multiple" variant="segmented" size="sm" value={chosen} onValueChange={setChosen} aria-label="Hitos que se celebran" className="flex-wrap">
  {["3 meses", "6 meses", "un año", "2 años", "3 años", "5 años"].map((milestone) => (
    <ToggleGroupItem key={milestone} value={milestone}>{milestone}</ToggleGroupItem>
  ))}
</ToggleGroup>
```

### Deshabilitado

`disabled` en el grupo bloquea todos los ítems; también se puede poner en un ítem suelto.

```tsx
<ToggleGroup type="single" defaultValue="left" variant="outline" disabled>
  …
</ToggleGroup>

<ToggleGroup type="single" defaultValue="left" variant="outline">
  <ToggleGroupItem value="left" aria-label="Izquierda"><AlignLeft /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Centro" disabled><AlignCenter /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Derecha"><AlignRight /></ToggleGroupItem>
</ToggleGroup>
```
