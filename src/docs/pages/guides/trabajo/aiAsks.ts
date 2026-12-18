/** Los pedidos de ejemplo de «Trabajar con la IA» y la pantalla que arma cada uno. */

interface Block {
  piece: string;
  /** Dónde va en la rejilla de 6 columnas. */
  span: string;
  /** Alto del bloque. */
  h: string;
  accent?: boolean;
}

export interface Ask {
  id: string;
  short: string;
  prompt: string;
  blocks: Block[];
}

export const ASKS: readonly Ask[] = [
  {
    id: "lista",
    short: "Una lista",
    prompt: "Los clientes que no vuelven hace dos meses, con filtro por barbero, para mandarles un SMS",
    blocks: [
      { piece: "PageHeader", span: "col-span-6", h: "h-9" },
      { piece: "FilterBar", span: "col-span-6", h: "h-7" },
      { piece: "TableShell", span: "col-span-6", h: "h-24" },
      { piece: "StatusBadge", span: "col-span-2", h: "h-6", accent: true },
      { piece: "ActionBar", span: "col-span-4", h: "h-6", accent: true },
    ],
  },
  {
    id: "panel",
    short: "Un panel",
    prompt: "Ver la cita de Andrés Gómez, cobrarla y pasar a la siguiente sin salir de la agenda",
    blocks: [
      { piece: "Calendar", span: "col-span-4 row-span-3", h: "h-full min-h-36" },
      { piece: "SidePanelShell", span: "col-span-2", h: "h-12", accent: true },
      { piece: "StatusBadge", span: "col-span-2", h: "h-8" },
      { piece: "Button", span: "col-span-2", h: "h-8", accent: true },
    ],
  },
  {
    id: "alta",
    short: "Un formulario",
    prompt: "El alta de un barbero nuevo en tres pasos: datos, horario y comisión",
    blocks: [
      { piece: "DrawerShell", span: "col-span-6", h: "h-8", accent: true },
      { piece: "Stepper", span: "col-span-6", h: "h-6" },
      { piece: "Field", span: "col-span-3", h: "h-10" },
      { piece: "Field", span: "col-span-3", h: "h-10" },
      { piece: "Field", span: "col-span-6", h: "h-10" },
      { piece: "Button", span: "col-span-2 col-start-5", h: "h-7", accent: true },
    ],
  },
  {
    id: "cifras",
    short: "Unas cifras",
    prompt: "Las ventas de la semana de Mateo Ruiz, con cuántos cortes y cuántas barbas",
    blocks: [
      { piece: "PeriodNavigator", span: "col-span-6", h: "h-7" },
      { piece: "MetricCard", span: "col-span-3", h: "h-14", accent: true },
      { piece: "MetricCard", span: "col-span-3", h: "h-14", accent: true },
      { piece: "ChartShell", span: "col-span-6", h: "h-20" },
    ],
  },
];
