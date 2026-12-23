import * as React from "react";

export interface Point {
  x: number;
  y: number;
}

/** Lo que una escena le cuenta al escenario: qué está pasando y qué medida se acaba de cumplir. */
export interface StageApi {
  /** El dedo de muestra está haciendo el gesto; se detiene cuando la persona toca. */
  isDemo: boolean;
  takeOver: () => void;
  say: (text: string, fact?: string) => void;
  buzz: () => void;
}

export const StageContext = React.createContext<StageApi>({ isDemo: false, takeOver: () => undefined, say: () => undefined, buzz: () => undefined });

export const useStage = () => React.useContext(StageContext);

export interface GestureHandlers {
  onStart?: (at: Point) => void;
  /** Cuánto se ha movido desde que se apoyó. */
  onMove?: (moved: Point) => void;
  /** Con la velocidad al soltar, en puntos por segundo. */
  onEnd?: (moved: Point, velocity: Point) => void;
  /** Dos dedos de verdad: cuánto se separaron frente a como empezaron. */
  onPinch?: (ratio: number) => void;
  /** Deja la escena como al principio. */
  reset: () => void;
}

/** Un gesto de muestra: dónde se apoya el dedo y por dónde pasa, desde el centro de la pieza. */
export interface DemoGesture {
  from: Point;
  /** Cada tramo, medido desde `from`. Uno que repite el punto anterior es quedarse quieto. */
  path: readonly { to: Point; ms: number }[];
  /** Lo que se espera antes del siguiente. */
  rest?: number;
}

export const ORIGIN: Point = { x: 0, y: 0 };
