# StatusBadge

Un `Badge` con vocabulario de estado: cada valor trae su variante de color y su etiqueta en español por defecto. Sirve para que una tabla o una tarjeta digan «Activo» o «Pendiente» sin repetir el mapa de colores en cada pantalla.

Familia: Datos · Doc: `/docs#/components/status-badge` · Fuente: `src/components/data-display/StatusBadge.tsx`

```ts
import { StatusBadge } from "@/components/data-display/StatusBadge"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `status` | `"active" \| "inactive" \| "pending" \| "completed" \| "warning" \| "error" \| "info" \| "neutral"` |  | El estado; decide la variante de color y la etiqueta por defecto. |
| `label` | `string` |  | Texto alternativo; si se omite se usa la etiqueta en español del estado. |
| `vocabulary` | `StatusVocabulary<V>` |  | Los estados del módulo: valor → `{ variant, icon?, label?, hint? }`, o solo la variante. Sin él, los ocho del sistema. |
| `hint` | `string` |  | Por qué está así, en un tooltip que también sale con el teclado. |
| `truncate` | `boolean` | `false` | Corta el nombre con elipsis si su columna se estrecha. |
| `className` | `string` |  | Clases extra sobre el `Badge`. |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` |  | Cualquier atributo nativo del contenedor. |

## Cuándo usarlo

- Una tabla, una tarjeta o una ficha dice el estado de un registro.

Es otra pieza si:

- El estado cambia mientras se mira → `status-badge-animated`
- Es una etiqueta o un conteo, no un estado → `badge`
- Se toca para filtrar → `toggle-group`

Trampas:

- Hay dos piezas con este nombre: esta sale de `data-display`; la de `@/components/status-badge` es la animada.

## Guías

- Sí: Usa el mismo `status` para el mismo significado en toda la app; cambia solo `label`.
- Sí: Prefiere `inactive` o `neutral` para lo archivado, no `error`.
- No: No inventes colores con `className`; si falta un estado, declara el `vocabulary` del módulo.

Relacionados: badge, status-badge-animated, table-shell

## Ejemplos

### Todos los estados

Ocho valores, cuatro tonos: positivo, neutro, aviso, negativo e informativo.

```tsx
<StatusBadge status="active" />
<StatusBadge status="completed" />
<StatusBadge status="pending" />
<StatusBadge status="warning" />
<StatusBadge status="error" />
<StatusBadge status="info" />
<StatusBadge status="inactive" />
<StatusBadge status="neutral" />
```

### Etiqueta propia

El estado fija el color; `label` pone el texto que el dominio necesita.

```tsx
<StatusBadge status="active" label="En silla" />
<StatusBadge status="pending" label="Sin confirmar" />
<StatusBadge status="error" label="No vino" />
<StatusBadge status="completed" label="Cobrada" />
```

### Los estados de un módulo

Cada módulo declara los suyos una vez: valor, color y, si hace falta, icono, nombre y explicación. Si solo importa el color, basta con la variante.

```tsx
const CAMPAIGN_STATUS = {
  draft: { variant: "outline", label: "Borrador" },
  live: { variant: "info", label: "En marcha", icon: Repeat, hint: "Sigue enviando mensajes hasta el 30 de diciembre." },
  done: { variant: "positive", label: "Terminada", icon: CircleCheck },
} as const satisfies StatusVocabulary<"draft" | "live" | "done">;

<StatusBadge vocabulary={CAMPAIGN_STATUS} status={campaign.status} />
```

### En una tabla

El uso habitual: una columna de estado con la misma altura que el texto de la fila.

```tsx
<TableRow>
  <TableCell>{appointment.name}</TableCell>
  <TableCell><StatusBadge status={appointment.status} label={appointment.label} /></TableCell>
</TableRow>
```
