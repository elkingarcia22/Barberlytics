const dayNumber = (date: Date) => date.getFullYear() * 10_000 + date.getMonth() * 100 + date.getDate();

/** ¿El día está entre los dos, ambos incluidos? No mira la hora. */
export function isDayAllowed(date: Date, min?: Date, max?: Date): boolean {
  return (!min || dayNumber(date) >= dayNumber(min)) && (!max || dayNumber(date) <= dayNumber(max));
}

/**
 * Los límites para el selector de iOS, a días enteros. Swift arma el rango con `min...max` y cierra la app
 * si `min` queda después: pasa con dos horas del mismo día. Si ni los días cuadran, sin el máximo.
 */
export function systemRange(min?: Date, max?: Date): { start?: Date; end?: Date } | undefined {
  if (!min && !max) return undefined;
  const start = min && new Date(min.getFullYear(), min.getMonth(), min.getDate());
  const end = max && new Date(max.getFullYear(), max.getMonth(), max.getDate(), 23, 59, 59);
  return start && end && start > end ? { start } : { start, end };
}

/** El día más cercano que se puede elegir. */
export function clampDay(date: Date, min?: Date, max?: Date): Date {
  if (min && dayNumber(date) < dayNumber(min)) return min;
  return max && dayNumber(date) > dayNumber(max) ? max : date;
}
