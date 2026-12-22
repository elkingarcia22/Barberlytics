import * as React from "react";

import { fromIsoDate, toIsoDate } from "@/components/date/periodRange";

import { PickButton } from "./PickButton";
import type { SystemPickerProps } from "./pickerTypes";

/** Web (Expo web y la doc): el campo del navegador, transparente, sobre la pastilla. */
export function SystemPicker(props: SystemPickerProps) {
  const { value, min, max, onPick, label, disabled } = props;
  return (
    <PickButton {...props}>
      {React.createElement("input", {
        type: "date",
        "aria-label": label,
        disabled,
        value: value ? toIsoDate(value) : "",
        min: min ? toIsoDate(min) : undefined,
        max: max ? toIsoDate(max) : undefined,
        onClick: (event: { currentTarget: { showPicker?: () => void } }) => event.currentTarget.showPicker?.(),
        onChange: (event: { target: { value: string } }) => {
          const picked = fromIsoDate(event.target.value);
          if (picked) onPick(picked);
        },
        style: { position: "absolute", inset: 0, width: "100%", opacity: 0, cursor: "pointer" },
      })}
    </PickButton>
  );
}
