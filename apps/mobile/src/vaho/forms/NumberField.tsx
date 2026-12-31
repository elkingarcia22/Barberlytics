import * as React from "react";
import { View } from "react-native";

import { parseNumber } from "@/lib/number/parseNumber";

import { haptic } from "~/vaho/haptics/haptics";
import { TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { useLatest } from "~/vaho/useLatest";
import { cn } from "~/vaho/utils";
import { useField } from "./Field";
import { Input } from "./Input";

/**
 * NumberField: precios, minutos, comisiones (ola C). Campo con teclado numérico y − y + de 44 pt a
 * los lados: casi siempre se cambia de a un paso. Mantener pulsado repite y acelera. Para el lector
 * es ajustable: deslizar arriba o abajo suma o resta. Lo que entrega está siempre entre `min` y `max`: pasarse
 * del máximo se corrige al momento; quedarse corto, al salir, porque puede faltar una cifra.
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

/** Cuánto hay que mantener para que empiece, y cada cuánto avanza después. */
const REPEAT_DELAY_MS = 400;
const REPEAT_EVERY_MS = 90;

const STEP_ACTIONS = [{ name: "increment" }, { name: "decrement" }];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toText(value: number | null, precision: number): string {
  return value === null ? "" : value.toFixed(precision).replace(".", ",");
}

interface StepButtonProps {
  sign: "minus" | "plus";
  label: string;
  disabled: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onPressOut: () => void;
}

function StepButton({ sign, label, disabled, onPress, onLongPress, onPressOut }: StepButtonProps) {
  return (
    <VahoPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      delayLongPress={REPEAT_DELAY_MS}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ width: TOUCH_TARGET, height: TOUCH_TARGET }}
      pressedClassName="active:bg-muted"
      className={cn("items-center justify-center rounded-xl border border-input bg-surface", disabled && "opacity-40")}
    >
      {/* − y + dibujados con dos trazos: el registro de iconos no tiene «menos» y así miden igual. */}
      <View className="h-0.5 w-3.5 rounded-full bg-text-primary" />
      {sign === "plus" ? <View className="absolute h-3.5 w-0.5 rounded-full bg-text-primary" /> : null}
    </VahoPressable>
  );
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
  readOnly: readOnlyProp,
  stepper = "sides",
  repeatOnHold = true,
  "aria-label": ariaLabel,
  className,
}: NumberFieldProps) {
  const field = useField();
  const disabled = disabledProp ?? field?.disabled ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const editable = !disabled && !readOnly;
  const [own, setOwn] = React.useState<number | null>(defaultValue ?? null);
  const value = valueProp === undefined ? own : valueProp;
  const [text, setText] = React.useState(toText(value, precision));
  const valueRef = useLatest(value);
  const inRange = (parsed: number | null) => (parsed === null ? null : clamp(Number(parsed.toFixed(precision)), min, max));

  // Lo que llega de fuera se refleja, salvo mientras se escribe algo que da el mismo número.
  const [shown, setShown] = React.useState({ value, precision });
  if (shown.value !== value || shown.precision !== precision) {
    setShown({ value, precision });
    if (inRange(parseNumber(text, precision)) !== value) setText(toText(value, precision));
  }

  const commit = (next: number | null) => {
    if (valueProp === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const stepBy = (direction: 1 | -1) => {
    if (!editable) return false;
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
    // La espera ya pasó: `onLongPress` llega a los REPEAT_DELAY_MS.
    tick(REPEAT_EVERY_MS);
  };
  React.useEffect(() => stopRepeat, []);

  const atMin = value !== null && value <= min;
  const atMax = value !== null && value >= max;
  const stepLabel = `${step}${unit ? ` ${unit}` : ""}`;

  return (
    <View
      className={cn("flex-row items-center gap-2", className)}
      accessible={false}
    >
      {stepper === "sides" ? (
        <StepButton sign="minus" label={`Restar ${stepLabel}`} disabled={!editable || atMin} onPress={() => stepBy(-1)} onLongPress={() => startRepeat(-1)} onPressOut={stopRepeat} />
      ) : null}
      <View className="flex-1">
        <Input
          value={text}
          onChangeText={(next) => {
            const parsed = parseNumber(next, precision);
            const fixed = inRange(parsed);
            setText(parsed !== null && parsed > max ? toText(fixed, precision) : next);
            commit(fixed);
          }}
          onBlur={() => {
            // Ya se entregó dentro de los límites: solo falta que lo escrito diga lo mismo.
            setText(toText(inRange(parseNumber(text, precision)), precision));
          }}
          inputMode={precision > 0 ? "decimal" : "numeric"}
          disabled={disabled}
          readOnly={readOnly}
          leading={prefix ? <Text tone="muted">{prefix}</Text> : undefined}
          accessibilityLabel={ariaLabel ?? field?.label}
          accessibilityRole={editable ? "adjustable" : undefined}
          accessibilityValue={{ text: `${text || "vacío"}${suffix ? ` ${suffix}` : ""}` }}
          accessibilityActions={editable ? STEP_ACTIONS : undefined}
          onAccessibilityAction={(event) => stepBy(event.nativeEvent.actionName === "increment" ? 1 : -1)}
          className="tabular-nums"
        />
        {suffix ? (
          <View pointerEvents="none" className="absolute bottom-0 right-3 top-0 justify-center">
            <Text tone="muted">{suffix}</Text>
          </View>
        ) : null}
      </View>
      {stepper === "sides" ? (
        <StepButton sign="plus" label={`Sumar ${stepLabel}`} disabled={!editable || atMax} onPress={() => stepBy(1)} onLongPress={() => startRepeat(1)} onPressOut={stopRepeat} />
      ) : null}
    </View>
  );
}
