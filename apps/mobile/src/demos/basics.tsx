import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { HapticMoment } from "@/lib/haptics/haptics";
import type { IconName } from "@/icons/iconTypes";
import { Separator } from "~/vaho/data-display";
import { longDate, shortDate, shortRange } from "~/vaho/date/dateText";
import { Field } from "~/vaho/forms";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { CardSelection, Select } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

/** Demos de lo que no se ve suelto: rutas del sistema, funciones y las pieles de Select y CardSelection. */
function OpenRoute({ label, note, onPress }: { label: string; note: string; onPress: () => void }) {
  return (
    <View className="gap-3">
      <Button variant="outline" onPress={onPress}>
        {label}
      </Button>
      <Text variant="caption">{note}</Text>
    </View>
  );
}

const SheetDemo = () => <OpenRoute label="Abrir la cita" note="Una hoja del sistema: media o completa, con su asa. Se cierra deslizando." onPress={() => router.push("/hoja-prueba")} />;
const PopoverDemo = () => <OpenRoute label="Ver el detalle" note="En el teléfono no hay globo: el contenido sube en una hoja." onPress={() => router.push("/hoja-prueba")} />;
const AccountDemo = () => <OpenRoute label="Abrir tu cuenta" note="La sucursal, el rol y «Cerrar sesión», en una hoja." onPress={() => router.push("/cuenta")} />;
const TabBarDemo = () => <OpenRoute label="Ver las pestañas" note="Cada rol tiene las suyas, cinco como máximo. En el teléfono las pinta el sistema." onPress={() => router.push("/inicio")} />;

const BARBERS = ["Daniela Osorio", "Andrés Gómez", "Camilo Rojas", "Julián Mora", "Santiago Vélez", "Mateo Ruiz"].map((label) => ({ value: label, label }));

function BarberSelect({ searchable = false }: { searchable?: boolean }) {
  const [barber, setBarber] = React.useState<string | null>(null);
  return (
    <Field label="Barbero">
      <Select options={BARBERS} value={barber} onValueChange={setBarber} searchable={searchable} searchPlaceholder="Buscar barbero" />
    </Field>
  );
}

const CHANNELS = [
  { value: "sms", label: "SMS", description: "Llega aunque no tenga internet." },
  { value: "email", label: "Correo", description: "Con el recibo y cómo llegar." },
  { value: "push", label: "Aviso en la app", description: "Solo si la tiene instalada." },
];

function RadioCardsDemo() {
  const [channel, setChannel] = React.useState<string | null>("sms");
  return <CardSelection aria-label="Por dónde avisar" value={channel} onChange={setChannel} options={CHANNELS} />;
}

function CheckboxCardsDemo() {
  const [channels, setChannels] = React.useState<string[]>(["sms", "email"]);
  return <CardSelection mode="multiple" aria-label="Por dónde avisar" value={channels} onChange={setChannels} options={CHANNELS} />;
}

function SeparatorDemo() {
  return (
    <View className="gap-3">
      <Text>Corte y barba</Text>
      <Separator />
      <Text>Afeitado con toalla</Text>
    </View>
  );
}

const ICONS: readonly IconName[] = ["calendar", "users", "search", "clock", "check", "close", "more", "download"];

function IconDemo() {
  return (
    <View className="gap-section">
      <View className="flex-row flex-wrap gap-5">
        {ICONS.map((name) => (
          <ThemaIcon key={name} name={name} />
        ))}
      </View>
      <View className="flex-row items-end gap-5">
        {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <ThemaIcon key={size} name="calendar" size={size} tone="primary" />
        ))}
      </View>
    </View>
  );
}

const MOMENTS: readonly { moment: HapticMoment; label: string }[] = [
  { moment: "success", label: "Salió bien" },
  { moment: "warning", label: "Ojo" },
  { moment: "error", label: "Falló" },
  { moment: "selection", label: "Elegir" },
  { moment: "tap", label: "Tocar" },
  { moment: "press", label: "Mantener" },
];

function HapticsDemo() {
  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2">
        {MOMENTS.map(({ moment, label }) => (
          <Button key={moment} variant="outline" size="sm" onPress={() => haptic(moment)}>
            {label}
          </Button>
        ))}
      </View>
      <Text variant="caption">La vibración solo se siente en un teléfono.</Text>
    </View>
  );
}

function DateTextDemo() {
  const from = new Date(2026, 11, 2);
  const to = new Date(2026, 11, 9);
  return (
    <View className="gap-3">
      {[
        ["Corta", shortDate(to, to)],
        ["Rango", shortRange(from, to, to)],
        ["Para el lector", longDate(to)],
      ].map(([label, value]) => (
        <View key={label} className="flex-row justify-between gap-3">
          <Text tone="secondary">{label}</Text>
          <Text weight="medium">{value}</Text>
        </View>
      ))}
    </View>
  );
}

export const BASIC_DEMOS = {
  "account-menu": { title: "Tu cuenta", Demo: AccountDemo },
  "bottom-sheet": { title: "Hoja", Demo: SheetDemo },
  popover: { title: "Popover", Demo: PopoverDemo },
  "thema-mobile-tab-bar": { title: "Pestañas", Demo: TabBarDemo },
  "single-select": { title: "Select", Demo: () => <BarberSelect /> },
  "searchable-select": { title: "Select con buscador", Demo: () => <BarberSelect searchable /> },
  "selection-screen": { title: "Pantalla de selección", Demo: () => <BarberSelect searchable /> },
  "radio-card-group": { title: "Una opción", Demo: RadioCardsDemo },
  "checkbox-card-group": { title: "Varias opciones", Demo: CheckboxCardsDemo },
  separator: { title: "Separador", Demo: SeparatorDemo },
  "thema-icon": { title: "Iconos", Demo: IconDemo },
  haptics: { title: "Háptico", Demo: HapticsDemo },
  "date-utils": { title: "Fechas escritas", Demo: DateTextDemo },
};
