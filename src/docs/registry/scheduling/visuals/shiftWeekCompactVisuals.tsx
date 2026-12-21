import * as React from "react";
import { addDays } from "date-fns";
import { ShiftWeekCompact, ShiftWeekGrid, weekHours, type ShiftDay, type ShiftRow, type ShiftWeekCompactProps } from "@/components/scheduling";
import { Switch } from "@/components/ui/switch";
import type { DocVisual } from "../../types";
import { REF_DAY } from "../../date/visuals/kit";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/** La ficha de ShiftWeekCompact: los turnos de la semana del 21 de septiembre en un cajón. */

const noop = () => undefined;
const MONDAY = new Date(2026, 8, 21);
const DAYS = Array.from({ length: 7 }, (_, index) => addDays(MONDAY, index));
const NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;

const rowOf = (id: string, name: string, off: readonly number[], start: string, end: string, overridden: readonly number[] = []): ShiftRow => ({
  id,
  name,
  days: DAYS.map((date, index) => ({ date, range: off.includes(index) ? null : { start, end }, overridden: overridden.includes(index) })),
});
const ROWS: readonly ShiftRow[] = [rowOf("mateo", "Mateo Ruiz", [6], "09:00", "19:00"), rowOf("daniela", "Daniela Osorio", [0, 6], "10:00", "18:00", [3]), rowOf("camilo", "Camilo Díaz", [5, 6], "08:00", "16:00")];

const hoursOf = (day: ShiftDay) => (day.range ? String(weekHours({ days: [day] })) : null);
const labelOf = (row: ShiftRow, day: ShiftDay) => {
  const name = NAMES[(day.date.getDay() + 6) % 7];
  return `${row.name}, ${name}: ${day.range ? `${hoursOf(day)} horas, de ${day.range.start} a ${day.range.end}` : "no trabaja"}`;
};

function Week({ rows = ROWS, ...props }: Partial<ShiftWeekCompactProps>) {
  return <ShiftWeekCompact days={DAYS} rows={rows} today={REF_DAY} cellValue={hoursOf} cellLabel={labelOf} onSelect={noop} {...props} />;
}

const MINI = { width: 380, height: 195, scale: 0.75 } as const;

/** Tocar un cuadro abre ese día: aquí se enciende o se apaga y el total cambia. */
function EditScene() {
  const [rows, setRows] = React.useState<readonly ShiftRow[]>(ROWS);
  const [picked, setPicked] = React.useState({ row: "daniela", day: 3 });
  const row = rows.find((item) => item.id === picked.row) ?? rows[0];
  const day = row.days[picked.day];
  const toggle = (works: boolean) =>
    setRows((current) =>
      current.map((item) => (item.id === row.id ? { ...item, days: item.days.map((value, index) => (index === picked.day ? { ...value, range: works ? { start: "09:00", end: "17:00" } : null, overridden: true } : value)) } : item))
    );
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-left">
      <Week rows={rows} onSelect={(next, value) => setPicked({ row: next.id, day: DAYS.findIndex((date) => date.getTime() === value.date.getTime()) })} />
      <label className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2.5">
        <span className="flex flex-col">
          <span className="text-sm font-medium text-text-primary">
            {row.name.split(" ")[0]} trabaja el {NAMES[picked.day]}
          </span>
          <span className="text-xs text-text-muted">{weekHours(row)} horas esta semana</span>
        </span>
        <Switch checked={day.range !== null} onCheckedChange={toggle} />
      </label>
    </div>
  );
}

