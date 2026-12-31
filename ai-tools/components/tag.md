# Tag

Una etiqueta compacta para metadatos, filtros activos o categorías ligeras, con cinco tonos y una X opcional. A diferencia de un StatusBadge no representa el estado de una entidad, sino información que la acompaña o un filtro que la persona puede quitar.

Familia: Utilidades · Doc: `/docs#/components/tag` · Fuente: `src/components/utility/Tag.tsx`

```ts
import { Tag } from "@/components/utility"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Texto de la etiqueta; también forma el aria-label del botón de cierre. |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Color semántico del fondo y el texto. |
| `removable` | `boolean` | `false` | Muestra la X al final. |
| `onRemove` | `() => void` |  | Se llama al pulsar la X; el click no se propaga al contenedor. |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` |  | Atributos del contenedor. |

## Cuándo usarlo

- Se acompaña algo con un dato ligero o se muestra un filtro que se puede quitar.

Es otra pieza si:

- Es el estado de un registro → `status-badge`
- Es un conteo o una novedad → `badge`
- Se toca para filtrar → `chip`

## Guías

- Sí: Usa neutral por defecto y un tono de color solo si comunica algo.
- Sí: Mantén los labels en una o dos palabras.
- Sí: Si es removible, ofrece una forma de restablecer los filtros.
- No: No lo uses para estados de una entidad (Activo, Pendiente): eso es un badge de estado.
- No: No hagas clickeable el Tag entero; solo la X tiene acción.

Relacionados: badge, multi-select, page-header

## Ejemplos

### Tonos

neutral para categorías; info, success, warning y danger cuando el color aporta significado.

```tsx
<Tag label="Barba" />
<Tag label="Primera visita" tone="info" />
<Tag label="Cliente fiel" tone="success" />
<Tag label="Llega tarde" tone="warning" />
<Tag label="Alérgico al talco" tone="danger" />
```

### Filtros removibles

Cada X llama a onRemove; el consumidor actualiza la lista.

```tsx
const [tags, setTags] = React.useState(["Corte", "Barba", "Centro", "Diciembre"]);
const remove = (label: string) => setTags((prev) => prev.filter((t) => t !== label));

{tags.map((label) => (
  <Tag key={label} label={label} tone="info" removable onRemove={() => remove(label)} />
))}
```

### Como metadato en una fila

```tsx
<div className="flex items-center gap-3">
  <span className="text-sm font-medium">Corte y barba</span>
  <Tag label="45 min" />
  <Tag label="$ 45.000" />
  <Tag label="Pide abono" tone="warning" />
</div>
```
