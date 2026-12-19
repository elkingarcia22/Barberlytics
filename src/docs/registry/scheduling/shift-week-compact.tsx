import * as React from "react";
import { addDays } from "date-fns";
import { ShiftWeekCompact, weekHours, type ShiftRow } from "@/components/scheduling";
import { defineEntry } from "../types";
import { at } from "./_shared";

const DAYS = Array.from({ length: 7 }, (_, index) => addDays(at(21), index));
const rowOf = (id: string, name: string, off: readonly number[], start: string, end: string): ShiftRow => ({
  id,
  name,
  days: DAYS.map((date, index) => ({ date, range: off.includes(index) ? null : { start, end }, overridden: id === "valeria" && index === 3 })),
});
const ROWS: readonly ShiftRow[] = [rowOf("andres", "Andrés Beltrán", [6], "09:00", "19:00"), rowOf("nicolas", "Nicolás Duarte", [0, 6], "10:00", "20:00"), rowOf("valeria", "Valeria Marín", [5, 6], "08:00", "16:00")];

function Demo() {
  const [picked, setPicked] = React.useState("Toca un cuadro");
  const valueOf = (day: ShiftRow["days"][number]) => (day.range ? String(weekHours({ days: [day] })) : null);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ShiftWeekCompact
        days={DAYS}
        rows={ROWS}
        today={at(25)}
        cellValue={valueOf}
        cellLabel={(row, day) => `${row.name}, día ${day.date.getDate()}: ${valueOf(day) ?? "no trabaja"}`}
        onSelect={(row, day) => setPicked(`${row.name}, día ${day.date.getDate()}`)}
      />
      <p className="text-xs text-text-muted">{picked}</p>
    </div>
  );
}

export const shiftWeekCompactEntry = defineEntry({
  id: "shift-week-compact",
  name: "ShiftWeekCompact",
  group: "scheduling",
  description:
    "La semana del equipo en lo angosto de un cajón: una fila por persona y un cuadro por día con sus horas. Tocar un cuadro abre ese turno; el punto marca el que se cambió solo ese día.",
  importPath: 'import { ShiftWeekCompact } from "@/components/scheduling"',
  sourcePath: "src/components/scheduling/ShiftWeekCompact.tsx",
  status: "beta",
  tags: ["grid", "team"],
  examples: [
    {
      id: "week",
      title: "La semana de tres barberos",
      layout: "start",
      code: `<ShiftWeekCompact days={days} rows={rows} cellValue={hoursOf} cellLabel={labelOf} onSelect={(row, day) => edit(row.id, day.date)} />`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "days, rows", type: "Date[] · ShiftRow[]", description: "Los siete días y las personas con sus turnos; la misma forma que ShiftWeekGrid." },
    { name: "cellValue", type: "(day: ShiftDay) => string | null", description: "Lo que dice el cuadro; `null` si no trabaja." },
    { name: "cellLabel", type: "(row, day) => string", description: "Cómo se anuncia el cuadro: persona, día y horas." },
    { name: "onSelect", type: "(row, day) => void", description: "Abre el turno de ese día." },
    { name: "isDisabled", type: "(row: ShiftRow) => boolean", description: "Las personas que no se pueden editar." },
    { name: "dayNote", type: "(date: Date) => { name?, closed? } | undefined", description: "Los días con cierre o festivo." },
    { name: "today", type: "Date", default: "new Date()", description: "El día que se resalta." },
    { name: "locale", type: "Locale", description: "Idioma de las fechas (date-fns). Por defecto, el de la aplicación." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) de el contenedor." },
    { name: "cellTestId", type: "(row: ShiftRow, day: ShiftDay) => string", description: "Identificador para pruebas de cada cuadro." },
  ],
  guidelines: {
    do: ["Da en `cellLabel` la frase completa: el cuadro solo muestra un número."],
    dont: ["No lo uses a pantalla completa: ahí cabe ShiftWeekGrid, con entrada y salida."],
  },
  related: ["day-strip", "resource-day-grid", "period-stepper"],
});
