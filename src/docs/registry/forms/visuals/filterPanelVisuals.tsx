import * as React from "react";
import { AppliedFilter, FilterPanel, FilterPanelSelect, FilterPanelSwitch, FilterBar } from "@/components/filters";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { SearchField } from "@/components/search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/**
 * La ficha de FilterPanel: la lista de clientes de la barbería filtrada por barbero, etapa y VIP.
 * El panel abierto se dibuja con sus campos reales en un marco quieto: un popover no cabe en una tarjeta.
 */

const BARBERS = [
  { value: "mateo", label: "Mateo", meta: "42" },
  { value: "daniela", label: "Daniela", meta: "38" },
  { value: "camilo", label: "Camilo", meta: "31" },
];
const STAGES = [
  { value: "ok", label: "Al día", meta: "68" },
  { value: "late", label: "Va tarde", meta: "31" },
  { value: "lost", label: "Se perdió", meta: "12" },
];
const nameOf = (options: readonly { value: string; label: string }[], value: string | null) => options.find((item) => item.value === value)?.label ?? "";
const noop = () => undefined;

interface Criteria {
  barber: string | null;
  stage: string | null;
  vip: boolean;
  unbooked: boolean;
}
const NO_CRITERIA: Criteria = { barber: null, stage: null, vip: false, unbooked: false };
const countOf = ({ barber, stage, vip, unbooked }: Criteria) => [barber !== null, stage !== null, vip, unbooked].filter(Boolean).length;

interface PanelFieldsProps {
  value: Criteria;
  onChange: (value: Criteria) => void;
  selects?: boolean;
  switches?: boolean;
}

/** Los campos del panel, sin caja: la pone quien los abre. */
function PanelFields({ value, onChange, selects = true, switches = true }: PanelFieldsProps) {
  const id = React.useId();
  const set = (patch: Partial<Criteria>) => onChange({ ...value, ...patch });
  return (
    <>
      {selects && <FilterPanelSelect id={`${id}-barber`} label="Barbero" value={value.barber} anyLabel="Cualquiera" options={BARBERS} onChange={(barber) => set({ barber })} />}
      {selects && <FilterPanelSelect id={`${id}-stage`} label="Etapa" value={value.stage} anyLabel="Cualquiera" options={STAGES} onChange={(stage) => set({ stage })} />}
      {switches && <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={value.vip} onCheckedChange={(vip) => set({ vip })} />}
      {switches && !selects && <FilterPanelSwitch label="Sin cita próxima" hint="Nada agendado desde hoy" count="54" checked={value.unbooked} onCheckedChange={(unbooked) => set({ unbooked })} />}
    </>
  );
}

/** El panel ya abierto, para verlo sin tocar el botón. */
function OpenPanel({ barber = "mateo", stage = null, vip = true, selects = true, switches = true, clear = true }: { barber?: string | null; stage?: string | null; vip?: boolean; selects?: boolean; switches?: boolean; clear?: boolean }) {
  const [value, setValue] = React.useState<Criteria>({ barber, stage, vip, unbooked: false });
  return (
    <div className="w-80 max-w-full space-y-4 rounded-xl border border-border bg-popover p-3 text-left shadow-card">
      <PanelFields value={value} onChange={setValue} selects={selects} switches={switches} />
      {clear && <Button variant="ghost" size="sm" onClick={() => setValue(NO_CRITERIA)}>Limpiar</Button>}
    </div>
  );
}

/** El botón con su panel de verdad: `count` dice con cuántos criterios abre. */
function Trigger({ count = 0, label }: { count?: number; label?: string }) {
  const [value, setValue] = React.useState<Criteria>({ ...NO_CRITERIA, barber: count > 0 ? "mateo" : null, vip: count > 1 });
  return (
    <FilterPanel count={countOf(value)} onClear={() => setValue(NO_CRITERIA)} label={label} align="start">
      <PanelFields value={value} onChange={setValue} />
    </FilterPanel>
  );
}

const CLIENTS = [
  { name: "Santiago Pérez", barber: "mateo", stage: "ok", vip: true },
  { name: "Andrés Gómez", barber: "mateo", stage: "late", vip: false },
  { name: "Julián Torres", barber: "camilo", stage: "late", vip: true },
  { name: "Mateo Rojas", barber: "daniela", stage: "lost", vip: false },
  { name: "Felipe Moreno", barber: "daniela", stage: "ok", vip: false },
] as const;

