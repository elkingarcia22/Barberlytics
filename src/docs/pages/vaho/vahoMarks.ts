/** Las propuestas de icono de Vaho, con la idea detrás de cada una. */

export type VahoMarkId = "espejo" | "volutas" | "uve" | "aliento";

export interface VahoMarkInfo {
  id: VahoMarkId;
  name: string;
  idea: string;
}

export const VAHO_MARKS: readonly VahoMarkInfo[] = [
  { id: "espejo", name: "Espejo empañado", idea: "El espejo de la barbería con el vaho que sube. Lo más literal: se entiende al primer vistazo." },
  { id: "volutas", name: "Tres volutas", idea: "Solo el vapor, en tres trazos que suben a distinto ritmo. Abstracto y muy limpio en tamaños pequeños." },
  { id: "uve", name: "La V que se evapora", idea: "La inicial del nombre, con los brazos que se deshacen en vapor. Funciona como monograma." },
  { id: "aliento", name: "Aliento en el vidrio", idea: "Un círculo empañado con el trazo del dedo que lo limpia. La marca de alguien que estuvo ahí." },
];
