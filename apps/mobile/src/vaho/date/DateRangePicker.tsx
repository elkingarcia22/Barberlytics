import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useFilterSheet } from "~/vaho/filters/filterSheetStore";
import { Field } from "~/vaho/forms/Field";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { RadioGroup } from "~/vaho/selection/RadioGroup";
import { SelectTrigger } from "~/vaho/selection/SelectTrigger";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { DatePicker } from "./DatePicker";
import { shortRange, spokenRange } from "./dateText";

export interface DateRange {
  from?: Date;
  to?: Date;
}

/**
 * DateRangePicker (ola E): un chip (o un campo) que abre una hoja con los atajos arriba y, debajo,
 * «Desde» y «Hasta» con el selector del sistema. Un atajo cierra la hoja; una fecha no, porque faltan dos.
 */
export interface DateRangePickerProps {
  value: DateRange | null;
  onChange: (range: DateRange | undefined) => void;
  /** Qué periodo es: «Periodo», «Vacaciones». También es el título de la hoja. */
  label: string;
  presets?: readonly { id: string; label: string }[];
  /** El atajo puesto: manda sobre las fechas en el texto. */
  preset?: string | null;
  onPresetChange?: (id: string) => void;
  presetsLabel?: string;
  minDate?: Date;
  maxDate?: Date;
  description?: string;
  error?: string;
  disabled?: boolean;
  /** «chip» en la cabecera de un informe, «field» en un formulario. */
  variant?: "chip" | "field";
}

const earliest = (a?: Date, b?: Date) => (a && b ? (a < b ? a : b) : (a ?? b));
const latest = (a?: Date, b?: Date) => (a && b ? (a > b ? a : b) : (a ?? b));

export function DateRangePicker({ value, onChange, label, presets = [], preset = null, onPresetChange, presetsLabel = "Atajos", minDate, maxDate, description, error, disabled = false, variant = "chip" }: DateRangePickerProps) {
  const { from, to } = value ?? {};
  const active = presets.find((item) => item.id === preset);
  const text = active?.label ?? shortRange(from, to);
  const spoken = active?.label ?? spokenRange(from, to) ?? "sin elegir";
  const setSide = (side: DateRange) => {
    const next = { from, to, ...side };
    onChange(next.from || next.to ? next : undefined);
  };

  const open = useFilterSheet({
    title: label,
    count: !active && (from || to) ? 1 : 0,
    noun: "fecha",
    nounPlural: "fechas",
    onClear: () => onChange(undefined),
    render: () => (
      <>
        {presets.length ? (
          <View className="gap-1">
            <Text variant="eyebrow">{presetsLabel}</Text>
            <RadioGroup
              aria-label={presetsLabel}
              options={presets.map((item) => ({ value: item.id, label: item.label }))}
              value={preset ?? ""}
              onValueChange={(id) => {
                onPresetChange?.(id);
                router.back();
              }}
            />
          </View>
        ) : null}
        <View className="gap-1">
          {presets.length ? <Text variant="eyebrow">Elegir fechas</Text> : null}
          <DatePicker label="Desde" value={from ?? null} onChange={(date) => setSide({ from: date })} minDate={minDate} maxDate={earliest(to, maxDate)} clearable />
          <DatePicker label="Hasta" value={to ?? null} onChange={(date) => setSide({ to: date })} minDate={latest(from, minDate)} maxDate={maxDate} clearable />
        </View>
      </>
    ),
  });

  if (variant === "field") {
    return (
      <Field label={label} description={description} error={error} disabled={disabled}>
        <SelectTrigger valueLabel={text} placeholder="Elige las fechas" onPress={open} accessibilityLabel={`${label}, ${spoken}`} />
      </Field>
    );
  }
  return (
    <VahoPressable
      onPress={open}
      disabled={disabled}
      visualSize={{ height: 32, width: 72 }}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${spoken}`}
      className={cn("h-8 flex-row items-center gap-1.5 self-start rounded-full border px-3", text ? "border-primary bg-primary/10" : "border-border bg-card")}
      pressedClassName="active:bg-muted"
    >
      <ThemaIcon name="calendar" size="xs" tone={text ? "primary" : "default"} />
      <Text maxScale={MAX_SCALE.chrome} weight="medium" size="sm" tabular>
        {text ?? label}
      </Text>
      <ThemaIcon name="chevronDown" size="xs" tone="muted" />
    </VahoPressable>
  );
}
