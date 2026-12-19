import * as React from "react";
import { ChartLegend, SegmentDonut, WaffleChart, goldCss, type ChartLegendProps } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import type { DocVisual } from "../../types";
import { Pinned } from "../../layout/visuals/shared";

/** La ficha de ChartLegend: la clientela por etapa y los comentarios por cómo suenan. */

const noop = () => undefined;
const STAGES = [
  { id: "ok", label: "Al día", value: 68, color: goldCss(1) },
  { id: "late", label: "Va tarde", value: 31, color: goldCss(0) },
  { id: "lost", label: "Se perdió", value: 12, color: "var(--color-negative)" },
];
const TONES = [
  { id: "good", label: "Positivos", value: 72, color: goldCss(0) },
  { id: "mixed", label: "De los dos", value: 12, color: goldCss(1) },
  { id: "bad", label: "Negativos", value: 16, color: "var(--color-negative)" },
];
const TOTAL = STAGES.reduce((sum, item) => sum + item.value, 0);

function Legend(props: Partial<ChartLegendProps>) {
  return <ChartLegend items={STAGES} onSelect={noop} aria-label="Clientes por etapa" {...props} />;
}

function Donut({ focus = null, size = 130, legend = true }: { focus?: string | null; size?: number; legend?: boolean }) {
  const [own, setOwn] = React.useState<string | null>(focus);
  const current = STAGES.find((item) => item.id === own);
  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentDonut segments={STAGES} size={size} thickness={16} focusId={own} onFocusChange={setOwn}>
        <span className="text-xl font-semibold tabular-nums text-text-primary">{current?.value ?? TOTAL}</span>
      </SegmentDonut>
      {legend && <Legend align="center" focusId={own} onFocusChange={setOwn} />}
    </div>
  );
}

const COMMENTS = [
  { who: "Santiago Pérez", text: "Mateo siempre me deja el corte como es.", tone: "good" },
  { who: "Andrés Gómez", text: "Buen corte, pero esperé media hora.", tone: "mixed" },
  { who: "Julián Torres", text: "Nadie contestó el teléfono.", tone: "bad" },
  { who: "Felipe Moreno", text: "La reserva en línea me salvó el día.", tone: "good" },
] as const;

/** Tocar una parte filtra los comentarios; tocarla otra vez los devuelve todos. */
function FilterScene() {
  const [focus, setFocus] = React.useState<string | null>(null);
  const [active, setActive] = React.useState<string | null>(null);
  const shown = COMMENTS.filter((item) => !active || item.tone === active);
  return (
    <div className="flex w-full max-w-xl flex-wrap items-start gap-6 text-left">
      <div className="flex items-center gap-4">
        <WaffleChart segments={TONES} size={140} focusId={focus ?? active} onFocusChange={setFocus} />
        <ChartLegend
          layout="stacked"
          className="w-32"
          aria-label="Filtrar por cómo suenan"
          items={TONES.map((item) => ({ ...item, value: `${item.value} %` }))}
          focusId={focus}
          onFocusChange={setFocus}
          selectedId={active}
          onSelect={(id) => setActive(active === id ? null : id)}
        />
      </div>
      <ListItemGroup className="min-w-56 flex-1">
        {shown.map((item) => (
          <ListItem key={item.who} size="sm" title={item.who} description={item.text} />
        ))}
      </ListItemGroup>
    </div>
  );
}

