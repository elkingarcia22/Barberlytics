/** La clientela de las demos de los patrones: siempre la misma, para que una página se lea junto a otra. */
export type Rhythm = "onTime" | "late" | "lost";

export interface DemoClient {
  id: string;
  name: string;
  barber: string;
  days: number;
  perYear: number;
  rhythm: Rhythm;
}

const BARBERS = ["Mateo Ruiz", "Daniela Osorio", "Camilo Peña"] as const;
const NAMES = ["Andrés Gómez", "Julián Mora", "Carlos Rojas", "Santiago Pérez", "Felipe Moreno", "Nicolás Herrera", "Daniel Vargas", "Tomás Mejía", "Camilo Ortiz", "David Salazar", "Sebastián Castro", "Alejandro Ríos"] as const;
const DAYS = [12, 47, 96, 8, 52, 19, 41, 110, 23, 5, 61, 15] as const;

const rhythmOf = (days: number): Rhythm => (days > 90 ? "lost" : days > 35 ? "late" : "onTime");

export const CLIENTS: readonly DemoClient[] = NAMES.map((name, index) => ({
  id: `c${index + 1}`,
  name,
  barber: BARBERS[index % BARBERS.length],
  days: DAYS[index],
  perYear: 360_000 + ((index * 7) % 5) * 90_000,
  rhythm: rhythmOf(DAYS[index]),
}));

export const BARBER_OPTIONS = BARBERS.map((name) => ({ value: name, label: name }));
export const RHYTHM_LABEL: Readonly<Record<Rhythm, string>> = { onTime: "Al día", late: "Van tarde", lost: "Se perdieron" };

export const money = (value: number): string => `$${value.toLocaleString("es-CO")}`;
export const initials = (name: string): string =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
