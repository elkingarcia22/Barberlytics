import type { IconName } from "@/icons";
import type { HapticMoment } from "@/lib/haptics/haptics";

/** Cómo se nombra cada momento y la escena que lo explica; el patrón sale de `src/lib/haptics`. */
export const MOMENT_LABEL: Readonly<Record<HapticMoment, string>> = {
  success: "Éxito",
  warning: "Aviso",
  error: "Error",
  selection: "Selección",
  tap: "Toque",
  press: "Pulsación",
};

export interface HapticScene {
  moment: HapticMoment;
  icon: IconName;
  /** Lo que se ve en la pantalla en ese momento: la vibración solo lo acompaña. */
  screen: string;
  when: string;
  never: string;
}

export const HAPTIC_SCENES: readonly HapticScene[] = [
  { moment: "success", icon: "check", screen: "Cobro hecho", when: "Al terminar algo que la persona esperaba: una cita creada, un cobro.", never: "En cada guardado automático." },
  { moment: "warning", icon: "warning", screen: "Ya hay una cita a esa hora", when: "Cuando hay que mirar algo antes de seguir.", never: "Para llamar la atención sobre una novedad." },
  { moment: "error", icon: "error", screen: "No se pudo cobrar", when: "Cuando algo falló y hay que hacer algo.", never: "Mientras la persona todavía escribe." },
  { moment: "selection", icon: "sliders", screen: "Martes 23", when: "Al cambiar de opción: un día, un chip, un punto de la gráfica.", never: "Al desplazarse por una lista." },
  { moment: "tap", icon: "pointer", screen: "Marcado", when: "Un toque leve que cambia algo en su sitio.", never: "En todos los botones: por defecto no vibran." },
  { moment: "press", icon: "appointment", screen: "Cita en el aire", when: "Al reconocer que mantienes el dedo: ya puedes arrastrar.", never: "Sin que nada se levante en la pantalla." },
];

/** Los tramos de un patrón de `navigator.vibrate`: vibra, calla, vibra… */
export function patternSegments(pattern: readonly number[]): readonly { ms: number; on: boolean; at: number }[] {
  return pattern.map((ms, index) => ({ ms, on: index % 2 === 0, at: pattern.slice(0, index).reduce((sum, value) => sum + value, 0) }));
}
