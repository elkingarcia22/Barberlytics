import type * as React from "react";
import { MetricRow } from "@/components/blocks";
import { MetricStrip } from "@/components/blocks/MetricSummary";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import type { DocVisual } from "../../types";
import { Miniature } from "../../layout/visuals/shared";
import { NUMBERS } from "./metricRowVisuals";
import { noop } from "./faces";

const LABEL = "La clientela";
const THREE = NUMBERS.slice(0, 3);
const PEOPLE = [["Andrés Beltrán", "hace 3 semanas"], ["Camilo Restrepo", "hace 6 días"], ["Martín Quiroga", "hace 2 meses"]] as const;

/** La línea en su sitio: la lista empieza enseguida. */
export function StripOverList({ cards = false }: { cards?: boolean }) {
  return (
    <div className="mx-auto flex w-full max-w-[343px] flex-col gap-stack">
      {cards ? <MetricRow label={LABEL} items={THREE} className="grid-cols-1 sm:grid-cols-1 lg:grid-cols-1" /> : <MetricStrip label={LABEL} items={THREE} />}
      <ListItemGroup>
        {PEOPLE.map(([name, seen]) => (
          <ListItem key={name} title={name} description={seen} onClick={noop} />
        ))}
      </ListItemGroup>
    </div>
  );
}

const Phone = ({ children }: { children: React.ReactNode }) => <div className="mx-auto w-full max-w-[343px]">{children}</div>;

export const metricSummaryVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma pieza en dos anchos. No se elige: sale del de la ventana.",
    items: [
      { id: "phone", label: "En el teléfono", note: "La cifra y su nombre, en una línea que se toca.", code: '<MetricSummary label="La clientela" items={cifras} />', render: () => <Phone><MetricStrip label={LABEL} items={THREE} /></Phone> },
      { id: "desktop", label: "En computador", note: "La fila de tarjetas de siempre.", code: '<MetricSummary label="La clientela" items={cifras} />', render: () => <Miniature width={860} height={132} scale={0.5}><MetricRow label={LABEL} items={THREE} className="grid-cols-3" /></Miniature> },
    ],
  },
  states: {
    items: [
      { id: "loading", label: "Cargando", note: "Los nombres ya están; llega la cifra.", render: () => <Phone><MetricStrip loading label={LABEL} items={THREE} /></Phone> },
      { id: "ready", label: "Con datos", render: () => <Phone><MetricStrip label={LABEL} items={THREE} /></Phone> },
    ],
  },
  inAction: { lead: "La línea encima de la lista de clientes. Al tocarla se abren las tarjetas.", hint: "Toca la línea", render: () => <StripOverList /> },
  rules: [
    {
      title: "La lista, en la primera pantalla",
      bad: { note: "Tres tarjetas apiladas: para ver al primer cliente hay que bajar.", render: () => <Miniature width={343} height={620} scale={0.5}><StripOverList cards /></Miniature> },
      good: { note: "Una línea, y la lista empieza enseguida.", render: () => <Miniature width={343} height={620} scale={0.5}><StripOverList /></Miniature> },
    },
  ],
  history: [
    { date: "29 dic 2026", title: "Menos alto en el teléfono", body: "`phone=\"none\"` quita las cifras de la lista cuando ya están en Métricas: Clientes, Campañas, Servicios, Productos y Equipo. En Transacciones, Gastos y Nómina van en una línea, con las tres primeras." },
    { date: "23 dic 2026", title: "Nace MetricSummary", body: "Clientes, Seguimiento, Por barbero, Momentos y Campañas apilaban sus cifras en el teléfono y empujaban la lista fuera de la primera pantalla." },
  ],
};
