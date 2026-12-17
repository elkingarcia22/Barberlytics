import type { MockAppointment } from "./seed";

/**
 * Índice de la agenda por `sucursal:AAAA-MM-DD`. Buscar las citas de un día recorría la agenda entera
 * y se pide día por día (semanas de ritmo, seguimiento, métricas): entrar a Clientes pasaba ~1 s en eso.
 *
 * La agenda se reemplaza entera en casi todas las mutaciones (`appointments = appointments.map(…)`) y a
 * veces se le empujan citas: el índice se recuerda junto con el arreglo y su largo, y se rehace solo si
 * cambió alguno de los dos. Así no hace falta tocar a quien escribe en la agenda.
 */
interface DayIndex {
  source: readonly MockAppointment[];
  length: number;
  byDay: Map<string, MockAppointment[]>;
}

let cached: DayIndex | null = null;

const dayKey = (branchId: string, day: string) => `${branchId}:${day}`;

function build(source: readonly MockAppointment[]): DayIndex {
  const byDay = new Map<string, MockAppointment[]>();
  for (const item of source) {
    const key = dayKey(item.branchId, item.start.slice(0, 10));
    const bucket = byDay.get(key);
    if (bucket) bucket.push(item);
    else byDay.set(key, [item]);
  }
  return { source, length: source.length, byDay };
}

function indexOf(source: readonly MockAppointment[]): DayIndex {
  if (!cached || cached.source !== source || cached.length !== source.length) cached = build(source);
  return cached;
}

/** Las citas de un día de una sucursal, en el orden de la agenda. */
export function appointmentsOfDay(source: readonly MockAppointment[], branchId: string, day: string): MockAppointment[] {
  return [...(indexOf(source).byDay.get(dayKey(branchId, day)) ?? [])];
}

/**
 * Suma al índice las citas que se acaban de empujar al final de la agenda, sin rehacerlo. Si el índice
 * no estaba al día antes del empujón, se rehará en la próxima consulta.
 */
export function noteAppended(source: readonly MockAppointment[], added: readonly MockAppointment[]): void {
  if (!cached || cached.source !== source || cached.length !== source.length - added.length) return;
  for (const item of added) {
    const key = dayKey(item.branchId, item.start.slice(0, 10));
    const bucket = cached.byDay.get(key);
    if (bucket) bucket.push(item);
    else cached.byDay.set(key, [item]);
  }
  cached.length = source.length;
}

/** Los días ya generados, como conjunto; se rehace si la lista cambió. */
let seeded: { source: readonly string[]; length: number; keys: Set<string> } | null = null;

export function isSeededDay(seededDays: readonly string[], branchId: string, day: string): boolean {
  if (!seeded || seeded.source !== seededDays || seeded.length !== seededDays.length) {
    seeded = { source: seededDays, length: seededDays.length, keys: new Set(seededDays) };
  }
  return seeded.keys.has(dayKey(branchId, day));
}
