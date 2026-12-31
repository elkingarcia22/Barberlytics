import * as React from "react";
import type { Locale } from "date-fns";
import { addMonths, startOfMonth } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { keepsMonthOpen } from "./monthRoom";
import { useDaySwipe } from "./useDaySwipe";

export interface MonthPanelProps {
  /** El mismo que el botón de la fecha declara en `aria-controls`. */
  id: string;
  open: boolean;
  date: Date;
  onDateChange: (date: Date) => void;
  onClose: () => void;
  locale: Locale;
}

/**
 * El mes desplegado bajo la fecha. Empuja la agenda hacia abajo en vez de taparla, y sigue abierto al elegir un día
 * para poder mirar varios seguidos: se guarda tocando otra vez la fecha. En una pantalla baja se guarda al elegir.
 */
export function MonthPanel({ id, open, date, onDateChange, onClose, locale }: MonthPanelProps) {
  const [month, setMonth] = React.useState(() => startOfMonth(date));
  const [seenDate, setSeenDate] = React.useState(date);
  // Si la fecha cambia desde fuera (las flechas, «Hoy»), el mes la sigue.
  if (seenDate.getTime() !== date.getTime()) {
    setSeenDate(date);
    setMonth(startOfMonth(date));
  }
  const swipe = useDaySwipe(open, (direction) => setMonth((current) => addMonths(current, direction)));

  return (
    <Collapsible open={open}>
      <CollapsibleContent id={id} className="data-closed:animate-collapsible-up data-open:animate-collapsible-down" data-testid="calendar-month-panel">
        {/* Deslizar aquí pasa de mes; sin frenarlo, la pantalla además pasaría de día. */}
        <div
          onTouchStart={(event) => {
            event.stopPropagation();
            swipe.onTouchStart?.(event);
          }}
          onTouchEnd={(event) => {
            event.stopPropagation();
            swipe.onTouchEnd?.(event);
          }}
        >
          <Calendar
            mode="single"
            required
            locale={locale}
            month={month}
            onMonthChange={setMonth}
            selected={date}
            onSelect={(day) => {
              onDateChange(day);
              if (!keepsMonthOpen(window.innerHeight)) onClose();
            }}
            className="mx-auto w-full max-w-md px-0 pb-2 pt-1 [&_.rdp-month]:gap-1 [&_.rdp-weekday]:h-7 [&_.rdp-weekdays]:mb-0"
          />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
