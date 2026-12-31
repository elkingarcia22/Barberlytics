# MetricSummary (beta)

Las cifras que acompañan a una lista. En computador son la fila de tarjetas; en el teléfono, una línea que se toca y abre las tarjetas en una hoja, o nada si ya están en Métricas.

Familia: Bloques · Doc: `/docs#/components/metric-summary` · Fuente: `src/components/blocks/MetricSummary.tsx`

```ts
import { MetricSummary } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Qué cuentan juntas estas cifras. Es también el título de la hoja. |
| `title` | `string` |  | El título de la hoja, si debe ser otro que `label`. |
| `items` | `(MetricRowItem \| false \| null \| undefined)[]` |  | Las mismas de MetricRow, en orden. Las vacías se saltan. En la línea salen `value` y `label`; el resto, en la hoja. |
| `phone` | `"strip" \| "none"` | `"strip"` | En pantalla chica: las tres primeras en una línea, o nada. `none` cuando el módulo ya las enseña en Métricas. |
| `loading` | `boolean` | `false` | Los nombres se quedan y la cifra va en silueta. |
| `className` | `string` |  | Clases de la fila o de la línea. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`). |

## Cuándo usarlo

- Hay una lista debajo y es a lo que se viene.
- Las cifras dan contexto, pero nadie decide solo con ellas.

Es otra pieza si:

- Un tablero: las cifras son la pantalla → `metric-row`
- Cifras que filtran la lista al tocarlas → `filter-tiles`
- Un tablero largo con varios temas → `dashboard-parts`

Trampas:

- En la línea no cabe el cambio ni la ayuda: si el dato se entiende mal sin ellos, usa `metric-row`.
- En la línea salen las tres primeras: ordénalas por importancia. Las demás están en la hoja.

## Guías

- Sí: Nombres de dos o tres palabras: en 320 px se parten en dos líneas.
- Sí: Pon antes lo que hay que atender, y la lista justo debajo.
- Sí: Usa `phone="none"` si el módulo tiene su pantalla de Métricas: en el teléfono la lista es lo primero.
- No: No la uses para esconder la cifra que decide el día.

Relacionados: metric-row, data-list-block, dashboard-parts, drawer-shell

## Ejemplos

### Encima de una lista

Toca la línea: las tarjetas salen en una hoja y la lista no se mueve.

```tsx
<MetricSummary label="La clientela" items={cifras} className="mb-section" />
<DataListBlock … />
```

### Se adapta sola

Tarjetas en computador y línea por debajo de 1024 px: la pantalla no pregunta nada.

```tsx
<MetricSummary label="La clientela" loading={query.isPending} items={cifras} />
```