/** Las fichas de lo aplicado y la lista que queda: el mismo estado alimenta las dos. */
function ClientsScene() {
  const [query, setQuery] = React.useState("");
  const [barber, setBarber] = React.useState<string | null>("mateo");
  const [stage, setStage] = React.useState<string | null>(null);
  const [vip, setVip] = React.useState(false);
  const clear = () => {
    setBarber(null);
    setStage(null);
    setVip(false);
  };
  const shown = CLIENTS.filter((item) => (!barber || item.barber === barber) && (!stage || item.stage === stage) && (!vip || item.vip) && item.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 text-left">
      <div className="flex items-center gap-2">
        <SearchField size="sm" value={query} onChange={setQuery} placeholder="Buscar cliente" />
        <FilterPanel count={Number(barber !== null) + Number(stage !== null) + Number(vip)} onClear={clear}>
          <FilterPanelSelect id="scene-barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />
          <FilterPanelSelect id="scene-stage" label="Etapa" value={stage} anyLabel="Cualquiera" options={STAGES} onChange={setStage} />
          <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="2" checked={vip} onCheckedChange={setVip} />
        </FilterPanel>
      </div>
      {(barber || stage || vip) && (
        <div className="flex flex-wrap gap-2">
          {barber && <AppliedFilter label="Barbero" value={nameOf(BARBERS, barber)} onRemove={() => setBarber(null)} />}
          {stage && <AppliedFilter label="Etapa" value={nameOf(STAGES, stage)} onRemove={() => setStage(null)} />}
          {vip && <AppliedFilter label="Cliente" value="VIP" onRemove={() => setVip(false)} />}
        </div>
      )}
      {shown.length > 0 ? (
        <ListItemGroup>
          {shown.map((item) => (
            <ListItem key={item.name} size="sm" title={item.name} description={`${nameOf(BARBERS, item.barber)} · ${nameOf(STAGES, item.stage)}`} meta={item.vip ? <Badge variant="secondary">VIP</Badge> : undefined} />
          ))}
        </ListItemGroup>
      ) : (
        <EmptyState variant="filtered" title="Nadie con estos filtros" description="Quita uno o límpialos todos." />
      )}
    </div>
  );
}

const PANEL = { width: 320, height: 285, scale: 0.6 } as const;

