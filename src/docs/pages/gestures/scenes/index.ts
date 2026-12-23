import type { ComponentType } from "react";
import type { GestureId } from "../gesturesData";
import { MoveAppointmentScene, ReorderScene } from "./LiftScenes";
import { HoldScene, RepeatScene, TapScene } from "./PressScenes";
import { PullScene, SheetScene, ZoomScene } from "./PullScenes";
import { PeriodScene, ScrubScene, SwipeRowScene } from "./SwipeScenes";

/** Una escena por gesto, con lo mínimo que hace falta para verlo: una fila, un día, una cifra. */
export const GESTURE_SCENES: Readonly<Record<GestureId, ComponentType>> = {
  tocar: TapScene,
  mantener: HoldScene,
  "deslizar-fila": SwipeRowScene,
  "cambiar-periodo": PeriodScene,
  reordenar: ReorderScene,
  "bajar-hoja": SheetScene,
  ampliar: ZoomScene,
  "recorrer-grafica": ScrubScene,
  "mover-cita": MoveAppointmentScene,
  repetir: RepeatScene,
  actualizar: PullScene,
};
