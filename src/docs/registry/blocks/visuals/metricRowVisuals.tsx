import * as React from "react";
import { DetailDrawer, MetricRow, type MetricRowItem } from "@/components/blocks";
import { BarList, SparklineChart } from "@/components/charts";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { noop } from "./faces";

/** La ficha de MetricRow: la misma lista de cifras con dos, tres, cuatro o cinco, cargando y al lado de una gráfica. */

const TREND = [28, 31, 30, 34, 36, 35, 38].map((value, index) => ({ label: `Semana ${index + 1}`, value }));
export const NUMBERS: readonly MetricRowItem[] = [
  { label: "Volvieron este mes", value: "38", caption: "de 52 que tocaba", icon: "refresh", tone: "positive", delta: 6, deltaLabel: "+6" },
  { label: "Se están alejando", value: "5", caption: "pasaron su ritmo", icon: "warning", tone: "negative" },
  { label: "Nuevos", value: "14", caption: "9 con cita en línea", icon: "users" },
  { label: "Ocupación", value: "71 %", caption: "de las horas abiertas", icon: "calendar" },
  { label: "Cancelaron", value: "6", caption: "4 el mismo día", icon: "clock" },
];
const LABEL = "Cómo va la clientela";
const bare = (item: MetricRowItem): MetricRowItem => ({ label: item.label, icon: item.icon, tone: item.tone });
const SERVICES = [{ id: "c", label: "Corte", value: 96 }, { id: "b", label: "Barba", value: 61 }, { id: "cb", label: "Corte y barba", value: 48 }, { id: "k", label: "Cejas", value: 19 }];

