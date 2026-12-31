import { Ban } from "@/icons/glyphs/Ban";
import { Clock } from "@/icons/glyphs/Clock";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Shuffle } from "@/icons/glyphs/Shuffle";
import { UserRound } from "@/icons/glyphs/UserRound";
import type { ScheduleResourceAction } from "@/components/scheduling";
import type { ModelContext } from "./calendarModel";
import type { Barber } from "./types";

/** Lo que se puede hacer con un barbero desde la agenda. Sin la función (el rol no lo permite), la opción no sale. */
export interface BarberMenuHandlers {
  onViewBarber?: (barber: Barber) => void;
  onEditBarber?: (barber: Barber) => void;
  /** El turno de ese barbero ese día, en el drawer del horario. */
  onBarberHours?: (barber: Barber) => void;
  /** Pedir un plan para la cola de un barbero que va con retraso. */
  onReflowBarber?: (barber: Barber) => void;
  onBlockBarber?: (barber: Barber) => void;
}

/** El mismo menú en la cabecera de su columna (Día) y junto a su nombre (Mes). */
export function barberMenuActions(barber: Barber, t: ModelContext["t"], { onViewBarber, onEditBarber, onBarberHours, onReflowBarber, onBlockBarber }: BarberMenuHandlers): ScheduleResourceAction[] {
  return [
    ...(onViewBarber ? [{ id: "view", label: t("calendar.barberMenu.view"), icon: <UserRound className="size-4" />, onSelect: () => onViewBarber(barber) }] : []),
    ...(onEditBarber ? [{ id: "edit", label: t("calendar.barberMenu.edit"), icon: <Pencil className="size-4" />, onSelect: () => onEditBarber(barber) }] : []),
    ...(onBarberHours ? [{ id: "hours", label: t("calendar.barberMenu.hours"), icon: <Clock className="size-4" />, onSelect: () => onBarberHours(barber) }] : []),
    ...(onReflowBarber ? [{ id: "reflow", label: t("calendar.reflow.menu"), icon: <Shuffle className="size-4" />, onSelect: () => onReflowBarber(barber) }] : []),
    ...(onBlockBarber ? [{ id: "block", label: t("calendar.barberMenu.block"), icon: <Ban className="size-4" />, onSelect: () => onBlockBarber(barber) }] : []),
  ];
}
