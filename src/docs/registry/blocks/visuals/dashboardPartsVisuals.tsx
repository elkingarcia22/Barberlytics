import { DashboardSection, MetricRow, type DashboardPart } from "@/components/blocks";
import { DashboardPartTabs } from "@/components/blocks/DashboardParts";
import { BarList } from "@/components/charts";
import type { DocVisual } from "../../types";
import { Miniature } from "../../layout/visuals/shared";
import { NUMBERS } from "./metricRowVisuals";

const SERVICES = [{ id: "c", label: "Corte", value: 96 }, { id: "b", label: "Barba", value: 61 }, { id: "cb", label: "Corte y barba", value: 48 }];
const CHANNELS = [{ id: "w", label: "WhatsApp", value: 74 }, { id: "l", label: "Llamada", value: 31 }, { id: "c", label: "Correo", value: 12 }];
const CAMPAIGNS = [{ id: "v", label: "VIP: fin de año", value: 17 }, { id: "t", label: "Te extrañamos", value: 22 }, { id: "n", label: "Los que no volvieron", value: 7 }];

export const DEMO_PARTS: readonly DashboardPart[] = [
  { id: "piden", label: "Qué piden", content: <DashboardSection title="Qué piden"><BarList title="Servicios más pedidos" items={SERVICES} /></DashboardSection> },
  { id: "volvieron", label: "Volvieron", content: <DashboardSection title="Qué los trae de vuelta"><BarList title="Por dónde se les escribió" items={CHANNELS} /></DashboardSection> },
  { id: "campanas", label: "Campañas", content: <DashboardSection title="Las campañas"><BarList title="Reservaron, de cada cien" items={CAMPAIGNS} /></DashboardSection> },
];

/** Las cifras primero y, debajo, un tema a la vez. */
export function PartsScene() {
  return (
    <div className="mx-auto flex w-full max-w-[343px] flex-col gap-stack">
      <MetricRow label="Cómo va" items={NUMBERS.slice(0, 2)} className="grid-cols-1 sm:grid-cols-1" />
      <DashboardPartTabs parts={DEMO_PARTS} />
    </div>
  );
}

const Whole = () => (
  <div className="flex flex-col gap-section">
    {DEMO_PARTS.map((part) => (
      <div key={part.id}>{part.content}</div>
    ))}
  </div>
);

export const dashboardPartsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma lista de temas en dos anchos.",
    items: [
      { id: "phone", label: "En el teléfono", note: "Un tema a la vez. La pestaña hace de título.", code: "<DashboardParts parts={partes} />", render: () => <div className="mx-auto w-full max-w-[343px]"><DashboardPartTabs parts={DEMO_PARTS} /></div> },
      { id: "desktop", label: "En computador", note: "Todos, uno debajo de otro, con su título.", code: "<DashboardParts parts={partes} />", render: () => <Miniature width={860} height={760} scale={0.36}><Whole /></Miniature> },
    ],
  },
  inAction: { lead: "El tablero de Fidelización en el teléfono: las cifras y, debajo, el tema que se elija.", hint: "Cambia de tema", render: () => <PartsScene /> },
  rules: [
    {
      title: "Un tema a la vez",
      bad: { note: "Todo apilado: para llegar a Campañas hay que pasar por lo demás.", render: () => <Miniature width={343} height={760} scale={0.45}><Whole /></Miniature> },
      good: { note: "Campañas está a un toque.", render: () => <Miniature width={343} height={760} scale={0.45}><DashboardPartTabs parts={DEMO_PARTS} /></Miniature> },
    },
  ],
  history: [{ date: "23 dic 2026", title: "Nace DashboardParts", body: "Métricas, la clientela, Fidelización y la ficha del cliente medían en el teléfono hasta diez pantallas de alto. Ahora cada tema tiene su pestaña." }],
};
