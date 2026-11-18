/**
 * Lo que el motor de clientes lee y lo que devuelve (docs/CLIENTES_REDISENO.md §3). Sin Zod ni React:
 * lo usan igual la app y el servidor de prueba.
 */

/** Si pidió barbero: lo pidió por nombre, no le importó, o no se sabe (importado o histórico). */
export type VisitPreference = "requested" | "none" | "unknown";

/** Una visita cuenta solo `completed` (cobrada); `booked` es una cita por delante, no una visita. */
export type VisitStatus = "completed" | "cancelled" | "noShow" | "booked";

export interface EngineVisit {
  /** Inicio de la cita, ISO. */
  start: string;
  status: VisitStatus;
  preference: VisitPreference;
  /** El barbero que pidió; distinto de `barberId` cuando otro lo cubrió. */
  requestedBarberId: string | null;
  /** El barbero que lo atendió. */
  barberId: string | null;
  walkIn: boolean;
}

/** Cuántas veces vino: 0 todavía no, 1 nuevo, 2 retenido, 3–5 recurrente, 6 o más VIP. */
export type ClientStage = "none" | "new" | "retained" | "repeat" | "vip";

/** Cómo va contra su propio ritmo. `learning`: menos de tres visitas y menos de 45 días. */
export type ConditionKind = "learning" | "onRhythm" | "due" | "late" | "slipping" | "lost";

export interface ClientCondition {
  kind: ConditionKind;
  /** Cuándo se le esperaba de vuelta: su última visita más su ritmo (o 45 días si aún no lo tiene). */
  expectedAt: string;
}

export interface ClientRelationship {
  /** De la barbería, o de un barbero que se la ganó. */
  kind: "shop" | "barber";
  barberId: string | null;
  /** Desde qué visita es suyo. */
  since: string | null;
}

export interface NextAppointment {
  start: string;
  barberId: string | null;
  /** Ese barbero lo atendería por primera (o segunda) vez: cambia la comisión y la conversación. */
  newToBarber: boolean;
}

export interface ClientState {
  stage: ClientStage;
  completedVisits: number;
  cancellations: number;
  noShows: number;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  /** Días entre visitas; `null` hasta la tercera. */
  rhythmDays: number | null;
  condition: ClientCondition | null;
  relationship: ClientRelationship;
  /** Volvió después de estar perdido: la fecha de esa vuelta. */
  wonBackAt: string | null;
  nextAppointment: NextAppointment | null;
}
