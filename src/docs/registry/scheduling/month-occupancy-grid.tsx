import * as React from "react";
import { MonthOccupancyGrid, type MonthOccupancyDay } from "@/components/scheduling";
import { defineEntry, definePlayground } from "../types";
import { monthOccupancyGridVisual } from "./visuals";
import { ValueReadout } from "../date/_shared";
import { at, DAY } from "./_shared";

const FRAME = "min-h-[40rem] items-start";

/** Un mes de un barbero que descansa los domingos y tiene una semana de vacaciones. */
function buildDays(busy: number): MonthOccupancyDay[] {
  return Array.from({ length: 30 }, (_, index) => {
    const date = at(index + 1);
    const weekday = date.getDay();
    const vacation = index + 1 >= 7 && index + 1 <= 11;
    if (weekday === 0 || vacation) return { date, occupancy: null, count: 0 };
    const wave = 0.35 + 0.3 * Math.sin(index / 3) + (weekday === 6 ? 0.25 : 0);
    const occupancy = Math.min(1, Math.max(0.05, wave * busy));
    return { date, occupancy, count: Math.round(occupancy * 14), alert: occupancy >= 0.95 };
  });
}

function PlaygroundDemo({ busy, withSelection }: { busy: number; withSelection: boolean }) {
  const [selected, setSelected] = React.useState<Date | null>(withSelection ? DAY : null);
  const days = React.useMemo(() => buildDays(busy), [busy]);
  return (
    <div className="w-full space-y-3">
      <MonthOccupancyGrid month={DAY} days={days} selected={withSelection ? selected : null} today={DAY} onSelectDay={setSelected} />
      <ValueReadout label="Día elegido" value={selected ? selected.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" }) : "—"} />
    </div>
  );
}

function BasicDemo() {
  const [selected, setSelected] = React.useState<Date | null>(DAY);
  return <MonthOccupancyGrid month={DAY} days={buildDays(1)} selected={selected} today={DAY} onSelectDay={setSelected} />;
}

/** Las citas por cobrar de cada día: la cifra cambia y la barra es su parte del total. */
function FigureDemo() {
  const days = buildDays(1).map((day) => {
    const matched = Math.floor(day.count / 3);
    return day.occupancy === null ? day : { ...day, figure: { value: String(matched), caption: `de ${day.count}`, share: day.count > 0 ? matched / day.count : 0, spoken: `${matched} de ${day.count} citas por cobrar`, empty: matched === 0 } };
  });
  return <MonthOccupancyGrid month={DAY} days={days} today={DAY} />;
}

export const monthOccupancyGridEntry = defineEntry({
  id: "month-occupancy-grid",
  name: "MonthOccupancyGrid",
  group: "scheduling",
  description:
    "El mes de un barbero (o del equipo) día por día: cuánta de la jornada está reservada, en porcentaje y en barra, y cuántas citas hay. Un día sin jornada se atenúa y lo dice; a partir del 80 % el porcentaje avisa en naranja. Cada día es un botón para abrir esa fecha en la rejilla.",
  importPath: 'import { MonthOccupancyGrid } from "@/components/scheduling"',
  sourcePath: "src/components/scheduling/MonthOccupancyGrid.tsx",
  status: "beta",
  tags: ["agenda", "ocupación", "mes"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      busy: { type: "number", label: "Qué tan lleno (×)", default: 1, min: 0.2, max: 1.6, step: 0.2 },
      withSelection: { type: "boolean", label: "Con día elegido", default: true },
    },
    render: ({ busy, withSelection }) => <PlaygroundDemo busy={busy} withSelection={withSelection} />,
    code: () => `<MonthOccupancyGrid
  month={mes}
  days={dias.map((d) => ({ date: d.fecha, occupancy: d.reservado / d.jornada, count: d.citas }))}
  selected={fecha}
  onSelectDay={(dia) => abrirDia(dia)}
/>`,
  }),
  examples: [
    {
      id: "basic",
      title: "Septiembre de un barbero",
      description: "Descansa los domingos y estuvo de vacaciones del 7 al 11: esos días no tienen jornada. Los sábados van más llenos y el porcentaje lo avisa.",
      layout: "stretch",
      frameClassName: FRAME,
      code: `const [selected, setSelected] = React.useState<Date | null>(hoy);

<MonthOccupancyGrid month={hoy} days={dias} selected={selected} onSelectDay={setSelected} />`,
      render: () => <BasicDemo />,
    },
    {
      id: "figure",
      title: "Con un filtro puesto",
      description: "Al filtrar por estado, cada día cambia el porcentaje por cuántas citas lo cumplen. Los días sin ninguna van atenuados.",
      layout: "stretch",
      frameClassName: FRAME,
      code: `<MonthOccupancyGrid
  month={mes}
  days={dias.map((d) => ({ ...d, figure: { value: String(d.cumplen), caption: \`de \${d.count}\`, share: d.cumplen / d.count, spoken: \`\${d.cumplen} de \${d.count} citas\` } }))}
/>`,
      render: () => <FigureDemo />,
    },
  ],
  props: [
    { name: "month", type: "Date", description: "Cualquier día del mes a mostrar." },
    { name: "days", type: "{ date: Date; occupancy: number | null; count: number; marker?: ReactNode; alert?: boolean; figure?: { value: string; caption?: string; share: number | null; spoken: string; empty?: boolean } }[]", description: "Un elemento por día: `occupancy` de 0 a 1, o `null` si no trabaja; `count` de citas; `marker`, una marca pequeña en la esquina (en la agenda, «día pesado» o «día suave» con su tooltip); `alert`, el día pide atención: el porcentaje va en rojo con su icono y el botón lo dice; `figure`, otra cifra en lugar del porcentaje (con un filtro, cuántas citas lo cumplen)." },
    { name: "selected", type: "Date | null", description: "El día marcado." },
    { name: "onSelectDay", type: "(date: Date) => void", description: "Se llama al tocar un día del mes." },
    { name: "today", type: "Date", description: "Qué día lleva el círculo de «hoy». Inyectable para la doc y las pruebas." },
    { name: "fill", type: "boolean", default: "false", description: "Llena el alto de su contenedor (una columna flex): las semanas se lo reparten." },
    { name: "edgeToEdge", type: "boolean", default: "false", description: "Va de borde a borde de la pantalla: sin caja, solo con sus líneas." },
    { name: "locale", type: "Locale", description: "Locale de date-fns; sin él, el idioma de la aplicación." },
  ],
  choose: {
    when: ["Se mira qué tan lleno está el mes y se entra en un día."],
    instead: [
      { need: "Se elige una fecha", use: "date-picker" },
      { need: "Interesa qué citas hay", use: "event-calendar" },
      { need: "Es un solo día por barbero", use: "resource-day-grid" },
    ],
  },
  guidelines: {
    do: [
      "Calcula la ocupación como minutos reservados sobre minutos de jornada, no sobre 24 horas.",
      "Al tocar un día, cambia a la vista Día en esa fecha: es lo que quien mira espera.",
      "Manda `occupancy: null` para los días sin jornada; un 0 % se lee como «libre», no como «no trabaja».",
    ],
    dont: [
      "No lo uses como selector de fecha: para eso están `DatePicker` y `Calendar`.",
      "No pintes aquí las citas una a una; para eso está la vista de mes de `EventCalendar`.",
    ],
  },
  visual: monthOccupancyGridVisual,
  related: ["resource-day-grid", "event-calendar", "progress", "kpi-card"],
});