export const filterPanelVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un botón y tres clases de criterio. Toca uno.",
    items: [
      { id: "button", label: "El botón", note: "Con cuántos criterios hay puestos. Es lo único que ocupa sitio en la pantalla.", code: '<FilterPanel count={2} onClear={clear}>…</FilterPanel>', render: () => <Trigger count={2} /> },
      { id: "select", label: "FilterPanelSelect", note: "Un criterio de una opción. «Cualquiera» va primero y lo quita.", code: '<FilterPanelSelect id="barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />', render: () => <OpenPanel switches={false} clear={false} /> },
      { id: "switch", label: "FilterPanelSwitch", note: "Un criterio de sí o no, con cuántos quedarían al encenderlo.", code: '<FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={vip} onCheckedChange={setVip} />', render: () => <OpenPanel selects={false} clear={false} /> },
      { id: "applied", label: "AppliedFilter", note: "Un criterio puesto, fuera del panel: dice cuál es y se quita con la cruz.", code: '<AppliedFilter label="Barbero" value="Mateo" onRemove={quitar} />', render: () => <div className="flex flex-wrap justify-center gap-2"><AppliedFilter label="Barbero" value="Mateo" onRemove={noop} /><AppliedFilter label="Cliente" value="VIP" onRemove={noop} /></div> },
    ],
  },
  anatomy: {
    lead: "El botón con su contador abre el panel; dentro, un campo por criterio y «Limpiar» al final.",
    render: () => (
      <Pinned pins={[{ left: "-5%", top: "5%" }, { left: "41%", top: "5%" }, { left: "-5%", top: "32%" }, { left: "-5%", top: "73%" }, { left: "-5%", top: "92%" }]}>
        <Miniature width={320} height={326} scale={0.78}>
          <div className="flex w-80 flex-col items-start gap-2">
            <Trigger count={2} />
            <OpenPanel />
          </div>
        </Miniature>
      </Pinned>
    ),
    marks: [
      "El botón: siempre dice «Filtros», haya o no algo puesto.",
      "El contador: cuántos criterios hay. Con cero no sale.",
      "Las listas (FilterPanelSelect), con «Cualquiera» para quitarlas.",
      "Los interruptores (FilterPanelSwitch), con su explicación y su conteo.",
      "«Limpiar», que solo aparece cuando hay algo que limpiar.",
    ],
  },
  cases: {
    lead: "Dónde se monta en la plataforma.",
    items: [
      { id: "table", label: "Junto al buscador", note: "En la cabecera de una lista, a la derecha de la búsqueda.", code: '<div className="flex gap-2">\n  <SearchField size="sm" … />\n  <FilterPanel count={count} onClear={clear}>…</FilterPanel>\n</div>', render: () => <div className="flex w-72 items-center gap-2"><SearchField size="sm" value="" onChange={noop} placeholder="Buscar cliente" /><Trigger /></div> },
      { id: "named", label: "Con otro nombre", note: "Si la pantalla tiene dos, cada uno dice qué filtra.", code: '<FilterPanel label="Estado y pago" count={1} … />', render: () => <Trigger label="Estado y pago" count={1} /> },
      { id: "outside", label: "Un filtro que llegó de fuera", note: "Lo puso un enlace o un grupo guardado: se ve igual que los demás.", code: '<AppliedFilter label="Grupo" value="No han vuelto" onRemove={quitar} />', render: () => <AppliedFilter label="Grupo" value="No han vuelto" onRemove={noop} /> },
    ],
  },
  states: {
    lead: "Lo que cambia según cuánto hay puesto.",
    items: [
      { id: "clean", label: "Sin filtros", note: "Ni contador ni «Limpiar».", render: () => <Trigger /> },
      { id: "one", label: "Con uno", note: "El contador sale en cuanto hay un criterio.", render: () => <div className="flex flex-wrap items-center gap-2"><Trigger count={1} /><AppliedFilter label="Barbero" value="Mateo" onRemove={noop} /></div> },
      { id: "open", label: "Abierto", note: "El resultado cambia con cada elección: no hay «Aplicar».", render: () => <Miniature {...PANEL}><OpenPanel /></Miniature> },
      { id: "empty", label: "Sin resultados", note: "La lista dice por qué quedó vacía y cómo volver.", render: () => <EmptyState variant="filtered" title="Nadie con estos filtros" description="Quita uno o límpialos todos." /> },
    ],
  },
  inAction: { lead: "Buscar a los clientes de un barbero: cada criterio cambia la lista al momento y queda a la vista.", hint: "Abre «Filtros» o quita uno con su cruz", render: () => <ClientsScene /> },
  rules: [
    {
      title: "Lo aplicado, a la vista",
      bad: { note: "Solo el contador: hay que abrir el panel para saber qué se está viendo.", render: () => <Trigger count={2} /> },
      good: { note: "Cada criterio sale fuera con su valor y se quita ahí mismo.", render: () => <div className="flex flex-wrap items-center justify-center gap-2"><Trigger count={2} /><AppliedFilter label="Barbero" value="Mateo" onRemove={noop} /><AppliedFilter label="Cliente" value="VIP" onRemove={noop} /></div> },
    },
    {
      title: "Con uno o dos criterios, a la vista",
      bad: { note: "Un panel para un solo criterio: dos toques para lo que cabía en uno.", render: () => <div className="flex flex-col items-center gap-2"><Trigger count={1} /><Miniature width={320} height={70} scale={0.7}><OpenPanel switches={false} clear={false} /></Miniature></div> },
      good: { note: "FilterBar con su selector: se elige sin abrir nada.", render: () => <FilterBar variant="plain" title="Filtros" filters={<div className="w-44"><FilterPanelSelect id="rule-barber" label="Barbero" value="mateo" anyLabel="Cualquiera" options={BARBERS} onChange={noop} /></div>} /> },
    },
    {
      title: "Cada interruptor dice qué deja",
      bad: { note: "«VIP» a secas: ¿los muestra, los quita, cuántos son?", render: () => <div className="w-64 rounded-xl border border-border bg-popover p-3"><FilterPanelSwitch label="VIP" checked onCheckedChange={noop} /></div> },
      good: { note: "«Solo VIP», quiénes son y cuántos quedan.", render: () => <div className="w-64 rounded-xl border border-border bg-popover p-3"><FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked onCheckedChange={noop} /></div> },
    },
  ],
  keyboard: [
    { key: "Enter / Espacio", does: "en el botón, abre el panel y lleva el foco al primer criterio" },
    { key: "Tab", does: "pasa por cada criterio y termina en «Limpiar»" },
    { key: "Flechas", does: "dentro de una lista, recorren sus opciones" },
    { key: "Escape", does: "cierra el panel y devuelve el foco al botón" },
  ],
  checks: [
    { id: "count", title: "El contador cuadra", detail: "Sale del mismo estado que las fichas de fuera: si dice 2, hay 2.", code: "count={Number(barber !== null) + Number(vip)}" },
    { id: "chips", title: "Lo puesto se ve cerrado", detail: "Cada criterio tiene su AppliedFilter junto al botón.", code: "{barber && <AppliedFilter … />}" },
    { id: "url", title: "La vista se comparte", detail: "Los criterios viven en la dirección: al recargar siguen puestos.", code: "useUrlState(…)" },
    { id: "name", title: "Nombre propio si hay dos", detail: "Con dos paneles en la pantalla, cada botón se anuncia distinto.", code: 'ariaLabel="Filtros de la lista"' },
    { id: "empty", title: "Vacío con salida", detail: "Sin resultados, la lista ofrece limpiar los filtros.", code: '<EmptyState variant="filtered" … />' },
  ],
  history: [{ date: "29 dic 2026", title: "Solo el icono", body: "`iconOnly` quita el texto del botón cuando la fila no tiene sitio: el nombre pasa al tooltip y el número, a la esquina." }, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "22 dic 2026", title: "Se suma a la hoja de la lista", body: "Dentro de `DataListBlock` y por debajo de 1024 px no abre su propia hoja: sus criterios salen en la de «Filtros»." },
    { date: "21 dic 2026", title: "Hoja de abajo en pantalla chica", body: "Por debajo de 1024 px los filtros salen en una hoja desde abajo, con «Listo» al pie, como en la app. `FilterPanelAction` cierra la que esté abierta." },
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Pasa de Clientes al sistema", body: "El panel de filtros de la lista de clientes pasa al sistema para usarse en cualquier lista." },
  ],
};
