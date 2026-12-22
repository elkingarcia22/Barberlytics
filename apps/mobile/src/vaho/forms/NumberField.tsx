import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { useField } from "./Field";
import { Input } from "./Input";

/**
 * NumberField: precios, minutos, comisiones (ola C). Campo con teclado numérico y − y + de 44 pt a
 * los lados: casi siempre se cambia de a un paso. Mantener pulsado repite y acelera. Para el lector
 * es ajustable: deslizar arriba o abajo suma o resta.
 */
export interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: string;
  suffix?: string;
  /** La unidad del paso para el lector: «minutos» → «Sumar 5 minutos». */
  unit?: string;
  disabled?: boolean;
  readOnly?: boolean;
  stepper?: "sides" | "none";
  repeatOnHold?: boolean;
  "aria-label"?: string;
  className?: string;
}

const REPEAT_DELAY_MS = 400;
const REPEAT_EVERY_MS = 90;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toText(value: number | null, precision: number): string {
  return value === null ? "" : value.toFixed(precision).replace(".", ",");
}

/** La coma de Colombia y España: «12,5» y «12.5» valen igual. */
function parse(text: string): number | null {
  const clean = text.replace(/\s/g, "").replace(",", ".");
  if (clean === "" || clean === "-") return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

export function NumberField({
  value: valueProp,
  defaultValue,
  onValueChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  precision = 0,
  prefix,
  suffix,
  unit,
  disabled: disabledProp,
  readOnly = false,
  stepper = "sides",
  repeatOnHold = true,
  "aria-label": ariaLabel,
  className,
}: NumberFieldProps) {
  const field = useField();
  const disabled = disabledProp ?? field?.disabled ?? false;
  const [own, setOwn] = React.useState<number | null>(defaultValue ?? null);
  const value = valueProp === undefined ? own : valueProp;
  const [text, setText] = React.useState(toText(value, precision));
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Lo que llega de fuera se refleja, salvo mientras se escribe algo que da el mismo número.
  React.useEffect(() => {
    if (parse(text) !== value) setText(toText(value, precision));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, precision]);

  const commit = (next: number | null) => {
    if (valueProp === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const stepBy = (direction: 1 | -1) => {
    const base = valueRef.current ?? (Number.isFinite(min) ? min : 0);
    const next = clamp(Number((base + direction * step).toFixed(precision)), min, max);
    if (next === valueRef.current) {
      haptic("warning");
      return false;
    }
    haptic("selection");
    valueRef.current = next;
    commit(next);
    setText(toText(next, precision));
    return true;
  };

  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopRepeat = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const startRepeat = (direction: 1 | -1) => {
    if (!repeatOnHold) return;
    const tick = (wait: number) => {
      timer.current = setTimeout(() => {
        if (stepBy(direction)) tick(Math.max(40, wait * 0.85));
      }, wait);
    };
    tick(REPEAT_DELAY_MS);
  };
  React.useEffect(() => stopRepeat, []);

  const atMin = value !== null && value <= min;
  const atMax = value !== null && value >= max;
  const stepLabel = `${step}${unit ? ` ${unit}` : ""}`;
  const editable = !disabled && !readOnly;

  const button = (direction: 1 | -1) => (
    <VahoPressable
      onPress={() => stepBy(direction)}
      onLongPress={() => startRepeat(direction)}
      onPressOut={stopRepeat}
      delayLongPress={REPEAT_DELAY_MS}
      disabled={!editable || (direction === 1 ? atMax : atMin)}
      accessibilityRole="button"
      accessibilityLabel={`${direction === 1 ? "Sumar" : "Restar"} ${stepLabel}`}
      style={{ width: TOUCH_TARGET, height: TOUCH_TARGET }}
      pressedClassName="active:bg-muted"
      className={cn("items-center justify-center rounded-xl border border-input bg-surface", (!editable || (direction === 1 ? atMax : atMin)) && "opacity-40")}
    >
      {/* − y + dibujados con dos trazos: el registro de iconos no tiene «menos» y así miden igual. */}
      <View className="h-0.5 w-3.5 rounded-full bg-text-primary" />
      {direction === 1 ? <View className="absolute h-3.5 w-0.5 rounded-full bg-text-primary" /> : null}
    </VahoPressable>
  );

  return (
    <View
      className={cn("flex-row items-center gap-2", className)}
      accessible={false}
    >
      {stepper === "sides" ? button(-1) : null}
      <View className="flex-1">
        <Input
          value={text}
          onChangeText={(next) => {
            setText(next);
            commit(parse(next));
          }}
          onBlur={() => {
            const parsed = parse(text);
            const fixed = parsed === null ? null : clamp(Number(parsed.toFixed(precision)), min, max);
            if (fixed !== parsed) commit(fixed);
            setText(toText(fixed, precision));
          }}
          inputMode={precision > 0 ? "decimal" : "numeric"}
          disabled={disabled}
          readOnly={readOnly}
          leading={prefix ? <Text tone="muted">{prefix}</Text> : undefined}
          accessibilityLabel={ariaLabel ?? field?.label}
          accessibilityRole="adjustable"
          accessibilityValue={{ text: `${text || "vacío"}${suffix ? ` ${suffix}` : ""}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => stepBy(event.nativeEvent.actionName === "increment" ? 1 : -1)}
          className="tabular-nums"
        />
        {suffix ? (
          <View pointerEvents="none" className="absolute bottom-0 right-3 top-0 justify-center">
            <Text tone="muted">{suffix}</Text>
          </View>
        ) : null}
      </View>
      {stepper === "sides" ? button(1) : null}
    </View>
  );
}
