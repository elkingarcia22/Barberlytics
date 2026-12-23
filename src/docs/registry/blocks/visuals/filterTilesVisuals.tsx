import * as React from "react";
import { FilterTiles, type FilterTile } from "@/components/blocks";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Button } from "@/components/ui/button";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { noop } from "./faces";

/** La ficha de FilterTiles: las mismas categorías con icono, sin él, cargando, con una acción y encima de su lista. */

const ALL = "todas";
const LABEL = "Filtrar el catálogo por categoría";
export const CATEGORIES: readonly FilterTile[] = [
  { value: ALL, label: "Todas", count: 24, icon: LayoutGrid },
  { value: "cortes", label: "Cortes", count: 9 },
  { value: "barba", label: "Barba", count: 6 },
  { value: "color", label: "Color", count: 4 },
  { value: "combos", label: "Combos", count: 3 },
  { value: "ninos", label: "Niños", count: 2 },
];
const HINTS: Readonly<Record<string, string>> = { todas: "Todo lo que se vende en la sucursal", cortes: "Clásico, degradado y a tijera", barba: "Perfilado, afeitado y toalla caliente", color: "Canas, mechas y decoloración" };
const STATUSES: readonly FilterTile[] = [
  { value: ALL, label: "Todas", count: 18, icon: LayoutGrid },
  { value: "pagada", label: "Pagada", count: 14, icon: Sparkles },
  { value: "pendiente", label: "Por cobrar", count: 4, icon: Scissors },
];
const SERVICES = [
  { name: "Corte degradado", of: "cortes", price: "$ 38.000" },
  { name: "Corte a tijera", of: "cortes", price: "$ 42.000" },
  { name: "Afeitado con toalla", of: "barba", price: "$ 30.000" },
  { name: "Cubrir canas", of: "color", price: "$ 55.000" },
];

function Tiles({ items = CATEGORIES.slice(0, 5), value = ALL, loading, actions, hint = HINTS[value] }: { items?: readonly FilterTile[]; value?: string; loading?: boolean; actions?: React.ReactNode; hint?: string }) {
  return <FilterTiles title="Categorías" label={LABEL} hint={hint} items={items} value={value} onChange={noop} loading={loading} actions={actions} />;
}

/** Las fichas con su lista debajo: tocar una cambia las dos cosas. */
export function CatalogScene() {
  const [category, setCategory] = React.useState(ALL);
  const rows = SERVICES.filter((service) => category === ALL || service.of === category);
  const items = CATEGORIES.slice(0, 4).map((item) => ({ ...item, count: item.value === ALL ? SERVICES.length : SERVICES.filter((service) => service.of === item.value).length }));
  return (
    <div className="flex w-full flex-col gap-section">
      <FilterTiles title="Categorías" label={LABEL} hint={HINTS[category]} items={items} value={category} onChange={setCategory} />
      <ListItemGroup>
        {rows.map((service) => (
          <ListItem key={service.name} title={service.name} meta={service.price} />
        ))}
      </ListItemGroup>
    </div>
  );
}

