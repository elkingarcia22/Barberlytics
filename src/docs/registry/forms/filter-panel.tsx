import * as React from "react";
import { AppliedFilter, FilterPanel, FilterPanelSelect, FilterPanelSwitch } from "@/components/filters";
import { defineEntry, definePlayground } from "../types";
import { filterPanelVisual } from "./visuals/filterPanelVisuals";

const BARBERS = [
  { value: "andres", label: "Andrés Beltrán" },
  { value: "nicolas", label: "Nicolás Duarte" },
  { value: "valeria", label: "Valeria Marín" },
];

function Demo() {
  const [barber, setBarber] = React.useState<string | null>("andres");
  const [onlyVip, setOnlyVip] = React.useState(false);
  const count = Number(barber !== null) + Number(onlyVip);
  const clear = () => {
    setBarber(null);
    setOnlyVip(false);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterPanel count={count} onClear={clear} align="start">
        <FilterPanelSelect id="demo-barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />
        <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={onlyVip} onCheckedChange={setOnlyVip} />
      </FilterPanel>
      {barber && <AppliedFilter label="Barbero" value={BARBERS.find((item) => item.value === barber)?.label ?? barber} onRemove={() => setBarber(null)} />}
      {onlyVip && <AppliedFilter label="Cliente" value="VIP" onRemove={() => setOnlyVip(false)} />}
    </div>
  );
}

export const filterPanelEntry = defineEntry({
  id: "filter-panel",
  name: "FilterPanel",
  group: "forms",
  description:
    "El botón «Filtros» con su contador y el panel que abre: una lista por criterio, los interruptores de «solo estos» y «Limpiar». Es el filtro de toda lista con tres criterios o más; lo elegido se repite fuera como chips que se quitan uno a uno.",
  importPath: 'import { FilterPanel, FilterPanelSelect, FilterPanelSwitch, AppliedFilter } from "@/components/filters"',
  sourcePath: "src/components/filters/FilterPanel.tsx",
  status: "beta",
  tags: ["popover", "controlled", "chips"],
  playground: definePlayground({
    controls: {
      count: { type: "number", label: "Criterios puestos", default: 2, min: 0, max: 9 },
      label: { type: "text", label: "Texto del botón", default: "Filtros" },
      align: { type: "select", label: "Se abre hacia", options: ["start", "center", "end"], default: "start" },
    },
    render: ({ count, label, align }) => (
      <FilterPanel count={count} label={label} align={align as "start" | "center" | "end"} onClear={() => undefined}>
        <FilterPanelSelect id="play-barber" label="Barbero" value="andres" anyLabel="Cualquiera" options={BARBERS} onChange={() => undefined} />
        <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked onCheckedChange={() => undefined} />
      </FilterPanel>
    ),
    code: ({ count, label, align }) => `<FilterPanel count={${count}}${label === "Filtros" ? "" : ` label="${label}"`}${align === "end" ? "" : ` align="${align}"`} onClear={clear}>
  <FilterPanelSelect id="barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />
  <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={vip} onCheckedChange={setVip} />
</FilterPanel>`,
  }),
  examples: [
    {
      id: "complete",
      title: "Panel y chips",
      description: "El contador sale del mismo estado que los chips, así nunca se contradicen.",
      layout: "start",
      code: `<FilterPanel count={count} onClear={clear}>
  <FilterPanelSelect id="barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />
  <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={onlyVip} onCheckedChange={setOnlyVip} />
</FilterPanel>
{barber && <AppliedFilter label="Barbero" value={nameOf(barber)} onRemove={() => setBarber(null)} />}`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "count", type: "number", description: "Cuántos criterios hay puestos. Con 0 no sale el contador ni «Limpiar»." },
    { name: "onClear", type: "() => void", description: "Quita todos los criterios." },
    { name: "label", type: "string", default: '"Filtros"', description: "El texto del botón." },
    { name: "clearLabel", type: "string", default: '"Limpiar"', description: "El texto del botón que los quita." },
    { name: "align", type: '"start" | "center" | "end"', default: '"end"', description: "De qué lado del botón se abre." },
    { name: "FilterPanelSelect · onChange", type: "(value: string | null) => void", description: "Recibe `null` cuando se elige «Cualquiera»." },
    { name: "FilterPanelSwitch · count", type: "string", description: "Cuántos quedarían al encenderlo." },
    { name: "AppliedFilter", type: "{ label, value, onRemove, removeLabel? }", description: "El chip de un criterio puesto." },
    { name: "FilterPanelAction", type: "Button", description: "Un botón que lleva a otro sitio (el cajón de condiciones): cierra el panel al tocarlo." },
    { name: "ariaLabel", type: "string", description: "Nombre accesible del botón cuando el texto solo no basta («Filtros de la lista»)." },
    { name: "iconOnly", type: "boolean", default: "false", description: "El botón sin su texto, que pasa al tooltip; cuántos hay puestos sale en la esquina. Para una fila sin sitio." },
    { name: "triggerClassName", type: "string", description: "Clases del botón que abre el panel." },
    { name: "testId", type: "string", description: "Prefijo de los identificadores de prueba: `{testId}-button`, `{testId}` (el panel), `-count` y `-clear`." },
    { name: "triggerTestId / contentTestId", type: "string", description: "Sustituyen el identificador del botón o del panel cuando no siguen el prefijo." },
  ],
  choose: {
    when: ["Una lista con tres criterios de filtro o más."],
    instead: [
      { need: "Comparar, excluir o mezclar «y» con «o» (un segmento)", use: "condition-builder" },
      { need: "Son uno o dos criterios: mejor a la vista", use: "single-select" },
      { need: "Es un rango de fechas", use: "date-range-picker" },
      { need: "Es la búsqueda", use: "search-field" },
    ],
    pitfalls: ["Cerrado no dice qué está filtrado, solo cuántos: los chips de fuera los pintas tú."],
  },
  guidelines: {
    do: ["Repite lo elegido como chips fuera del panel: cerrado también se tiene que ver qué está filtrado.", "Guarda los criterios en la URL con `useUrlState` para que la vista se pueda compartir."],
    dont: ["No metas aquí la búsqueda ni el periodo; van siempre a la vista."],
  },
  visual: filterPanelVisual,
  related: ["condition-builder", "filter-bar", "search-field", "single-select"],
});
