import * as React from "react";
import { View } from "react-native";

import { toast } from "~/vaho/feedback";
import { FilterChips, FilterSheet } from "~/vaho/filters";
import { Field, SettingsRow } from "~/vaho/forms";
import { SearchField } from "~/vaho/search";
import { openSelection, Select, Switch, type SelectOption } from "~/vaho/selection";

/**
 * Muestras que comparten varias fichas y responden al tocarlas. Un control vacío (`onPress` que no hace nada) hace
 * creer que la pieza está dañada: lo que abriría otra pantalla lo dice con un aviso (`say`).
 */

/** Lo que haría al tocarlo, dicho en un aviso. */
export const say = (text: string) => () => void toast(text);

const BARBERS: readonly SelectOption[] = [
  { value: "mateo", label: "Mateo", detail: "42 clientes" },
  { value: "daniela", label: "Daniela", detail: "38 clientes" },
  { value: "camilo", label: "Camilo", detail: "27 clientes" },
];
const STATUSES: readonly SelectOption[] = [
  { value: "pending", label: "Sin confirmar" },
  { value: "confirmed", label: "Confirmada" },
  { value: "charged", label: "Cobrada" },
];
/** Cuántos quedan según cuántos criterios hay puestos: basta para ver que el botón cambia. */
const RESULTS = [128, 42, 12, 4] as const;

export interface FilterStart {
  barber?: string;
  status?: string;
  isVip?: boolean;
}

interface LiveFiltersProps {
  start?: FilterStart;
  /** Con el buscador encima. */
  searchable?: boolean;
  /** Con lo puesto debajo, para quitarlo de un toque. */
  chips?: boolean;
  /** Sin el botón: solo lo puesto. */
  onlyChips?: boolean;
}

/** El botón «Filtros» con su hoja de verdad: se elige, se cuenta y se borra. */
export function LiveFilters({ start = {}, searchable = false, chips = false, onlyChips = false }: LiveFiltersProps) {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState<string | null>(start.barber ?? null);
  const [status, setStatus] = React.useState<string | null>(start.status ?? null);
  const [isVip, setIsVip] = React.useState(start.isVip ?? false);
  const clear = () => {
    setBarber(null);
    setStatus(null);
    setIsVip(false);
  };
  const applied = [
    ...BARBERS.filter((item) => item.value === barber).map((item) => ({ id: "barber", label: `Barbero: ${item.label}`, onRemove: () => setBarber(null) })),
    ...STATUSES.filter((item) => item.value === status).map((item) => ({ id: "status", label: `Estado: ${item.label}`, onRemove: () => setStatus(null) })),
    ...(isVip ? [{ id: "vip", label: "Cliente: VIP", onRemove: () => setIsVip(false) }] : []),
  ];
  return (
    <View className="gap-3">
      {searchable ? <SearchField value={search} onChangeText={setSearch} placeholder="Buscar cliente" /> : null}
      {onlyChips ? null : (
        <FilterSheet count={applied.length} resultCount={RESULTS[applied.length]} noun="cliente" onClear={clear}>
          <Field label="Barbero">
            <Select options={BARBERS} value={barber} onValueChange={setBarber} placeholder="Cualquiera" inSheet />
          </Field>
          <Field label="Estado de la cita">
            <Select options={STATUSES} value={status} onValueChange={setStatus} placeholder="Cualquiera" inSheet />
          </Field>
          <Switch label="Solo VIP" description="Los que más vuelven · 12" checked={isVip} onCheckedChange={setIsVip} />
        </FilterSheet>
      )}
      {chips || onlyChips ? (
        <View className="-mx-4">
          <FilterChips filters={applied} onClear={clear} clearLabel="Limpiar filtros" />
        </View>
      ) : null}
    </View>
  );
}

interface PickRowProps {
  label: string;
  hint?: string;
  options: readonly SelectOption[];
  start: string;
  disabled?: boolean;
}

/** Una fila de ajustes que abre su lista y enseña lo elegido. */
export function PickRow({ label, hint, options, start, disabled }: PickRowProps) {
  const [value, setValue] = React.useState(start);
  const choose = () => openSelection({ title: label, mode: "single", options, value, onValueChange: (next) => setValue(String(next)) });
  return <SettingsRow label={label} hint={hint} value={options.find((item) => item.value === value)?.label} disabled={disabled} onPress={choose} />;
}

export const NOTICE_HOURS: readonly SelectOption[] = [
  { value: "1", label: "1", detail: "Una hora antes" },
  { value: "2", label: "2", detail: "Dos horas antes" },
  { value: "4", label: "4", detail: "Cuatro horas antes" },
];
export const NOTICE_CHANNELS: readonly SelectOption[] = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Correo" },
  { value: "push", label: "Aviso en la app" },
];
