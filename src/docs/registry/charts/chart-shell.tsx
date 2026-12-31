import * as React from "react";
import { DetailDrawer } from "@/components/blocks";
import { ChartShell, type EChartsOption } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Progress } from "@/components/ui/progress";
import { defineEntry, definePlayground } from "../types";
import { ThemedChart } from "./themed";
import { chartShellVisual } from "./visuals/foundationVisuals";

const BARBEROS = ["Mateo", "Daniela", "Camilo", "Julián", "Andrés"];
const CITAS = [42, 38, 31, 27, 19];
const HORAS_CON_CITA = [37, 23, 31, 32, 38];
const HORAS_ABIERTAS = [50, 45, 45, 50, 44];

const shellOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  xAxis: { type: "category", data: BARBEROS },
  yAxis: { type: "value" },
  series: [{ name: "Citas", type: "bar", data: CITAS, barMaxWidth: 40 }],
};

const STATES = ["datos", "cargando", "vacío", "error"] as const;
const ERROR_MESSAGE = "No hay conexión con los informes.";

function stateAttrs(state: string): string {
  if (state === "cargando") return " loading";
  if (state === "vacío") return " empty";
  if (state === "error") return `\n  error="${ERROR_MESSAGE}"`;
  return "";
}

interface BarberWeek {
  name: string;
  income: number;
  visits: number;
  top: readonly { service: string; count: number }[];
}

const BARBER_WEEK: readonly BarberWeek[] = [
  { name: "Kevin", income: 1240000, visits: 31, top: [{ service: "Corte + barba", count: 14 }, { service: "Corte clásico", count: 11 }, { service: "Afeitado", count: 6 }] },
  { name: "Brayan", income: 980000, visits: 27, top: [{ service: "Corte clásico", count: 15 }, { service: "Barba", count: 8 }, { service: "Cejas", count: 4 }] },
  { name: "Jhon", income: 860000, visits: 25, top: [{ service: "Corte clásico", count: 10 }, { service: "Corte niño", count: 9 }, { service: "Barba", count: 6 }] },
  { name: "Esteban", income: 720000, visits: 19, top: [{ service: "Corte + barba", count: 9 }, { service: "Diseño", count: 6 }, { service: "Barba", count: 4 }] },
];

const money = (value: number) => `$${value.toLocaleString("es-CO")}`;

const weekOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  xAxis: { type: "category", data: BARBER_WEEK.map((barber) => barber.name) },
  yAxis: { type: "value" },
  series: [{ name: "Ingresos", type: "bar", data: BARBER_WEEK.map((barber) => barber.income), barMaxWidth: 40, cursor: "pointer" }],
};

/** Métricas de la sucursal: tocar la barra de un barbero abre su semana en un cajón. */
function IncomeByBarber() {
  const [picked, setPicked] = React.useState<BarberWeek | null>(null);
  return (
    <div className="w-full max-w-xl">
      <ThemedChart>
        <ChartShell
          option={weekOption}
          height={240}
          ariaLabel="Ingresos por barbero esta semana"
          summary={
            <ul>
              {BARBER_WEEK.map((barber) => (
                <li key={barber.name}>
                  <button type="button" onClick={() => setPicked(barber)}>
                    {barber.name}: {money(barber.income)}
                  </button>
                </li>
              ))}
            </ul>
          }
          footer="Sucursal Chapinero · semana del 15 al 21 de dic · toca una barra para ver su detalle"
          onChartReady={(chart) => {
            chart.on("click", (params) => {
              const barber = BARBER_WEEK[(params as { dataIndex?: number }).dataIndex ?? -1];
              if (barber) setPicked(barber);
            });
          }}
        />
      </ThemedChart>
      <DetailDrawer
        open={picked !== null}
        onClose={() => setPicked(null)}
        title={picked ? `La semana de ${picked.name}` : undefined}
        description="Sucursal Chapinero · 15 al 21 de dic"
        hero={
          picked
            ? {
                eyebrow: "Ingresos de la semana",
                value: money(picked.income),
                stats: [
                  { label: "Citas cobradas", value: String(picked.visits) },
                  { label: "Ticket promedio", value: money(Math.round(picked.income / picked.visits)) },
                ],
              }
            : undefined
        }
        destination={{ label: "Ver en Nómina", onSelect: () => setPicked(null) }}
      >
        {picked && (
          <ListItemGroup>
            {picked.top.map((item) => (
              <ListItem key={item.service} size="sm" title={item.service} description={`${item.count} citas`} />
            ))}
          </ListItemGroup>
        )}
      </DetailDrawer>
    </div>
  );
}

