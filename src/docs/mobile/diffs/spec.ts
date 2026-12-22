/**
 * La ficha móvil de cada pieza, con la misma forma en todas: siete aspectos fijos, en el mismo orden,
 * y las referencias de otros sistemas de diseño que sostienen la decisión. Sale de una investigación
 * por pieza (`docs/movil/piezas/<id>.md`). `spec.test.ts` exige las siete filas, las referencias y el
 * archivo de investigación; la voz (`scripts/lib/voice.mjs`) vale para cada celda.
 */
export const ASPECTS = [
  { id: "medidas", label: "Medidas", hint: "Alto, ancho, letra, radio y área táctil." },
  { id: "tocar", label: "Al tocar", hint: "Puntero y teclado frente al dedo: clic, pulsar, mantener, gestos, haptic." },
  { id: "estados", label: "Estados", hint: "Qué estados tiene cada una y cuáles no existen en la otra." },
  { id: "disposicion", label: "Disposición", hint: "Cómo se acomoda: en fila, apilada, en una hoja, en pantalla propia." },
  { id: "lector", label: "Lector de pantalla", hint: "Nombre, rol y anuncios: aria frente a accessibilityLabel y Role." },
  { id: "soloApp", label: "Solo en la app", hint: "Lo que solo tiene la app y por qué." },
  { id: "soloWeb", label: "Solo en la web", hint: "Lo que solo tiene la web y por qué." },
] as const;

export type AspectId = (typeof ASPECTS)[number]["id"];

export interface AspectText {
  /** En una frase con punto; `código` entre comillas invertidas. */
  web: string;
  app: string;
}

export interface Reference {
  /** «Apple HIG», «Material 3», «Polaris», «Atlassian»… */
  system: string;
  /** Cómo lo resuelve, en una frase. */
  how: string;
  url: string;
}

export interface PieceSpec {
  aspects: Readonly<Record<AspectId, AspectText>>;
  /** Tres como mínimo: Apple, Material y al menos otro sistema. */
  references: readonly Reference[];
}

export type PieceSpecs = Readonly<Record<string, PieceSpec>>;