export const chartLegendVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Debajo o al lado de la gráfica. Toca una.",
    items: [
      { id: "inline", label: "inline", note: "En una línea, debajo de la gráfica.", code: '<ChartLegend items={partes} onSelect={abrir} />', render: () => <Legend /> },
      { id: "stacked", label: "stacked", note: "En columna, al lado: la cifra en grande debajo del nombre.", code: '<ChartLegend layout="stacked" items={partes} onSelect={abrir} />', render: () => <Legend layout="stacked" className="w-40" /> },
      { id: "filter", label: "Filtra", note: "Con `selectedId` cada parte se enciende y se apaga.", code: '<ChartLegend items={partes} selectedId={activa} onSelect={alternar} />', render: () => <Legend selectedId="late" /> },
      { id: "read", label: "Solo se lee", note: "Sin `onSelect` no hay botones.", code: "<ChartLegend items={partes} />", render: () => <Legend onSelect={undefined} /> },
    ],
  },
  anatomy: {
    lead: "Cada parte es un botón entero: color, nombre y cifra se tocan juntos.",
    render: () => (
      <Pinned pins={[{ left: "8%", top: "-20%" }, { left: "32%", top: "-20%" }, { left: "14%", top: "112%" }, { left: "54%", top: "112%" }]}>
        <Legend layout="stacked" className="w-56" items={[{ ...STAGES[1], hint: "de 111" }]} />
      </Pinned>
    ),
    marks: ["El color, el mismo de su parte en la gráfica.", "El nombre, que es lo que se lee.", "La cifra (value), ya escrita: «31», «28 %».", "Lo que la completa (hint): de cuántos, qué parte es."],
  },
  cases: {
    items: [
      { id: "donut", label: "Debajo de un anillo", note: "Centrada; la porción y su nombre se destacan juntos.", code: '<SegmentDonut focusId={foco} onFocusChange={setFoco} … />\n<ChartLegend align="center" focusId={foco} onFocusChange={setFoco} … />', render: () => <Donut /> },
      { id: "zero", label: "Con una parte en cero", note: "Se lee, pero no abre un detalle vacío.", code: '{ id: "lost", label: "Se perdió", value: 0, disabled: true }', render: () => <Legend items={[STAGES[0], STAGES[1], { ...STAGES[2], value: 0, disabled: true }]} /> },
      { id: "percent", label: "Con porcentaje y cuántos", note: "`value` y `hint` juntos: la parte y su base.", code: '{ value: "72 %", hint: "· 144" }', render: () => <ChartLegend items={TONES.map((item) => ({ ...item, value: `${item.value} %`, hint: `· ${item.value * 2}` }))} onSelect={noop} aria-label="Comentarios" /> },
    ],
  },
  states: {
    items: [
      { id: "rest", label: "En reposo", render: () => <Legend /> },
      { id: "focus", label: "Destacada", note: "Al pasar el ratón o llegar con el teclado, en la leyenda y en la gráfica.", render: () => <Donut focus="late" /> },
      { id: "active", label: "Filtrando", note: "Queda marcada hasta tocarla otra vez.", render: () => <Legend selectedId="lost" /> },
      { id: "off", label: "Sin nada detrás", note: "`disabled`: no es un botón.", render: () => <Legend items={[{ ...STAGES[2], value: 0, disabled: true }]} /> },
    ],
  },
  inAction: { lead: "Leer solo las quejas: tocar «Negativos» filtra los comentarios y la cuadrícula los señala.", hint: "Toca una parte; otra vez la quita", render: () => <FilterScene /> },
  rules: [
    {
      title: "El mismo color en los dos sitios",
      bad: { note: "La leyenda con otros colores: hay que adivinar cuál es cuál.", render: () => <div className="flex flex-col items-center gap-3"><Donut legend={false} size={110} /><Legend items={STAGES.map((item, index) => ({ ...item, color: ["var(--color-positive)", "var(--color-info)", "var(--color-caution)"][index] }))} /></div> },
      good: { note: "Las partes salen del mismo arreglo: color y orden coinciden.", render: () => <Donut size={110} /> },
    },
    {
      title: "La cifra, escrita",
      bad: { note: "Solo color y nombre: la cantidad hay que calcularla a ojo.", render: () => <Legend items={STAGES.map(({ id, label, color }) => ({ id, label, color }))} /> },
      good: { note: "Con su número, la gráfica se entiende aunque no se vea.", render: () => <Legend /> },
    },
    {
      title: "Lo vacío no se toca",
      bad: { note: "Un botón que abre un cajón sin nadie.", render: () => <Legend items={[STAGES[0], { ...STAGES[2], value: 0 }]} /> },
      good: { note: "`disabled`: el cero se lee y ya.", render: () => <Legend items={[STAGES[0], { ...STAGES[2], value: 0, disabled: true }]} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por cada parte que se toca y la destaca en la gráfica" },
    { key: "Enter / Espacio", does: "abre su detalle o enciende y apaga su filtro" },
  ],
  checks: [
    { id: "name", title: "La lista tiene nombre", detail: "Dice qué partes son.", code: 'aria-label="Clientes por etapa"' },
    { id: "color", title: "No depende del color", detail: "Cada parte lleva su nombre y su cifra al lado del punto.", code: '{ label: "Va tarde", value: 31 }' },
    { id: "hidden", title: "La gráfica va aparte", detail: "El dibujo es `aria-hidden`: lo que se lee y se recorre es esto.", code: "<SegmentDonut … />" },
    { id: "one", title: "Un solo gesto por tablero", detail: "O todas abren su detalle o todas filtran.", code: "onSelect={abrirDetalle}" },
    { id: "pressed", title: "El filtro se anuncia", detail: "Con `selectedId` cada parte dice si está puesta.", code: "aria-pressed={selectedId === id}" },
  ],
  history: [
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Pasa de Fidelización al sistema", body: "Las leyendas de cinco gráficas pasan a ser una sola pieza." },
  ],
};