export const filterTilesVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo mismo con nombre solo, con icono o con algo que hacer al lado.",
    items: [
      { id: "plain", label: "Por categoría", note: "Solo el nombre y cuántos. El icono, en la que enseña todo.", code: '<FilterTiles title="Categorías" items={categorias} … />', render: () => <Miniature width={900} height={84} scale={0.5}><Tiles /></Miniature> },
      { id: "icons", label: "Por estado", note: "Cada estado con su icono, el mismo que lleva en la lista.", code: "items={[{ value, label, count, icon }, …]}", render: () => <Miniature width={900} height={84} scale={0.5}><Tiles items={STATUSES} hint="Todas las cuentas del día" /></Miniature> },
      { id: "action", label: "Con una acción", note: "Un botón que vale para lo que está filtrado.", code: 'actions={<Button size="sm" variant="outline">Descargar</Button>}', render: () => <Miniature width={900} height={96} scale={0.5}><Tiles items={STATUSES} hint="Todas las cuentas del día" actions={<Button size="sm" variant="outline">Descargar</Button>} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Un renglón que dice qué se ve y una fila de fichas. Cada ficha es una OptionTile compacta.",
    render: () => (
      <Pinned pins={[{ left: "8%", top: "-8%" }, { left: "37%", top: "-8%" }, { left: "0%", top: "72%" }, { left: "18%", top: "102%" }]}>
        <Miniature width={860} height={84} scale={0.7} className="max-w-[22.5rem]">
          <Tiles items={CATEGORIES.slice(0, 3)} />
        </Miniature>
      </Pinned>
    ),
    marks: ["Por qué se reparte.", "Qué se ve con la elegida.", "La primera quita el filtro.", "Cuántos hay, sobre el total."],
  },
  cases: {
    items: [
      { id: "six", label: "Seis o más", note: "Pasa a seis por fila; las que sobran bajan a otra.", code: "items={seis}", span: "full", render: () => <Miniature width={1000} height={84} scale={0.6}><Tiles items={CATEGORIES} /></Miniature> },
      { id: "chosen", label: "Una elegida", note: "El contexto habla de ella, no de la lista entera.", code: 'value="barba" hint="Perfilado, afeitado…"', span: "full", render: () => <Miniature width={900} height={84} scale={0.6}><Tiles value="barba" /></Miniature> },
      { id: "nocount", label: "Sin recuento", note: "Si el número no se sabe, no se inventa un cero.", code: '{ value: "color", label: "Color" }', span: "full", render: () => <Miniature width={900} height={84} scale={0.6}><Tiles items={CATEGORIES.slice(0, 4).map(({ value, label, icon }) => ({ value, label, icon }))} /></Miniature> },
    ],
  },
  states: {
    lead: "Lo que ya se sabe se lee desde el principio.",
    items: [
      { id: "known", label: "Cargando, con nombres", note: "Los estados son fijos: solo espera el número.", code: "<FilterTiles loading items={estados} … />", render: () => <Miniature width={900} height={84} scale={0.6}><Tiles loading items={STATUSES} hint="" /></Miniature> },
      { id: "unknown", label: "Cargando, sin nombres", note: "Las categorías vienen del servidor: seis siluetas.", code: "<FilterTiles loading items={[]} … />", render: () => <Miniature width={1000} height={84} scale={0.55}><Tiles loading items={[]} hint="" /></Miniature> },
      { id: "ready", label: "Con datos", render: () => <Miniature width={900} height={84} scale={0.6}><Tiles /></Miniature> },
    ],
  },
  inAction: { lead: "El catálogo de una sucursal: las fichas arriba y la lista que filtran.", hint: "Toca «Barba»", render: () => <CatalogScene /> },
  rules: [
    {
      title: "Los números no se mueven",
      bad: { note: "Al elegir Barba, las demás quedan en cero: parece que no hay nada.", render: () => <Miniature width={900} height={84} scale={0.48}><Tiles value="barba" items={CATEGORIES.slice(0, 5).map((item) => ({ ...item, count: item.value === "barba" ? 6 : 0 }))} /></Miniature> },
      good: { note: "Cada ficha sigue diciendo cuántos hay en total.", render: () => <Miniature width={900} height={84} scale={0.48}><Tiles value="barba" /></Miniature> },
    },
    {
      title: "Siempre hay por dónde volver",
      bad: { note: "Sin «Todas», no se sabe cómo quitar el filtro.", render: () => <Miniature width={900} height={84} scale={0.48}><Tiles value="cortes" items={CATEGORIES.slice(1, 5)} /></Miniature> },
      good: { note: "La primera enseña todo y dice el total.", render: () => <Miniature width={900} height={84} scale={0.48}><Tiles value="cortes" /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por cada ficha" },
    { key: "Enter / Espacio", does: "elige la ficha que tiene el foco" },
  ],
  checks: [
    { id: "all", title: "La primera enseña todo", detail: "Con el total de la lista.", code: '{ value: "todas", label: "Todas", count: total }' },
    { id: "url", title: "El filtro está en la URL", detail: "Al recargar o compartir el enlace se ve lo mismo.", code: 'useUrlState("categoria", "todas")' },
    { id: "label", title: "El grupo dice qué hace", detail: "El lector de pantalla oye para qué sirven las fichas.", code: 'label="Filtrar el catálogo por categoría"' },
    { id: "nomatch", title: "Sin resultados, se quita de un toque", detail: "La lista de abajo ofrece limpiar el filtro.", code: "noMatch={{ title, onClear }}" },
  ],
  history: [{ date: "22 dic 2026", title: "Llega al borde", body: "Por debajo de 1024 px la fila empieza en el margen y se desliza hasta el borde." }, { date: "18 dic 2026", title: "Nace FilterTiles", body: "Las categorías de Servicios y Productos, los estados de Transacciones y los roles de Equipo dejan de armar las mismas fichas cuatro veces." }],
};
