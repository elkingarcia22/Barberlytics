/** Porcentaje entero de una parte, 0 sin base. */
export const pct = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);
