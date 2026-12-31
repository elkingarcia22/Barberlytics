import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";

/** El botón de filtros solo con su icono, para una fila de acciones. Con algo puesto lleva un punto. */
export function FilterIconButton({ label, isOn, onPress, className }: { label: string; isOn: boolean; onPress?: () => void; className?: string }) {
  return (
    <View>
      <Button variant="outline" size="icon" className={className} aria-label={label} onPress={onPress}>
        <ThemaIcon name="filter" />
      </Button>
      {isOn ? <View pointerEvents="none" className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-background bg-primary" /> : null}
    </View>
  );
}
