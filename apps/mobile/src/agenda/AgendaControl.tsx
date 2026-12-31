import * as React from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";

import { keepsMonthOpen } from "@/features/calendar/compact/monthRoom";
import type { RailAction } from "~/vaho/actions";
import { actionGroups } from "~/vaho/actions/actionGroups";
import { useActionsSheet } from "~/vaho/actions/actionsSheetStore";
import { PeriodStepper, type PeriodStepperProps } from "~/vaho/date";
import { MonthGrid } from "~/vaho/date/MonthGrid";
import { FilterIconButton } from "~/vaho/filters/FilterIconButton";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text, useFontScale } from "~/vaho/typography";

const FADE_MS = 180;
/** Por debajo de este ancho, contando la letra grande, los botones bajan a su línea: junto a la fecha la cortarían. */
const ROOM_FOR_TOOLS = 350;

export interface AgendaControlProps extends PeriodStepperProps {
  /** Todas las de la agenda. Filtros y ajustes tienen su botón; la principal va en el botón redondo y lo demás en «Más acciones». */
  actions: readonly RailAction[];
}

/**
 * La fila de control de la agenda: la fecha y, a su lado, «Filtros», «Ajustes de la vista» (empieza por la vista) y «Más acciones»
 * (buscar, bloquear, ausencias…). Debajo, el resumen de lo que se mira y «Hoy». Tocar la fecha despliega el mes debajo,
 * que empuja la agenda y sigue abierto al elegir un día; se guarda tocándola otra vez (en una pantalla baja, al elegir). Igual que en la web chica.
 */
export function AgendaControl({ actions, picker, caption, today, ...stepper }: AgendaControlProps) {
  const [monthOpen, setMonthOpen] = React.useState(false);
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const scale = useFontScale();
  const filters = actions.find((action) => action.id === "filters");
  const settings = actions.find((action) => action.id === "settings");
  const rest = actions.filter((action) => action !== filters && action !== settings);
  const more = "Más acciones";
  const open = useActionsSheet({ title: more, actions: rest });
  const count = actionGroups(rest).reduce((sum, group) => sum + group.actions.length, 0);
  const isTight = width / scale < ROOM_FOR_TOOLS;

  const tools = (
    <View className="flex-row gap-1">
      {filters ? (
        <FilterIconButton className="rounded-full" label={filters.value ? `${filters.label}, ${filters.value}` : filters.label} isOn={Boolean(filters.value)} onPress={filters.onSelect} />
      ) : null}
      {settings ? (
        <Button variant="outline" size="icon" className="rounded-full" aria-label={settings.label} onPress={settings.onSelect}>
          <ThemaIcon name="sliders" />
        </Button>
      ) : null}
      <Button variant="outline" size="icon" className="rounded-full" aria-label={more} onPress={() => open({ rows: String(Math.ceil(count * scale)) })}>
        <ThemaIcon name="more" />
      </Button>
    </View>
  );
  return (
    <View className="gap-1">
      <View className="flex-row items-center">
        <View className="flex-1">
          <PeriodStepper {...stepper} picker={picker && { ...picker, panel: { open: monthOpen, onOpenChange: setMonthOpen } }} />
        </View>
        {isTight ? null : tools}
      </View>
      {caption || today || isTight ? (
        // Siempre el mismo alto, con «Hoy» o sin él: la agenda no salta al pasar de día.
        <View className="min-h-9 flex-row flex-wrap items-center gap-2">
          <Text size="xs" tone="muted" className="flex-1">
            {caption ?? ""}
          </Text>
          {today ? (
            <Button variant="outline" size="sm" onPress={today.onSelect}>
              {today.label}
            </Button>
          ) : null}
          {isTight ? tools : null}
        </View>
      ) : null}
      {picker && monthOpen ? (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(FADE_MS)}>
          <MonthGrid
            stretch
            value={picker.selected}
            initial={picker.selected}
            min={picker.minDate}
            max={picker.maxDate}
            onPick={(day) => {
              picker.onSelect(day);
              if (!keepsMonthOpen(height)) setMonthOpen(false);
            }}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}
