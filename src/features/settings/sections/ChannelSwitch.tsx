import * as React from "react";
import { Switch } from "@/components/ui/switch";

interface ChannelSwitchProps {
  label: string;
  /** Nombre completo cuando el canal solo no dice de qué es: «Recordatorio 2 por SMS». */
  ariaLabel?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/** Un canal encendido o apagado, con su nombre al lado. */
export function ChannelSwitch({ label, ariaLabel, checked, onCheckedChange }: ChannelSwitchProps) {
  const id = React.useId();
  return (
    <span className="flex items-center gap-2">
      <Switch id={id} aria-label={ariaLabel} checked={checked} onCheckedChange={onCheckedChange} />
      <label htmlFor={id} className="text-ui text-text-secondary">
        {label}
      </label>
    </span>
  );
}