export const shiftWeekCompactVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que cabe en un cuadro. Toca uno.",
    items: [
      { id: "hours", label: "Horas", note: "Cuántas trabaja cada día. Es lo que más se compara.", code: "<ShiftWeekCompact cellValue={(day) => day.range ? horas(day) : null} … />", render: () => <Miniature {...MINI}><Week /></Miniature> },
      { id: "start", label: "Entrada", note: "La hora a la que llega, cuando importa quién abre.", code: "<ShiftWeekCompact cellValue={(day) => day.range?.start.slice(0, 2) ?? null} … />", render: () => <Miniature {...MINI}><Week cellValue={(day) => day.range?.start.slice(0, 2) ?? null} /></Miniature> },
      { id: "note", label: "Con un cierre", note: "El día marcado cambia de color y dice su nombre al pasar.", code: '<ShiftWeekCompact dayNote={(date) => esFestivo(date) ? { name: "Cierre", closed: true } : undefined} … />', render: () => <Miniature {...MINI}><Week dayNote={(date) => (date.getDay() === 3 ? { name: "Cierre por inventario", closed: true } : undefined)} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Una fila por persona y un cuadro por día; el cuadro es el botón.",
    render: () => (
      <Pinned className="w-full max-w-md" pins={[{ left: "-2%", top: "47%" }, { left: "74%", top: "-4%" }, { left: "33%", top: "104%" }, { left: "63%", top: "104%" }, { left: "102%", top: "47%" }]}>
        <Week />
      </Pinned>
    ),
    marks: [
      "La persona, con su foto o sus iniciales y su primer nombre.",
      "El día: hoy va resaltado.",
      "El cuadro con el dato del turno. Tocarlo lo abre.",
      "El punto: ese turno se cambió solo ese día.",
      "La raya: ese día no trabaja. También se toca, para darle turno.",
    ],
  },
  cases: {
    items: [
      { id: "one", label: "Una sola persona", note: "En la ficha de un barbero: su semana en una fila.", code: "<ShiftWeekCompact rows={[mateo]} … />", render: () => <Miniature width={380} height={100} scale={0.75}><Week rows={ROWS.slice(0, 1)} /></Miniature> },
      { id: "locked", label: "Solo algunas se editan", note: "Un barbero edita la suya y ve las demás.", code: '<ShiftWeekCompact isDisabled={(row) => row.id !== yo} … />', render: () => <Miniature {...MINI}><Week isDisabled={(row) => row.id !== "mateo"} /></Miniature> },
    ],
  },
  states: {
    items: [
      { id: "normal", label: "Semana normal", render: () => <Miniature {...MINI}><Week /></Miniature> },
      { id: "override", label: "Con un cambio", note: "El punto del jueves de Daniela: solo esa vez.", render: () => <Miniature {...MINI}><Week rows={[rowOf("daniela", "Daniela Osorio", [0, 6], "10:00", "18:00", [3])]} /></Miniature> },
      { id: "off", label: "Sin turnos", note: "Todos en raya: se tocan para empezar.", render: () => <Miniature {...MINI}><Week rows={[rowOf("andres", "Andrés Gómez", [0, 1, 2, 3, 4, 5, 6], "09:00", "18:00")]} /></Miniature> },
    ],
  },
  inAction: { lead: "Darle libre a Daniela el jueves: tocar su cuadro, apagarlo y ver cuántas horas le quedan.", hint: "Toca cualquier cuadro y cambia el turno", render: () => <EditScene /> },
  rules: [
    {
      title: "Cada pieza en su ancho",
      bad: { note: "ShiftWeekGrid en un cajón: las horas no caben y hay que desplazarse.", render: () => <div className="w-72 overflow-hidden rounded-xl border border-border"><Miniature width={380} height={195} scale={0.75}><ShiftWeekGrid days={DAYS} rows={ROWS} today={REF_DAY} /></Miniature></div> },
      good: { note: "La compacta enseña la semana entera en el mismo ancho.", render: () => <Miniature {...MINI}><Week /></Miniature> },
    },
    {
      title: "El cuadro lleva un número, no una frase",
      bad: { note: "El turno completo se corta en un cuadro tan angosto.", render: () => <Miniature {...MINI}><Week cellValue={(day) => (day.range ? `${day.range.start}–${day.range.end}` : null)} /></Miniature> },
      good: { note: "Solo las horas; el detalle va en `cellLabel` y al abrirlo.", render: () => <Miniature {...MINI}><Week /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre los cuadros de una persona, de lunes a domingo, y pasa a la siguiente" },
    { key: "Enter / Espacio", does: "abre el turno del cuadro que tiene el foco" },
  ],
  checks: [
    { id: "label", title: "El cuadro se anuncia entero", detail: "Persona, día y horas: el número solo no dice nada.", code: 'cellLabel={() => "Mateo, lunes: 10 horas"}' },
    { id: "off", title: "El día libre también se toca", detail: "Devuelve `null` y el cuadro pinta la raya, sin dejar de ser un botón.", code: "cellValue={() => null}" },
    { id: "seven", title: "Siempre siete días", detail: "La rejilla está hecha para la semana completa, empezando donde empiece la sucursal.", code: "days={semana}" },
    { id: "note", title: "El cierre no es solo color", detail: "`dayNote` lleva su nombre; dilo también en el texto del cajón.", code: '{ name: "Festivo", closed: true }' },
    { id: "phone", title: "Cabe en 375 px", detail: "El nombre se corta antes que los cuadros.", code: 'title="Mateo Ruiz"' },
  ],
  history: [
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Pasa del calendario al sistema", body: "La semana que pintaba el cajón de horarios pasa al sistema." },
  ],
};
