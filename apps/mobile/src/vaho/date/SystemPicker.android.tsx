import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { PickButton } from "./PickButton";
import type { SystemPickerProps } from "./pickerTypes";

/** Android: la pastilla abre el diálogo de Material. Nada cambia hasta «Listo». */
export function SystemPicker(props: SystemPickerProps) {
  const { theme } = useVahoTheme();
  const [open, setOpen] = React.useState(false);
  const { value, initial, min, max, onPick } = props;
  return (
    <>
      <PickButton {...props} onPress={() => setOpen(true)} />
      {open ? (
        <DateTimePicker
          mode="date"
          value={value ?? initial}
          minimumDate={min}
          maximumDate={max}
          accentColor={theme.colors.primary}
          themeVariant={theme.mode}
          positiveButton={{ label: "Listo" }}
          negativeButton={{ label: "Cancelar" }}
          onValueChange={(_, date) => {
            setOpen(false);
            onPick(date);
          }}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
