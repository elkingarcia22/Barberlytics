# ScreenSkeletons (beta)

Las siluetas de trozos de pantalla que se repiten: los avisos de un módulo, la fila de filtros, un cajón con pestañas. Llevan el marco real de lo que va a llegar, así cambia el contenido y no la caja.

Familia: Feedback · Doc: `/docs#/components/screen-skeletons` · Fuente: `src/components/feedback/ScreenSkeletons.tsx`

```ts
import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer } from "@/components/feedback"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `SkeletonFilterRow · count` | `number` |  | Cuántos filtros hay en la fila. |
| `SkeletonTabbedDrawer · tabs, body, rows` | `number · "list" \| "form" · number` | `2 · "list" · 6` | Cuántas pestañas, qué hay debajo y cuántas filas. |
| `className` | `string` |  | Clases extra del contenedor. |

## Guías

- Sí: Pasa la silueta a `QueryBoundary skeleton=` para que cargando, vacío y error ocupen el mismo sitio.
- No: No dibujes otra silueta en el módulo si una de estas tiene la misma forma.
- No: No la uses para una acción en curso: eso es Spinner.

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
