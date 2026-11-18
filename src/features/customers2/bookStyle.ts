import * as React from "react";
import { CalendarClock, CircleCheck, Hourglass, Sprout, TrendingDown, UserX, type LucideIcon } from "lucide-react";
import type { Badge } from "@/components/ui/badge";
import type { BookBarber, BookConditionKind } from "./types";

/** El color y el icono de cada condición, y el nombre de cada barbero: lo que comparten la lista, el vistazo y la ficha. */

export type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

export const CONDITION_STYLE: Readonly<Record<BookConditionKind, { icon: LucideIcon; variant: BadgeVariant }>> = {
  learning: { icon: Sprout, variant: "neutral" },
  onRhythm: { icon: CircleCheck, variant: "positive" },
  due: { icon: CalendarClock, variant: "info" },
  late: { icon: Hourglass, variant: "warning" },
  slipping: { icon: TrendingDown, variant: "warning" },
  lost: { icon: UserX, variant: "negative" },
};

/** El nombre de cada barbero por su id, para decir de quién es la relación sin pedirlo otra vez. */
export function useBarberNames(barbers: readonly BookBarber[]): (id: string | null) => string | null {
  const names = React.useMemo(() => new Map(barbers.map((barber) => [barber.id, barber.name])), [barbers]);
  return React.useCallback((id: string | null) => (id === null ? null : (names.get(id) ?? null)), [names]);
}
