import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { SystemCalendar } from "./SystemCalendar";

/**
 * PeriodStepper (ola E): el periodo al centro, las flechas a los lados y «Hoy» cuando no se mira hoy.
 * Con `picker`, tocar el periodo abre el calendario del sistema; con `picker.panel`, solo avisa y el mes lo pinta
 * quien monta, debajo de toda la fila. Para pasar también deslizando, envuelve
 * el contenido de debajo con `PeriodSwipe`.
 */
export interface PeriodStepperProps {
  /** El periodo ya escrito: «Mié 25 nov», «24 – 30 nov». */
  label: string;
  /** Lo que dice el lector al moverse, si el rótulo va abreviado. */
  spokenLabel?: string;
  caption?: string;
  /** Una marca junto al periodo: festivo, día pesado. */
  badge?: React.ReactNode;
  onStep: (direction: 1 | -1) => void;
  previousLabel: string;
  nextLabel: string;
  nextDisabled?: boolean;
  /** Solo cuando no se está mirando hoy. */
  today?: { label: string; onSelect: () => void };
  picker?: { selected: Date; onSelect: (date: Date) => void; "aria-label": string; minDate?: Date; maxDate?: Date; panel?: { open: boolean; onOpenChange: (open: boolean) => void } };
}

export function PeriodStepper({ label, spokenLabel = label, caption, badge, onStep, previousLabel, nextLabel, nextDisabled = false, today, picker }: PeriodStepperProps) {
  const [ownOpen, setOwnOpen] = React.useState(false);
  const panel = picker?.panel;
  const open = panel?.open ?? ownOpen;
  const setOpen = panel?.onOpenChange ?? setOwnOpen;
  // El cambio puede venir de deslizar: sin ver la pantalla no se nota si no se dice.
  const spoken = React.useRef(spokenLabel);
  React.useEffect(() => {
    if (spoken.current === spokenLabel) return;
    spoken.current = spokenLabel;
    AccessibilityInfo.announceForAccessibility(spokenLabel);
  }, [spokenLabel]);

  const step = (direction: 1 | -1) => {
    haptic("selection");
    onStep(direction);
  };
  const period = (
    <View className="items-center">
      {caption ? (
        <Text size="xs" tone="muted" className="text-center">
          {caption}
        </Text>
      ) : null}
      <View className="flex-row items-center gap-1.5">
        <Text size={panel ? "sm" : undefined} weight="semibold" className="shrink text-center" numberOfLines={2}>
          {label}
        </Text>
        {badge}
        {picker ? (
          <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
            <ThemaIcon name="chevronDown" size="xs" tone="muted" />
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-1">
        <Button variant="ghost" size="icon" aria-label={previousLabel} onPress={() => step(-1)}>
          <ThemaIcon name="chevronLeft" />
        </Button>
        {picker ? (
          <VahoPressable
            onPress={() => setOpen(!open)}
            accessibilityRole="button"
            accessibilityLabel={`${label}. ${picker["aria-label"]}`}
            accessibilityState={{ expanded: open }}
            pressedClassName="active:bg-muted"
            className="min-h-11 flex-1 items-center justify-center rounded-lg"
          >
            {period}
          </VahoPressable>
        ) : (
          <View className="min-h-11 flex-1 items-center justify-center">{period}</View>
        )}
        <Button variant="ghost" size="icon" aria-label={nextLabel} disabled={nextDisabled} onPress={() => step(1)}>
          <ThemaIcon name="chevronRight" />
        </Button>
        {today ? (
          <Button variant="outline" size="sm" onPress={today.onSelect}>
            {today.label}
          </Button>
        ) : null}
      </View>
      {picker && !panel && open ? <SystemCalendar value={picker.selected} min={picker.minDate} max={picker.maxDate} onPick={picker.onSelect} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}