/** Las columnas salen del ancho de la ventana: en la miniatura se fijan con la misma clase que usaría el bloque a 1280 px. */
function Row({ count, loading = false }: { count: number; loading?: boolean }) {
  const items = NUMBERS.slice(0, count);
  return <MetricRow label={LABEL} items={loading ? items.map(bare) : items} loading={loading} className={count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-3" : "grid-cols-4"} />;
}

/** Cifras que se abren: cada una enseña quiénes son en un cajón. */
export function NumbersScene() {
  const [open, setOpen] = React.useState<MetricRowItem | null>(null);
  return (
    <div className="w-full">
      <MetricRow label={LABEL} items={NUMBERS.slice(0, 3).map((item) => ({ ...item, onOpen: () => setOpen(item), openLabel: `Ver: ${item.label}` }))} />
      <DetailDrawer open={open !== null} onClose={() => setOpen(null)} title={open?.label ?? ""} description="Diciembre" hero={{ eyebrow: String(open?.caption ?? ""), value: String(open?.value ?? "") }} />
    </div>
  );
}

export const metricRowVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "No se eligen columnas: salen de cuántas cifras hay.",
    items: [
      { id: "four", label: "Cuatro", note: "El pulso de un tablero. En tableta, dos y dos.", code: '<MetricRow label="Cómo va la clientela" items={cuatro} />', render: () => <Miniature width={1080} height={132} scale={0.42}><Row count={4} /></Miniature> },
      { id: "three", label: "Tres", note: "Lo que resume una lista, justo encima de ella.", code: '<MetricRow label="Resultados" items={tres} />', render: () => <Miniature width={860} height={132} scale={0.5}><Row count={3} /></Miniature> },
      { id: "stacked", label: "Al lado de una gráfica", note: "`stacked`: una debajo de otra y la gráfica a la izquierda.", code: '<MetricRow stacked label="Respuestas" items={dos} className="lg:col-span-4" />', render: () => <Miniature width={760} height={276} scale={0.5}><div className="grid grid-cols-3 gap-stack"><div className="col-span-2"><BarList title="Servicios más pedidos" items={SERVICES} className="h-full" /></div><MetricRow stacked label={LABEL} items={NUMBERS.slice(0, 2)} className="grid-cols-1 sm:grid-cols-1" /></div></Miniature> },
    ],
  },
  anatomy: {
    lead: "Cada tarjeta es una MetricCard. La fila pone el orden, el espacio y el nombre del conjunto.",
    render: () => (
      <Pinned pins={[{ left: "2%", top: "14%" }, { left: "2%", top: "52%" }, { left: "2%", top: "86%" }, { left: "30%", top: "14%" }, { left: "100%", top: "50%" }]}>
        <Miniature width={860} height={132} scale={0.48}>
          <Row count={3} />
        </Miniature>
      </Pinned>
    ),
    marks: ["Qué cuenta, en dos o tres palabras.", "La cifra y cuánto cambió.", "De dónde sale o contra qué se compara.", "El icono, con el color de cómo va.", "El mismo alto en toda la fila, aunque una diga más."],
  },
  cases: {
    items: [
      { id: "trend", label: "Con su tendencia", note: "La línea pequeña abajo, en todas o en ninguna.", code: 'items={[{ …, chart: <SparklineChart … />, chartPlacement: "bottom" }]}', span: "full", render: () => <Miniature width={860} height={152} scale={0.6}><MetricRow label={LABEL} className="grid-cols-3" items={NUMBERS.slice(0, 3).map((item) => ({ ...item, chart: <SparklineChart data={TREND} height={44} ariaLabel={`Tendencia de ${item.label}`} />, chartPlacement: "bottom" as const }))} /></Miniature> },
      { id: "permission", label: "Una que no toca", note: "El barbero no ve el dinero: esa entrada va en `false` y la fila se reacomoda.", code: "items={[visitas, puedeVerDinero && ingresos, nuevos]}", render: () => <Miniature width={580} height={132} scale={0.6}><MetricRow label={LABEL} className="grid-cols-2" items={[NUMBERS[0], false, NUMBERS[2]]} /></Miniature> },
      { id: "open", label: "Que se abren", note: "`onOpen` convierte la tarjeta en botón y abre su detalle.", code: 'items={[{ …, onOpen: verQuienes, openLabel: "Ver quiénes" }]}', render: () => <Miniature width={580} height={132} scale={0.6}><MetricRow label={LABEL} className="grid-cols-2" items={NUMBERS.slice(0, 2).map((item) => ({ ...item, onOpen: noop, openLabel: `Ver: ${item.label}` }))} /></Miniature> },
    ],
  },
  states: {
    lead: "La misma lista sirve antes y después de los datos: nada salta.",
    items: [
      { id: "loading", label: "Cargando", note: "Título e icono en su sitio; la cifra, en silueta.", code: "<MetricRow loading label={label} items={[{ label, icon }, …]} />", render: () => <Miniature width={860} height={132} scale={0.6}><Row count={3} loading /></Miniature> },
      { id: "ready", label: "Con datos", render: () => <Miniature width={860} height={132} scale={0.6}><Row count={3} /></Miniature> },
      { id: "none", label: "Sin datos todavía", note: "Un guion y por qué, nunca un cero que no es cierto.", code: 'value: "—", caption: "Aún nadie ha calificado"', render: () => <Miniature width={580} height={132} scale={0.7}><MetricRow label={LABEL} className="grid-cols-2" items={[{ label: "Calificación", value: "—", caption: "Aún nadie ha calificado", icon: "star" }, NUMBERS[2]]} /></Miniature> },
    ],
  },
  inAction: { lead: "Las tres cifras de una pantalla. Cada una abre lo que hay detrás.", hint: "Toca una cifra", render: () => <NumbersScene /> },
  rules: [
    {
      title: "Tres o cuatro, no todas",
      bad: { note: "Cinco cifras iguales: la quinta queda sola y ninguna manda.", render: () => <Miniature width={1080} height={276} scale={0.4}><Row count={5} /></Miniature> },
      good: { note: "Las que cambian una decisión hoy. Lo demás va en sus gráficas.", render: () => <Miniature width={860} height={132} scale={0.5}><Row count={3} /></Miniature> },
    },
    {
      title: "El color dice cómo va",
      bad: { note: "Un color por tarjeta, por variar: el rojo ya no avisa de nada.", render: () => <Miniature width={860} height={132} scale={0.5}><MetricRow label={LABEL} className="grid-cols-3" items={[{ ...NUMBERS[0], tone: "negative" }, { ...NUMBERS[2], tone: "warning" }, { ...NUMBERS[3], tone: "positive" }]} /></Miniature> },
      good: { note: "Rojo solo en lo que está mal; lo demás, neutro.", render: () => <Miniature width={860} height={132} scale={0.5}><Row count={3} /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa solo por las cifras que se abren y por su ayuda" },
    { key: "Enter / Espacio", does: "en una cifra que se abre, muestra su detalle" },
  ],
  checks: [
    { id: "label", title: "La fila tiene nombre", detail: "El lector de pantalla dice de qué son estas cifras.", code: 'label="Cómo va la clientela"' },
    { id: "loading", title: "Un solo armado", detail: "Cargando y con datos es el mismo bloque, con los mismos títulos.", code: "loading={query.isPending}" },
    { id: "open", title: "Lo que se abre lo dice", detail: "Con su propio nombre, no «ver más».", code: 'openLabel="Ver quiénes se están alejando"' },
    { id: "unique", title: "Títulos distintos", detail: "El título es la llave de cada tarjeta: dos iguales chocan.", code: 'label: "Nuevos"' },
  ],
  history: [{ date: "23 dic 2026", title: "De dos en dos en el teléfono", body: "Bajo 1024 px van dos por fila; si son impares, la primera a lo ancho. En media fila no salen el icono ni la gráfica del lado." }, { date: "18 dic 2026", title: "Nace MetricRow", body: "Doce filas de cifras de Clientes, Fidelización y Campañas, cada una con sus columnas, pasan a una sola." }],
};
