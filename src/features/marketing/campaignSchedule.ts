/** El día y la hora elegidos como un instante (hora local). */
export function scheduleOf(day: Date | undefined, time: string): Date | null {
  if (!day) return null;
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const at = new Date(day);
  at.setHours(hours, minutes, 0, 0);
  return at;
}

/** Si la hora programada ya pasó: el servidor no la acepta, porque saldría de inmediato. */
export const isPastSchedule = (at: Date | null, now: Date): boolean => at !== null && at.getTime() <= now.getTime();
