import { View } from "react-native";

import { deltaDirection, deltaToneFor, type DeltaDirection, type DeltaTone } from "@/components/charts/chartMath";
import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useVahoTheme, type ColorName } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { signedNumber } from "./geometry";

/** Lo bueno va en el dorado de la marca, como en la web: el color fuerte queda para lo que está mal. */
const TONE: Readonly<Record<DeltaTone, { box: string; text: string; icon: ColorName }>> = {
  positive: { box: "border-primary/25 bg-primary/10", text: "text-primary-text", icon: "primaryText" },
  caution: { box: "border-status-caution/25 bg-status-caution/15", text: "text-caution-text", icon: "cautionText" },
  warning: { box: "border-status-warning/25 bg-status-warning/15", text: "text-warning-text", icon: "warningText" },
  negative: { box: "border-status-negative/20 bg-status-negative/10", text: "text-destructive-text", icon: "destructiveText" },
  neutral: { box: "border-border/60 bg-surface-muted", text: "text-text-secondary", icon: "textSecondary" },
};
const ICON: Readonly<Record<DeltaDirection, IconName>> = { up: "trendUp", down: "trendDown", flat: "neutral" };
const SPOKEN: Readonly<Record<DeltaTone, string>> = { positive: "va bien", caution: "bajó un poco", warning: "ojo", negative: "va mal", neutral: "sin cambio" };

export interface DeltaPillProps {
  /** La variación con signo, en la unidad que trae el dato. */
  value: number;
  /** Con su unidad: «+3,2 %». Sin él, el número con signo. */
  label?: string;
  /** Cuando el signo no basta: una cancelación que sube es mala. */
  tone?: DeltaTone;
}

export const deltaTone = ({ value, tone }: DeltaPillProps): DeltaTone => tone ?? deltaToneFor(deltaDirection(value));

/** Lo que dice el lector: «+12 %, va bien». El color y la flecha no se oyen. */
export const deltaSpoken = (delta: DeltaPillProps): string => `${delta.label ?? signedNumber(delta.value)}, ${SPOKEN[deltaTone(delta)]}`;

/** DeltaPill: cuánto cambió la cifra frente al periodo anterior. La misma regla que en la web. */
export function DeltaPill(props: DeltaPillProps) {
  const { theme } = useVahoTheme();
  const style = TONE[deltaTone(props)];
  return (
    <View accessible accessibilityLabel={deltaSpoken(props)} className={cn("flex-row items-center gap-1 self-start rounded-full border px-2 py-0.5", style.box)}>
      <ThemaIcon name={ICON[deltaDirection(props.value)]} size="xs" color={theme.colors[style.icon]} />
      <Text size="xs" weight="semibold" tabular maxScale={MAX_SCALE.chrome} className={style.text}>
        {props.label ?? signedNumber(props.value)}
      </Text>
    </View>
  );
}
