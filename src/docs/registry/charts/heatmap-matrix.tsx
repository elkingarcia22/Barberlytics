import { HeatmapMatrix, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { defineEntry, definePlayground } from "../types";
import { heatmapMatrixVisual } from "./visuals/heatmapVisuals";

const BARBEROS: readonly HeatmapColumn[] = [
  { id: "mateo", label: "Mateo" },
  { id: "daniela", label: "Daniela" },
  { id: "camilo", label: "Camilo" },
  { id: "emilio", label: "Emilio" },
  { id: "andres", label: "Andrés" },
];

const METAS: readonly HeatmapRow[] = [
  {
    id: "agenda",
    label: "Llenar la agenda",
    caption: "Meta del mes",
    values: { mateo: 82, daniela: 71, camilo: 64, emilio: 45, andres: 93 },
    children: [
      {
        id: "agenda-tardes",
        label: "Llenar las tardes entre semana",
        values: { mateo: 96, daniela: 88, camilo: null, emilio: null, andres: null },
      },
      {
        id: "agenda-confirmar",
        label: "Confirmar las citas el día antes",
        values: { mateo: 61, daniela: null, camilo: 58, emilio: 45, andres: 90 },
      },
    ],
  },
  {
    id: "volver",
    label: "Que los clientes vuelvan",
    caption: "Meta del mes",
    values: { mateo: 48, daniela: 22, camilo: 77, emilio: 81, andres: 95 },
    children: [
      {
        id: "volver-proxima",
        label: "Agendar la próxima cita al cobrar",
        values: { mateo: 48, daniela: 22, camilo: 70, emilio: 81, andres: 97 },
      },
      {
        id: "volver-calificacion",
        label: "Calificación de 4,5 o más",
        values: { mateo: null, daniela: null, camilo: 84, emilio: null, andres: 92 },
      },
    ],
  },
];

const DATA_SNIPPET = `const barberos = [
  { id: "mateo", label: "Mateo" },
  { id: "daniela", label: "Daniela" },
  // …
];

const metas = [
  {
    id: "agenda",
    label: "Llenar la agenda",
    caption: "Meta del mes",
    values: { mateo: 82, daniela: 71, camilo: 64 },
    children: [
      { id: "agenda-tardes", label: "Llenar las tardes entre semana",
        values: { mateo: 96, daniela: 88, camilo: null } },
    ],
  },
];`;

export const heatmapMatrixEntry = defineEntry({
  id: "heatmap-matrix",
  name: "HeatmapMatrix",
  group: "charts",
  description:
    "Matriz de calor en tabla: filas jerárquicas y desplegables contra columnas, con la primera columna fija al hacer scroll horizontal. Puede llevar columna de total, pistas por celda (`row.hints`) y atenuar bandas o filas; con marco, controles y pantalla completa es HeatmapExplorer. Cada celda se pinta con la banda de la escala de favorabilidad (tokens --fav-*, definidos para claro y oscuro), y las celdas sin dato quedan fuera de escala en gris. Es una tabla semántica, no una imagen: un lector de pantalla la recorre por filas y columnas.",
  importPath: 'import { HeatmapMatrix } from "@/components/charts"',
  sourcePath: "src/components/charts/HeatmapMatrix.tsx",
  status: "stable",
  tags: ["tabla", "escala", "favorabilidad"],
  playground: definePlayground({
    controls: {
      legend: { type: "boolean", label: "Leyenda", default: true },
      interactive: { type: "boolean", label: "Celdas accionables", default: false },
      rowHeaderLabel: { type: "text", label: "Cabecera de fila", default: "Meta" },
    },
    layout: "stretch",
    render: ({ legend, interactive, rowHeaderLabel }) => (
      <HeatmapMatrix
        columns={BARBEROS}
        rows={METAS}
        rowHeaderLabel={rowHeaderLabel}
        legend={legend}
        caption="Avance de cada meta por barbero"
        onCellClick={interactive ? () => undefined : undefined}
      />
    ),
    code: ({ legend, interactive, rowHeaderLabel }) => `${DATA_SNIPPET}

<HeatmapMatrix
  columns={barberos}
  rows={metas}
  rowHeaderLabel="${rowHeaderLabel}"${legend ? "" : "\n  legend={false}"}${interactive ? "\n  onCellClick={(fila, columna) => abrirDetalle(fila.id, columna.id)}" : ""}
  caption="Avance de cada meta por barbero"
/>`,
  }),
  examples: [
    {
      id: "hierarchy",
      title: "Metas por barbero",
      description:
        "Las filas con `children` traen un botón de desplegar. Al montar se abren todas; con `defaultExpanded` se elige cuáles.",
      layout: "stretch",
      code: `${DATA_SNIPPET}

<HeatmapMatrix columns={barberos} rows={metas} rowHeaderLabel="Meta" />`,
      render: () => <HeatmapMatrix columns={BARBEROS} rows={METAS} rowHeaderLabel="Meta" />,
    },
    {
      id: "collapsed",
      title: "Solo el primer nivel",
      description:
        "Con `defaultExpanded={[]}` la matriz arranca cerrada: se lee el resumen por meta del mes y se abre lo que interese.",
      layout: "stretch",
      code: `<HeatmapMatrix
  columns={barberos}
  rows={metas}
  rowHeaderLabel="Meta"
  defaultExpanded={[]}
/>`,
      render: () => (
        <HeatmapMatrix columns={BARBEROS} rows={METAS} rowHeaderLabel="Meta" defaultExpanded={[]} />
      ),
    },
    {
      id: "no-data",
      title: "Celdas sin dato",
      description:
        "Un `null` en `values` no es un cero: la celda sale gris y fuera de escala, con un guion. Distinguirlas evita leer «no aplica» como «va mal».",
      layout: "stretch",
      code: `const metas = [{
  id: "agenda-tardes",
  label: "Llenar las tardes entre semana",
  values: { mateo: 96, daniela: 88, camilo: null, emilio: null },
}];`,
      render: () => (
        <HeatmapMatrix
          columns={BARBEROS}
          rows={[METAS[0]!.children![0]!, METAS[1]!.children![1]!]}
          rowHeaderLabel="Meta"
          legend={false}
        />
      ),
    },
  ],
  props: [
    { name: "columns", type: "HeatmapColumn[]", description: "Columnas de la matriz: `{ id, label }`. El `id` es la clave que se busca en `row.values`." },
    { name: "rows", type: "HeatmapRow[]", description: "Filas: `{ id, label, caption?, children?, values }`. Anidar por `children` crea la jerarquía desplegable." },
    { name: "bands", type: "HeatBand[]", default: "FAVORABILITY_BANDS", description: "Bandas de color, ascendentes por `min`. Se cambia para escalas que no van de 0 a 100." },
    { name: "defaultExpanded", type: "string[]", default: "todas", description: "Ids de las filas abiertas al montar. `[]` arranca todo cerrado." },
    { name: "rowHeaderLabel", type: "string", description: "Cabecera de la primera columna. Nombra qué es cada fila." },
    { name: "formatValue", type: "(value: number) => string", default: "v => `${Math.round(v)} %`", description: "Cómo se escribe el valor dentro de la celda y en el tooltip." },
    { name: "legend", type: "boolean", default: "true", description: "Muestra las bandas con su rango bajo la tabla." },
    { name: "onCellClick", type: "(row, column, value) => void", description: "Hace la celda accionable: pasa a ser un `<button>` enfocable. Las celdas sin dato nunca lo son." },
    { name: "caption", type: "string", description: "Resumen de la tabla para lectores de pantalla. Se renderiza como `<caption>` oculto." },
    { name: "totalColumn", type: "{ label, formatValue?, tone?: 'band' | 'plain' }", description: "Una columna fija junto a la de filas con `row.total`. `band` colorea el número con su banda (un promedio); `plain` lo deja neutro (un conteo)." },
    { name: "highlightBands", type: "ReadonlySet<string>", description: "Las bandas que se ven con color; las demás se atenúan sin cambiar el número." },
    { name: "highlightRows", type: "ReadonlySet<string>", description: "Filas resaltadas: con alguna, las demás se atenúan." },
    { name: "onToggleRowHighlight", type: "(row) => void", description: "Pinta en cada fila el botón para resaltarla sola (aparece al pasar el ratón o con el foco)." },
    { name: "bordered", type: "boolean", default: "true", description: "Borde y esquinas propias. `false` dentro de un marco que ya los pone, como `HeatmapExplorer`." },
  ],
  choose: {
    when: ["Se comparan filas con jerarquía, como sucursal y barbero, contra varias columnas."],
    instead: [
      { need: "Son dos dimensiones sencillas", use: "heatmap-chart" },
      { need: "Hacen falta controles alrededor", use: "heatmap-explorer" },
      { need: "Los datos se leen y no se comparan por color", use: "table-shell" },
    ],
  },
  guidelines: {
    do: [
      "Nombra la primera columna con `rowHeaderLabel`: sin ella nadie sabe qué es cada fila.",
      "Usa `null` para lo que no aplica y reserva el 0 para lo que de verdad vale cero.",
      "Deja la leyenda visible mientras la escala no sea obvia para quien lee.",
      "Cierra con `defaultExpanded={[]}` cuando la matriz pase de unas 20 filas visibles.",
    ],
    dont: [
      "No lo uses para cruzar dos dimensiones anónimas sin jerarquía: para eso está HeatmapChart, que escala mejor.",
      "No cambies `bands` por colores de marca; la escala es semántica y se comparte con el resto del sistema.",
      "No metas más de unas 12 columnas: a partir de ahí la primera columna fija deja de bastar para orientarse.",
    ],
  },
  related: ["heatmap-explorer", "heatmap-chart", "metric-card", "table-shell", "status-badge"],
  visual: heatmapMatrixVisual,
});
