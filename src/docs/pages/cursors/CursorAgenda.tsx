import * as React from "react";
import { ResourceDayGrid, findConflicts, type ScheduleDrop, type ScheduleEvent, type ScheduleResource } from "@/components/scheduling";
import { Text } from "@/components/typography";

const at = (hour: number, minute = 0) => new Date(2026, 8, 25, hour, minute);
const DAY = at(0);
const NO_NOW = new Date(2000, 0, 1);

const BARBERS: readonly ScheduleResource[] = [
  { id: "andres", name: "Andrés Gómez", workingHours: [{ start: "09:00", end: "14:00" }] },
  { id: "julian", name: "Julián Mora", workingHours: [{ start: "09:00", end: "14:00" }] },
];

const START: readonly ScheduleEvent[] = [
  { id: "cobrada", resourceId: "andres", start: at(9), end: at(10), title: "Carlos Rojas", subtitle: "Cobrada: solo se abre", locked: true },
  { id: "libre", resourceId: "andres", start: at(11), end: at(12), title: "Mateo Díaz", subtitle: "Arrástrala o estírala" },
  { id: "otra", resourceId: "julian", start: at(9, 30), end: at(10, 30), title: "Samuel Ortiz", subtitle: "Arrástrala o estírala" },
  { id: "reacomodo", resourceId: "julian", start: at(11, 30), end: at(12, 30), title: "Felipe Castro", note: "Se corre 30 min", ghost: true, intent: "tidy", locked: true },
];

/** La agenda de verdad, pequeña: cada zona enseña su puntero y abajo se dice qué pasó. */
export function CursorAgenda() {
  const [events, setEvents] = React.useState(START);
  const [last, setLast] = React.useState("Pasa por un espacio libre, por una cita y por su borde de abajo.");
  const place = (event: ScheduleEvent, drop: ScheduleDrop, message: string) => {
    setEvents((current) => current.map((item) => (item.id === event.id ? { ...item, ...drop } : item)));
    setLast(message);
  };
  return (
    <div className="flex flex-col gap-3">
      <ResourceDayGrid
        date={DAY}
        resources={BARBERS}
        events={events}
        now={NO_NOW}
        startHour={9}
        endHour={14}
        slotHeight={42}
        height="32rem"
        onSlotClick={() => setLast("Tijeras: se abre una cita nueva en ese espacio.")}
        onEventClick={(event) => setLast(event.ghost ? "Peine: se acepta el reacomodo." : `Se abre la cita de ${event.title}.`)}
        onEventMove={(event, drop) => place(event, drop, `${event.title} cambió de sitio.`)}
        onEventResize={(event, drop) => place(event, drop, `${event.title} cambió de duración.`)}
        validateDrop={(event, drop) => {
          const clash = findConflicts(events.filter((item) => !item.ghost), drop.resourceId, drop.start, drop.end, event.id)[0];
          return clash ? `Se pisa con ${clash.title}` : null;
        }}
        onDropRejected={(_event, _drop, reason) => setLast(`Prohibido: ${reason}. La cita vuelve a su sitio.`)}
      />
      <Text size="sm" tone="secondary" role="status">
        {last}
      </Text>
    </div>
  );
}
