const dayNumber = (date: Date) => date.getFullYear() * 10_000 + date.getMonth() * 100 + date.getDate();

/** ¿El día está entre los dos, ambos incluidos? No mira la hora. */
export function isDayAllowed(date: Date, min?: Date, max?: Date): boolean {
  return (!min || dayNumber(date) >= dayNumber(min)) && (!max || dayNumber(date) <= dayNumber(max));
}

/** El día más cercano que se puede elegir. */
export function clampDay(date: Date, min?: Date, max?: Date): Date {
  if (min && dayNumber(date) < dayNumber(min)) return min;
  return max && dayNumber(date) > dayNumber(max) ? max : date;
}
