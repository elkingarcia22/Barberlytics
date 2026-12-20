# ScreenSkeletons (beta)

Las siluetas de trozos de pantalla que se repiten: los avisos de un módulo, la fila de filtros, un cajón con pestañas. Llevan el marco real de lo que va a llegar, así cambia el contenido y no la caja.

Familia: Feedback · Doc: `/docs#/components/screen-skeletons` · Fuente: `src/components/feedback/ScreenSkeletons.tsx`

```ts
import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer } from "@/components/feedback"
```

## Props

### `SkeletonFilterRow`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `count` | `number` |  | Cuántos filtros hay en la fila. |

### `SkeletonTabbedDrawer`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `tabs, body, rows` | `number · "list" \| "form" · number` | `2 · "list" · 6` | Cuántas pestañas, qué hay debajo y cuántas filas. |

### `ScreenSkeletons`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `className` | `string` |  | Clases extra del contenedor. |

## Cuándo usarlo

- Carga un trozo de pantalla que se repite: avisos, filtros, un cajón con pestañas.

Es otra pieza si:

- Es una sola pieza → `skeleton`
- Es una acción en curso → `spinner`

Trampas:

- `BarListSkeleton` vive con las gráficas: se importa de `@/components/charts`.

## Guías

- Sí: Pasa la silueta a `QueryBoundary skeleton=` para que cargando, vacío y error ocupen el mismo sitio.
- No: No dibujes otra silueta en el módulo si una de estas tiene la misma forma.

Relacionados: skeleton, spinner, info-card

## Ejemplos

### Los avisos de un módulo

```tsx
<SkeletonAttentionCenter />
```

### La fila de filtros

```tsx
<SkeletonFilterRow count={3} />
```

### Una lista de barras

Vive con las gráficas (`@/components/charts`) y pinta el título de verdad.

```tsx
<BarListSkeleton title="Por qué no volvieron" />
```
