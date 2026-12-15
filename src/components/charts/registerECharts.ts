import * as echarts from 'echarts/core';
import {
  BarChart,
  LineChart,
  PieChart,
  HeatmapChart,
  ScatterChart,
  RadarChart,
} from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  MarkLineComponent,
  RadarComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

/**
 * registerECharts
 *
 * Modular registration of Apache ECharts components to minimize bundle size.
 * Only components required for the current base wrapper are included.
 *
 * HeatmapChart + VisualMapComponent registered for Fase 7C.6.
 * MarkLineComponent: la línea de referencia de un gráfico (el ritmo de un cliente en «Cada cuánto vuelve»).
 * ScatterChart y RadarChart: el mapa de clientes y la red de temas del Resumen de Fidelización.
 * Do not pre-register components that are not yet in use.
 */
echarts.use([
  BarChart,
  LineChart,
  PieChart,
  HeatmapChart,
  ScatterChart,
  RadarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  MarkLineComponent,
  RadarComponent,
  CanvasRenderer,
]);

export default echarts;
