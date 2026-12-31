import * as React from "react";
import { View } from "react-native";

import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES, findCountry, formatNational, parseE164, readPhoneText, type Country, type CountryCode } from "@/components/forms/phoneCountries";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { openSelection } from "~/vaho/selection/selectionStore";
import { Text } from "~/vaho/typography";
import { useField } from "./Field";
import { Input } from "./Input";

/**
 * PhoneInput: el celular con su país (ola C). La misma lista y el mismo formato que la web
 * (`phoneCountries`, compartido). El país abre la pantalla de selección con buscador; el número usa
 * el teclado de teléfono y se agrupa al escribir. Hacia fuera sale E.164, como en la web. Pegar un
 * número con prefijo cambia el país solo.
 */
export interface PhoneInputProps {
  value?: string;
  onValueChange?: (e164: string) => void;
  defaultCountry?: CountryCode;
  countries?: readonly Country[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** «tel» cuando es el teléfono de quien escribe (login, reserva); «off» si es el de otro. */
  autoComplete?: "tel" | "off";
  inSheet?: boolean;
}

export function PhoneInput({
  value = "",
  onValueChange,
  defaultCountry = DEFAULT_PHONE_COUNTRY,
  countries = PHONE_COUNTRIES,
  placeholder,
  disabled,
  readOnly: readOnlyProp,
  autoComplete = "off",
  inSheet,
}: PhoneInputProps) {
  const field = useField();
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  // Lo elegido a mano; con un número puesto manda su prefijo, aunque llegue después de abrir.
  const [chosen, setChosen] = React.useState<CountryCode>(defaultCountry);
  const parsed = parseE164(value, countries, chosen);
  const country = parsed.country ?? findCountry(chosen, countries);
  const national = parsed.national;

  const emit = (digits: string, target: Country = country) => onValueChange?.(digits ? `${target.dialCode}${digits}` : "");

  const onChangeText = (text: string) => {
    const read = readPhoneText(text, country, countries);
    setChosen(read.country.code);
    emit(read.national, read.country);
  };

  const chooseCountry = () =>
    openSelection(
      {
        title: "País",
        mode: "single",
        search: true,
        searchPlaceholder: "Buscar país",
        options: countries.map((c) => ({ value: c.code, label: `${c.flag}  ${c.name}`, detail: c.dialCode })),
        value: country.code,
        onValueChange: (code) => {
          const next = findCountry(code as CountryCode, countries);
          haptic("selection");
          setChosen(next.code);
          emit(national.slice(0, next.length), next);
        },
      },
      inSheet ? "sheet" : "push",
    );

  return (
    <View className="flex-row gap-2">
      <VahoPressable
        onPress={readOnly ? undefined : chooseCountry}
        disabled={disabled ?? field?.disabled}
        accessibilityRole="button"
        accessibilityLabel={readOnly ? `País: ${country.name}, ${country.dialCode}` : `País: ${country.name}, ${country.dialCode}. Cambiar`}
        pressedClassName="active:bg-muted"
        className="min-h-11 flex-row items-center gap-1.5 rounded-xl border border-input bg-surface px-3"
      >
        <Text importantForAccessibility="no">{country.flag}</Text>
        <Text tabular importantForAccessibility="no">
          {country.dialCode}
        </Text>
      </VahoPressable>
      <View className="flex-1">
        <Input
          value={formatNational(national, country.groups)}
          onChangeText={onChangeText}
          inputMode="tel"
          autoComplete={autoComplete === "tel" ? "tel-national" : "off"}
          textContentType={autoComplete === "tel" ? "telephoneNumber" : "none"}
          placeholder={placeholder ?? formatNational("3001234567".slice(0, country.length).padEnd(country.length, "0"), country.groups)}
          disabled={disabled}
          readOnly={readOnly}
        />
      </View>
    </View>
  );
}