export const chartShellEntry = defineEntry({
  id: "chart-shell",
  name: "ChartShell",
  group: "charts",
  description:
    "El contenedor estructural de todo gráfico: gestiona los cuatro estados (datos, cargando, vacío y error), anuncia el lienzo como region role=\"img\" y expone un resumen solo para lectores de pantalla. Renderiza EChart por defecto o cualquier contenido que pases como hijos, y en esta docs se remonta al cambiar de tema.",
  importPath: 'import { ChartShell } from "@/components/charts"',
  sourcePath: "src/components/charts/ChartShell.tsx",
  status: "stable",
  tags: ["echarts", "a11y"],
  playground: definePlayground({
    controls: {
      state: { type: "select", label: "Estado", options: STATES, default: "datos" },
      height: { type: "number", label: "height (px)", default: 260, min: 160, max: 420, step: 20 },
      withFooter: { type: "boolean", label: "Con footer", default: true },
    },
    layout: "stretch",
    render: ({ state, height, withFooter }) => (
      <ThemedChart>
        <ChartShell
          option={shellOption}
          height={height}
          loading={state === "cargando"}
          empty={state === "vacío"}
          error={state === "error" ? ERROR_MESSAGE : null}
          ariaLabel="Citas por barbero"
          footer={withFooter ? "Fuente: citas cobradas · corte al 19 de diciembre" : undefined}
        />
      </ThemedChart>
    ),
    code: ({ state, height, withFooter }) => `<ChartShell
  option={option}
  height={${height}}${stateAttrs(state)}
  ariaLabel="Citas por barbero"${withFooter ? '\n  footer="Fuente: citas cobradas · corte al 19 de diciembre"' : ""}
/>`,
  }),
  examples: [
    {
      id: "with-summary",
      title: "Con resumen accesible",
      description: "El summary se renderiza sr-only: un lector de pantalla obtiene los valores sin depender del canvas.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<ChartShell
  option={option}
  height={260}
  ariaLabel="Citas por barbero"
  summary={
    <ul>
      {barberos.map((barbero, i) => (
        <li key={barbero}>{barbero}: {citas[i]} citas</li>
      ))}
    </ul>
  }
/>`,
      render: () => (
        <ThemedChart>
          <ChartShell
            option={shellOption}
            height={260}
            ariaLabel="Citas por barbero"
            summary={
              <ul>
                {BARBEROS.map((barbero, index) => (
                  <li key={barbero}>
                    {barbero}: {CITAS[index]} citas
                  </li>
                ))}
              </ul>
            }
          />
        </ThemedChart>
      ),
    },
    {
      id: "error",
      title: "Estado de error",
      description: "Si error tiene valor gana sobre loading y empty. Es un bloque inline, no una Card, para no anidar bordes dentro de ChartCard.",
      layout: "stretch",
      code: `<ChartShell
  option={option}
  height={200}
  error="No hay conexión con los informes."
/>`,
      render: () => <ChartShell option={shellOption} height={200} error={ERROR_MESSAGE} />,
    },
    {
      id: "custom-children",
      title: "Contenido propio",
      description: "Con hijos, ChartShell ignora option y solo aporta la estructura, la altura y el footer. Útil para visualizaciones en HTML puro.",
      layout: "stretch",
      code: `<ChartShell
  height="auto"
  ariaLabel="Ocupación por barbero"
  footer="Ocupación de la semana, por barbero"
>
  <ul className="flex flex-col gap-3">
    {barberos.map((barbero, i) => (
      <li key={barbero} className="grid grid-cols-[96px_1fr_40px] items-center gap-3 text-sm">
        <span>{barbero}</span>
        <Progress value={(horasConCita[i] / horasAbiertas[i]) * 100} />
        <span className="text-right text-muted-foreground">{Math.round((horasConCita[i] / horasAbiertas[i]) * 100)}%</span>
      </li>
    ))}
  </ul>
</ChartShell>`,
      render: () => (
        <ChartShell height="auto" ariaLabel="Ocupación por barbero" footer="Ocupación de la semana, por barbero">
          <ul className="flex flex-col gap-3">
            {BARBEROS.map((barbero, index) => {
              const percent = Math.round((HORAS_CON_CITA[index] / HORAS_ABIERTAS[index]) * 100);
              return (
                <li key={barbero} className="grid grid-cols-[96px_1fr_40px] items-center gap-3 text-sm">
                  <span>{barbero}</span>
                  <Progress value={percent} aria-hidden="true" />
                  <span className="text-right text-muted-foreground">{percent}%</span>
                </li>
              );
            })}
          </ul>
        </ChartShell>
      ),
    },
  ],
  props: [
    { name: "option", type: "EChartsOption", description: "Option para el EChart interno. Se ignora si hay hijos." },
    { name: "height", type: "number | string", default: "300", description: "Alto del área del gráfico; se aplica al region y al EChart." },
    { name: "loading", type: "boolean", default: "false", description: "Overlay de Skeleton." },
    { name: "empty", type: "boolean", default: "false", description: "Overlay de estado vacío." },
    { name: "error", type: "string | null", default: "null", description: "Mensaje de error; reemplaza el gráfico y tiene prioridad sobre loading y empty." },
    { name: "ariaLabel", type: "string", default: '"Gráfico"', description: "Etiqueta del region role=\"img\" y del section." },
    { name: "summary", type: "React.ReactNode", description: "Resumen sr-only con los datos del gráfico." },
    { name: "footer", type: "React.ReactNode", description: "Contenido bajo el gráfico, en texto secundario." },
    { name: "children", type: "React.ReactNode", description: "Sustituye al EChart por contenido propio." },
    { name: "className", type: "string", description: "Clases para el section raíz." },
    { name: "onChartReady", type: "(instance: EChartsInstance) => void", description: "Se reenvía al EChart interno." },
    { name: "loadingShape", type: '"bar" | "line" | "donut"', default: '"bar"', description: "Silueta del skeleton mientras carga. Que coincida con la gráfica." },
  ],
  choose: {
    when: ["Se arma una tarjeta propia y el gráfico necesita sus estados y su resumen hablado."],
    instead: [
      { need: "También hacen falta el título y la tarjeta", use: "chart-card" },
      { need: "Solo se pinta el gráfico, sin estados", use: "echart" },
    ],
  },
  guidelines: {
    do: [
      "Pasa siempre un ariaLabel descriptivo: es lo único que lee un lector de pantalla del canvas.",
      "Aporta summary cuando los valores importan para tomar una decisión.",
      "Usa el footer para la fuente y la fecha de corte de los datos.",
    ],
    dont: [
      "No lo uses suelto en una pantalla: envuélvelo con ChartCard o una Card para darle título visible.",
      "No dupliques el estado de error con un toast; el shell ya lo muestra en contexto.",
    ],
  },
  related: ["echart", "chart-card", "card"],
  visual: {
    ...chartShellVisual,
    inAction: {
      lead: "Métricas de la sucursal: los ingresos de la semana por barbero. Tocar una barra abre su semana en un cajón; la lista oculta hace lo mismo con lector de pantalla.",
      hint: "Toca una barra",
      render: () => <IncomeByBarber />,
    },
  },
});
