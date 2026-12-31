import type { TeamFilter } from "@/features/calendar/types";

import type { AgendaFocus } from "./agendaGrid";
import type { AgendaPicks } from "./agendaPicks";

/** Lo que comparten las cuatro vistas: qué día, de quién y qué filtro. Cambiar de vista no pierde nada de eso. */
export interface AgendaViewProps {
  /** «2026-12-22». */
  dateKey: string;
  onDate: (date: Date) => void;
  /** A quién se mira: los que trabajan, todo el equipo o una persona. Es el mismo en las cuatro vistas. */
  scope: TeamFilter;
  onScope: (scope: TeamFilter) => void;
  /** La persona elegida, o `null` si se mira a varias. */
  team: string | null;
  focus: AgendaFocus;
  onFocus: (focus: AgendaFocus) => void;
  picks: AgendaPicks;
  onPicks: (picks: AgendaPicks) => void;
}
