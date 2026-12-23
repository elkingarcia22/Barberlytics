# Skeleton

Marcador de posición que ocupa el sitio del contenido mientras llega, con un barrido de luz compartido por toda la pantalla. Hay un kit con la silueta de cada pieza (cifras, gráficas, tablas, listas, cajones, fichas y páginas). Las piezas del sistema lo traen con `loading`.

Familia: Primitivos · Doc: `/docs#/components/skeleton` · Fuente: `src/components/ui/skeleton.tsx`

```ts
import { Skeleton } from "@/components/ui/skeleton"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `QueryBoundary skeleton` | `"text" \| "metrics" \| "chart" \| "chart-line" \| "chart-donut" \| "table" \| "list" \| "cards" \| "form" \| "panel" \| "detail" \| "page" \| "page-list"` |  | El skeleton del kit por su nombre. Es la forma normal de dar carga a una consulta. |
| `loading (MetricCard, ChartCard, TableShell, DataListBlock, DrawerShell, SidePanelShell)` | `boolean` |  | La pieza conserva su marco y su cabecera y pone skeleton solo donde va el dato. |
| `className` | `string` |  | Define ancho, alto y radio. Sin clases mide 0px: el esqueleto siempre necesita dimensiones. |
| `...props` | `React.ComponentProps<"div">` |  | Cualquier atributo nativo de <div>. |

## Cuándo usarlo

- Se esperan datos: ocupa el sitio con la silueta de lo que viene.

Es otra pieza si:

- Es una acción en curso → `spinner`
- Se conoce el porcentaje → `progress`
- Es un trozo de pantalla que se repite → `screen-skeletons`

Trampas:

- Ya entra con 120 ms de retraso: no lo retrases otra vez.

## Guías

- Sí: Toda espera de datos lleva skeleton con la silueta de lo que viene: `QueryBoundary skeleton=…` o el `loading` de la pieza.
- Sí: Si la pieza ya sabe su título (una tarjeta de cifra, una lista, un cajón), deja el título. Pon skeleton solo en el dato: `loading`.
- Sí: Una pantalla con varias consultas carga por partes: cada tarjeta, gráfica o tabla con su propio skeleton, no un skeleton de toda la página.
- Sí: Compón con el kit antes de escribir bloques a mano; si falta una silueta, añádela al kit.
- No: No pongas un único bloque gris gigante ni un spinner en medio de la pantalla: dicen menos de lo que viene.

Relacionados: progress, card, table

## Ejemplos

### Perfil

Avatar redondo y dos líneas de distinto largo: la forma del contenido real.

```tsx
<div className="flex items-center gap-3">
  <Skeleton className="size-10 rounded-full" />
  <div className="flex flex-1 flex-col gap-2">
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-3 w-1/3" />
  </div>
</div>
```

### Fila de cifras

`SkeletonMetricRow` cuando aún no hay nada; `MetricCard loading` cuando ya se sabe el título: lo conserva y solo el número espera.

```tsx
<SkeletonMetricRow count={3} />
<MetricCard label="Servicios atendidos" value={0} icon="scissors" loading />
```

### Gráficas

Barras, línea o dona. Las gráficas del sistema lo ponen solas con `loading` (los presets eligen la silueta); `loadingShape` la cambia en `ChartCard`.

```tsx
<SkeletonChart shape="bar" />
<SkeletonChart shape="line" />
<SkeletonChart shape="donut" />
<BarChart loading … />
```

### Tabla

`SkeletonTable` es una TableShell entera. Si la lista ya está montada, `DataListBlock loading` o `TableShell loading` dejan la cabecera (buscador, filtros) y solo esperan las filas.

```tsx
<DataListBlock loading={query.isPending} rows={query.data?.items ?? []} … />
<SkeletonTable rows={4} />
```

### Lista y cajón

`SkeletonList` para historiales y casos; `DrawerShell loading` (y `SidePanelShell`) deja la cabecera del cajón y pone `SkeletonPanel` en el cuerpo.

```tsx
<SkeletonList rows={3} />
<DrawerShell title="Cita" loading={query.isPending}>…</DrawerShell>
```

### Ficha

La ficha de una persona, un servicio o un producto: cabecera con avatar, pestañas y dos columnas.

```tsx
<QueryBoundary query={query} skeleton="detail">…</QueryBoundary>
```

### Página

La espera de una ruta que todavía se descarga: título, cifras y tabla. Es lo que pinta `PageLoader`.

```tsx
<SkeletonPage layout="dashboard" />
```

### Sustitución por contenido

El esqueleto y el contenido comparten dimensiones, así el cambio no mueve nada.

```tsx
{isLoading ? <ProfileSkeleton /> : <ClientRow client={client} />}
```
