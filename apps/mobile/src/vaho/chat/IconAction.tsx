import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";

const SIZE = 36;

/** Un botón de icono de una respuesta: se ve de 36 y se toca en 44. `pressed` en los que se quedan marcados. */
export function IconAction({ name, label, pressed, onPress }: { name: IconName; label: string; pressed?: boolean; onPress: () => void }) {
  return (
    <VahoPressable
      role="button"
      accessibilityLabel={label}
      aria-pressed={pressed}
      accessibilityState={pressed === undefined ? undefined : { selected: pressed }}
      visualSize={{ height: SIZE }}
      onPress={onPress}
      className={`size-9 items-center justify-center rounded-full ${pressed ? "bg-primary/10" : ""}`}
      pressedClassName="active:bg-muted"
    >
      <ThemaIcon name={name} size="sm" tone={pressed ? "primary" : "muted"} />
    </VahoPressable>
  );
}
