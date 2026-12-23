import * as React from "react";
import { View } from "react-native";

import { Tree, type TreeNode } from "~/vaho/data-display";
import { Text } from "~/vaho/typography";

/** Las mismas sedes que la ficha web. */
export const SEDES: readonly TreeNode[] = [
  {
    id: "centro",
    label: "Sede Centro",
    icon: "building",
    count: 4,
    children: [
      { id: "mateo", label: "Mateo", icon: "barberChair" },
      { id: "daniela", label: "Daniela", icon: "barberChair" },
      { id: "camilo", label: "Camilo", icon: "barberChair" },
      { id: "recepcion", label: "Recepción", icon: "users" },
    ],
  },
  {
    id: "norte",
    label: "Sede Norte",
    icon: "building",
    count: 3,
    children: [
      { id: "felipe", label: "Felipe", icon: "barberChair" },
      { id: "nicolas", label: "Nicolás", icon: "barberChair" },
      { id: "sergio", label: "Sergio (de vacaciones)", icon: "barberChair", disabled: true },
    ],
  },
];

/** Una sede abierta con dos personas y otra cerrada: las tarjetas de «Tipos». */
export const SEDES_SMALL: readonly TreeNode[] = [{ ...SEDES[1]!, count: 2, children: SEDES[1]!.children?.slice(0, 2) }, SEDES[0]!];

/** Tres niveles: la sede, su área y quién trabaja en ella. */
export const EQUIPO: readonly TreeNode[] = [
  {
    id: "el-corte",
    label: "El Corte",
    icon: "building",
    children: [
      {
        id: "sillas",
        label: "Barberos",
        icon: "barberChair",
        count: 3,
        children: [
          { id: "b-mateo", label: "Mateo" },
          { id: "b-daniela", label: "Daniela" },
          { id: "b-camilo", label: "Camilo" },
        ],
      },
      {
        id: "atencion",
        label: "Atención",
        icon: "users",
        count: 2,
        children: [
          { id: "a-recepcion", label: "Recepción" },
          { id: "a-caja", label: "Caja (sin turno hoy)", disabled: true },
        ],
      },
    ],
  },
];

const PEOPLE = new Set(SEDES.flatMap((branch) => branch.children ?? []).map((person) => person.id));

/** A quién se le liquida: la cifra cuenta personas, no sedes. */
export function PayrollTree() {
  const [selected, setSelected] = React.useState<readonly string[]>(["mateo", "daniela"]);
  const people = selected.filter((id) => PEOPLE.has(id)).length;
  return (
    <View className="gap-3">
      <View>
        <Text weight="semibold">¿A quién le liquidas la nómina?</Text>
        <Text size="sm" tone="muted" accessibilityLiveRegion="polite">
          {people} {people === 1 ? "persona elegida" : "personas elegidas"}
        </Text>
      </View>
      <Tree accessibilityLabel="Sedes y equipo" nodes={SEDES} selectable="multiple" defaultExpandedIds={["centro"]} selectedIds={selected} onSelectedChange={setSelected} />
    </View>
  );
}

export const TREE_DEMOS = { tree: { title: "Tree", Demo: PayrollTree } };
