import * as React from "react";
import { HeatmapExplorer, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { defineEntry, definePlayground } from "../types";
import { heatmapExplorerVisual } from "./visuals/heatmapVisuals";

const MONTHS: readonly HeatmapColumn[] = [
  { id: "d30", label: "A 30 días" },
  { id: "d60", label: "A 60 días" },
  { id: "d90", label: "A 90 días" },
  { id: "active", label: "Siguen viniendo" },
];

const BY_MONTH: readonly HeatmapRow[] = [
  { id: "jun", label: "jun 2026", total: 7, values: { d30: 29, d60: 43, d90: 43, active: 43 }, hints: { d30: "2 de 7 volvieron." } },
  { id: "jul", label: "jul 2026", total: 12, values: { d30: 58, d60: 75, d90: 83, active: 67 } },
  { id: "ago", label: "ago 2026", total: 9, values: { d30: 67, d60: 89, d90: 89, active: 78 } },
  { id: "sep", label: "sept 2026", total: 11, values: { d30: 45, d60: 64, d90: null, active: 82 }, caption: "Aún sin 90 días" },
  { id: "oct", label: "oct 2026", total: 8, values: { d30: 50, d60: null, d90: null, active: 88 }, caption: "Aún sin 60 días" },
];

const BY_BARBER: readonly HeatmapRow[] = [
  { id: "norma", label: "Norma", total: 14, values: { d30: 71, d60: 86, d90: 93, active: 86 } },
  { id: "andres", label: "Andrés", total: 18, values: { d30: 44, d60: 61, d90: 67, active: 56 } },
  { id: "paola", label: "Paola", total: 15, values: { d30: 27, d60: 40, d90: 47, active: 40 } },
];

const CODE = `<HeatmapExplorer
  title="Cohortes por mes de primera visita"
  description="47 nuevos en 5 grupos"
  actions={<SingleSelect value={view} onValueChange={setView} options={vistas} />}
  columns={columns}
  rows={rows}
  rowHeaderLabel="Mes"
  totalColumn={{ label: "Nuevos", tone: "plain", formatValue: String }}
  onCellClick={(fila, columna) => abrirPersonas(fila.id, columna.id)}
  legendDescription="«—»: todavía no tuvieron esos días."
/>`;

/** El ejemplo con «Ver por» de verdad: cambia las filas sin perder lo de Personalizar. */
function WithViewBy({ expandable = true }: { expandable?: boolean }) {
  const [view, setView] = React.useState("month");
  return (
    <HeatmapExplorer
      title={view === "month" ? "Cohortes por mes de primera visita" : "Cohortes por barbero"}
      description={view === "month" ? "47 nuevos en 5 grupos" : "47 nuevos en 3 grupos"}
      actions={
        <div className="w-40">
          <SingleSelect
            value={view}
            onValueChange={setView}
            options={[
              { value: "month", label: "Por mes" },
              { value: "barber", label: "Por barbero" },
            ]}
            className="min-h-8 px-3 py-1"
          />
        </div>
      }
      columns={MONTHS}
      rows={view === "month" ? BY_MONTH : BY_BARBER}
      rowHeaderLabel={view === "month" ? "Mes" : "Barbero"}
      totalColumn={{ label: "Nuevos", tone: "plain", formatValue: (value) => String(value) }}
      expandable={expandable}
      onCellClick={() => undefined}
      legendDescription="Cada celda es la parte que volvió en ese plazo; «—»: todavía no tuvieron esos días."
    />
  );
}

export const heatmapExplorerEntry = defineEntry({
  id: "heatmap-explorer",
  name: "HeatmapExplorer",
  group: "charts",
  description:
    "El marco de un mapa de calor que se explora: título y conteo; los controles de la pantalla (ver por, filtros) en la cabecera; «Personalizar» para elegir qué columnas mostrar y qué bandas resaltar sin cambiar ningún número; resaltar una fila sola; «Restablecer vista»; la leyenda al pie y el botón para verlo en pantalla completa con los mismos controles. La matriz (HeatmapMatrix) va a sangre y ocupa todo el ancho.",
  importPath: 'import { HeatmapExplorer } from "@/components/charts"',
  sourcePath: "src/components/charts/HeatmapExplorer.tsx",
  status: "beta",
  tags: ["tabla", "escala", "favorabilidad", "filtros", "pantalla completa", "cohortes"],
  playground: definePlayground({
    controls: {
      expandable: { type: "boolean", label: "Pantalla completa", default: true },
    },
    layout: "stretch",
    render: ({ expandable }) => <WithViewBy expandable={expandable} />,
    code: () => CODE,
  }),
  examples: [
    {
      id: "cohorts",
      title: "Cohortes con «Ver por»",
      description: "La pantalla pone sus controles en `actions` (aquí, un `SingleSelect`); el marco suma Personalizar, la leyenda y pantalla completa. Resalta una fila con el botón de la mira que aparece al pasar el ratón.",
      layout: "stretch",
      code: CODE,
      render: () => <WithViewBy />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "Qué mide el mapa y por qué se agrupa («Cohortes por barbero»)." },
    { name: "description", type: "string", description: "Una línea bajo el título: cuántos y en cuántos grupos." },
    { name: "actions", type: "ReactNode", description: "Los controles de la pantalla que cambian lo medido: «Ver por», el botón de «Filtros». Se repiten en pantalla completa." },
    { name: "applied", type: "ReactNode", description: "Los filtros aplicados como chips; van en la franja bajo la cabecera junto a «Restablecer vista»." },
    { name: "legendDescription", type: "string", description: "Cómo leer el mapa, bajo la leyenda." },
    { name: "expandable", type: "boolean", default: "true", description: "El botón de pantalla completa (ModalShell `size=\"full\"`)." },
    { name: "highlightableRows", type: "boolean", default: "true", description: "El botón de cada fila para resaltarla sola." },
    { name: "empty", type: "ReactNode", description: "Lo que va en el cuerpo si no hay filas." },
    { name: "…", type: "HeatmapMatrixProps", description: "Lo demás (`columns`, `rows`, `bands`, `totalColumn`, `onCellClick`, `formatValue`…) pasa a la matriz." },
    { name: "columns", type: "readonly HeatmapColumn[]", description: "Las columnas del mapa, en orden. Obligatoria." },
    { name: "rows", type: "readonly HeatmapRow[]", description: "Las filas con su valor por columna; pueden traer hijos. Obligatoria." },
    { name: "caption", type: "string", description: "Descripción de la tabla para lectores de pantalla." },
    { name: "bands", type: "readonly HeatBand[]", description: "Bandas de color, ascendentes por `min`. Por defecto, la escala de favorabilidad." },
    { name: "defaultExpanded", type: "readonly string[]", description: "Ids de las filas con los hijos desplegados al montar. Por defecto, todas." },
    { name: "rowHeaderLabel", type: "string", description: "Cabecera de la primera columna." },
    { name: "formatValue", type: "(value: number) => string", description: "Cómo se escribe cada valor." },
    { name: "onCellClick", type: "(row: HeatmapRow, column: HeatmapColumn, value: number) => void", description: "Al tocar una celda con valor." },
    { name: "totalColumn", type: "HeatmapTotalColumn", description: "Columna fija junto a la de filas con el total de cada una (`row.total`)." },
    { name: "data-testid", type: "string", description: "Identificador para pruebas (`data-testid`) del contenedor." },
  ],
  choose: {
    when: ["El mapa de calor es la pantalla y se filtra, se amplía o se personaliza."],
    instead: [
      { need: "Es solo la tabla, sin controles", use: "heatmap-matrix" },
      { need: "Es un gráfico más del tablero", use: "heatmap-chart" },
    ],
  },
  guidelines: {
    do: [
      "Pon en `actions` solo lo que cambia lo que se mide (ver por, filtros); lo que solo cambia cómo se ve ya está en Personalizar.",
      "Muestra los filtros aplicados en `applied` para que se puedan quitar sin abrir el panel.",
      "Usa `totalColumn` con `tone: \"plain\"` para un conteo y `\"band\"` para un promedio en la misma escala.",
      "Dale al mapa todo el ancho: sus columnas reparten el espacio y en pantalla completa ganan más.",
    ],
    dont: [
      "No lo metas dentro de otra tarjeta: el marco ya pone borde, sombra y esquinas.",
      "No pongas un mapa de pocas celdas aquí: con dos filas basta HeatmapMatrix o una tarjeta de cifras.",
      "No uses Personalizar para filtrar datos: atenúa, nunca quita ni recalcula.",
    ],
  },
  related: ["heatmap-matrix", "heatmap-chart", "modal-shell"],
  visual: heatmapExplorerVisual,
});
