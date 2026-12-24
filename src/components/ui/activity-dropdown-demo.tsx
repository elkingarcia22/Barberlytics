import { Award } from "@/icons/glyphs/Award";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { ClipboardCheck } from "@/icons/glyphs/ClipboardCheck";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { ActivityDropdown, type ActivityItem } from "@/components/ui/activity-dropdown";

/** Actividad de ejemplo de una barbería. */
const ACTIVIDAD: ActivityItem[] = [
  { id: "mensaje", icon: <MessageCircle />, tone: "primary", title: "Mensaje nuevo", description: "Santiago Pérez preguntó por su cita del sábado.", time: "Justo ahora" },
  { id: "insignia", icon: <Award />, tone: "positive", title: "Reseña nueva", description: "Andrés Gómez calificó su visita con 5 de 5.", time: "Hace 2 min" },
  { id: "sesion", icon: <CalendarClock />, tone: "warning", title: "Cita en 30 minutos", description: "Julián Ríos · Fade con Mateo.", time: "Hace 3 h" },
  { id: "tarea", icon: <ClipboardCheck />, title: "Nómina por aprobar", description: "La semana del 8 al 14 de diciembre está lista.", time: "Ayer" },
];

export default function ActivityDropdownDemo() {
  return <ActivityDropdown items={ACTIVIDAD} />;
}
