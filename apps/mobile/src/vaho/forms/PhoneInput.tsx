import * as React from "react";
import { View } from "react-native";

import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES, findCountry, formatNational, parseE164, type Country, type CountryCode } from "@/components/forms/phoneCountries";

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
  autoComplete = "off",
  inSheet,
}: PhoneInputProps) {
  const field = useField();
  const parsed = parseE164(value, countries, defaultCountry);
  const [countryCode, setCountryCode] = React.useState<CountryCode>(parsed.country?.code ?? defaultCountry);
  const country = findCountry(countryCode, countries);
  const national = parsed.national;

  const emit = (digits: string, target: Country = country) => onValueChange?.(digits ? `${target.dialCode}${digits}` : "");

  const onChangeText = (text: string) => {
    if (text.trim().startsWith("+")) {
      const pasted = parseE164(text, countries, countryCode);
      if (pasted.country) {
        setCountryCode(pasted.country.code);
        emit(pasted.national.slice(0, pasted.country.length), pasted.country);
        return;
      }
    }
    emit(text.replace(/\D/g, "").slice(0, country.length));
  };

  const chooseCountry = () =>
    openSelection(
      {
        title: "País",
        mode: "single",
        search: true,
        searchPlaceholder: "Buscar país",
        options: countries.map((c) => ({ value: c.code, label: `${c.flag}  ${c.name}`, detail: c.dialCode })),
        value: countryCode,
        onChange: (code) => {
          const next = findCountry(code as CountryCode, countries);
          haptic("selection");
          setCountryCode(next.code);
          emit(national.slice(0, next.length), next);
        },
      },
      inSheet ? "sheet" : "push",
    );

  return (
    <View className="flex-row gap-2">
      <VahoPressable
        onPress={chooseCountry}
        disabled={disabled ?? field?.disabled}
        accessibilityRole="button"
        accessibilityLabel={`País: ${country.name}, ${country.dialCode}. Cambiar`}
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
        />
      </View>
    </View>
  );
}
