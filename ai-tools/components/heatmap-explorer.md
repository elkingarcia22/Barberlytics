# HeatmapExplorer (beta)

El marco de un mapa de calor que se explora: título y conteo; los controles de la pantalla (ver por, filtros) en la cabecera; «Personalizar» para elegir qué columnas mostrar y qué bandas resaltar sin cambiar ningún número; resaltar una fila sola; «Restablecer vista»; la leyenda al pie y el botón para verlo en pantalla completa con los mismos controles. La matriz (HeatmapMatrix) va a sangre y ocupa todo el ancho.

Familia: Gráficos · Doc: `/docs#/components/heatmap-explorer` · Fuente: `src/components/charts/HeatmapExplorer.tsx`

```ts
import { HeatmapExplorer } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Qué mide el mapa y por qué se agrupa («Cohortes por barbero»). |
| `description` | `string` |  | Una línea bajo el título: cuántos y en cuántos grupos. |
| `actions` | `ReactNode` |  | Los controles de la pantalla que cambian lo medido: «Ver por», el botón de «Filtros». Se repiten en pantalla completa. |
| `applied` | `ReactNode` |  | Los filtros aplicados como chips; van en la franja bajo la cabecera junto a «Restablecer vista». |
| `legendDescription` | `string` |  | Cómo leer el mapa, bajo la leyenda. |
| `expandable` | `boolean` | `true` | El botón de pantalla completa (ModalShell `size="full"`). |
| `highlightableRows` | `boolean` | `true` | El botón de cada fila para resaltarla sola. |
| `empty` | `ReactNode` |  | Lo que va en el cuerpo si no hay filas. |
| `…` | `HeatmapMatrixProps` |  | Lo demás (`columns`, `rows`, `bands`, `totalColumn`, `onCellClick`, `formatValue`…) pasa a la matriz. |

## Guías

- Sí: Pon en `actions` solo lo que cambia lo que se mide (ver por, filtros); lo que solo cambia cómo se ve ya está en Personalizar.
- Sí: Muestra los filtros aplicados en `applied` para que se puedan quitar sin abrir el panel.
- Sí: Usa `totalColumn` con `tone: "plain"` para un conteo y `"band"` para un promedio en la misma escala.
- Sí: Dale al mapa todo el ancho: sus columnas reparten el espacio y en pantalla completa ganan más.
- No: No lo metas dentro de otra tarjeta: el marco ya pone borde, sombra y esquinas.
- No: No pongas un mapa de pocas celdas aquí: con dos filas basta HeatmapMatrix o una tarjeta de cifras.
- No: No uses Personalizar para filtrar datos: atenúa, nunca quita ni recalcula.

Relacionados: heatmap-matrix, heatmap-chart, modal-shell

## Ejemplos

### Cohortes con «Ver por»

La pantalla pone sus controles en `actions` (aquí, un `SingleSelect`); el marco suma Personalizar, la leyenda y pantalla completa. Resalta una fila con el botón de la mira que aparece al pasar el ratón.

```tsx
<HeatmapExplorer
  title="Cohortes por mes de primera visita"
  description="47 nuevos en 5 grupos"
  actions={<SingleSelect value={view} onValueChange={setView} options={vistas} />}
  columns={columns}
  rows={rows}
  rowHeaderLabel="Mes"
  totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }}
  onCellClick={(fila, columna) => abrirPersonas(fila.id, columna.id)}
  legendDescription="«—»: todavía no tuvieron esos días."
/>
```
