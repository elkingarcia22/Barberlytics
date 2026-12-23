import { fireEvent, screen } from "@testing-library/react-native";
import { Alert } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { DetailDrawerScreen, MetricRow, useDetailDrawer, type DetailDrawerProps } from "~/vaho/blocks";
import { JourneyLoop } from "~/vaho/data-display";
import { Text } from "~/vaho/typography";
import { renderVaho } from "~/test/render";

import { BarChart, BarList, CartesianChart, ChartCard, ChartLegend, ChartShell, CompositionDonut, DistributionBar, HeatmapChart, MetricCard } from ".";

let mockParams: { id?: string } = {};
const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock("expo-router", () => ({
  useNavigation: () => ({ setOptions: jest.fn() }),
  useLocalSearchParams: () => mockParams,
  router: { push: (...args: unknown[]) => mockPush(...args), back: () => mockBack() },
  Stack: { Screen: () => null },
}));

const SPEC: ChartSpec = {
  categories: ["Lun", "Mar", "Dom"],
  series: [{ id: "v", label: "Citas", kind: "bar", values: [14, 1230, null] }],
  summary: "El martes fue el más lleno",
};
const step = (name: string) => ({ nativeEvent: { actionName: name } });

beforeEach(() => jest.clearAllMocks());

describe("MetricCard", () => {
  test("se lee de una vez: qué mide, cuánto, cómo va y con qué se compara", async () => {
    const onOpen = jest.fn();
    await renderVaho(<MetricCard label="Citas" value={1240} delta={12} deltaLabel="+12 %" caption="este mes" onOpen={onOpen} />);
    await fireEvent.press(screen.getByLabelText("Citas, 1.240, +12 %, va bien, este mes"));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  test("sin medición dice «Sin datos» y no enseña una variación", async () => {
    await renderVaho(<MetricCard label="Calificación" value={null} delta={3} />);
    expect(screen.getByText("Sin datos")).toBeTruthy();
    expect(screen.queryByText("+3")).toBeNull();
  });
  test("cargando no se puede abrir, y la «i» explica qué mide", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    const onOpen = jest.fn();
    await renderVaho(<MetricCard label="Ocupación" value={80} loading onOpen={onOpen} hint="Horas ocupadas" />);
    expect(screen.queryByRole("button", { name: /Ocupación, / })).toBeNull();
    await fireEvent.press(screen.getByLabelText("Qué mide Ocupación"));
    expect(alert).toHaveBeenCalledWith("Ocupación", "Horas ocupadas");
  });
});

test("MetricRow se salta las que no tocan y sin ninguna no pinta nada", async () => {
  const view = await renderVaho(<MetricRow label="Hoy" items={[false, { label: "Citas", value: 4 }, null]} />);
  expect(screen.getByLabelText("Citas, 4")).toBeTruthy();
  await view.rerender(<MetricRow label="Hoy" items={[false, null]} />);
  expect(screen.queryByLabelText("Hoy")).toBeNull();
});

describe("CartesianChart", () => {
  test("el lector la recorre punto por punto, y un día cerrado no es cero", async () => {
    await renderVaho(<CartesianChart spec={SPEC} />);
    const chart = screen.getByLabelText("El martes fue el más lleno");
    await fireEvent(chart, "accessibilityAction", step("increment"));
    expect(screen.getByText("Lun · 14")).toBeTruthy();
    await fireEvent(chart, "accessibilityAction", step("increment"));
    expect(screen.getByText("Mar · 1.230")).toBeTruthy();
    await fireEvent(chart, "accessibilityAction", step("increment"));
    expect(screen.getByText("Dom · sin datos")).toBeTruthy();
    await fireEvent(chart, "accessibilityAction", step("increment"));
    expect(screen.getByText("Dom · sin datos")).toBeTruthy();
  });
  test("si el periodo nuevo trae menos puntos, vuelve al titular", async () => {
    const view = await renderVaho(<CartesianChart spec={SPEC} />);
    await fireEvent(screen.getByLabelText(SPEC.summary), "accessibilityAction", step("decrement"));
    expect(screen.getByText("Dom · sin datos")).toBeTruthy();
    await view.rerender(<CartesianChart spec={{ ...SPEC, categories: ["Lun"], series: [{ ...SPEC.series[0], values: [3] }] }} />);
    expect(screen.getByText(SPEC.summary)).toBeTruthy();
  });
});

test("ChartShell: el error manda sobre cargando y vacío, y se puede reintentar", async () => {
  const onRetry = jest.fn();
  const view = await renderVaho(<ChartShell error="Sin conexión" loading empty onRetry={onRetry} />);
  await fireEvent.press(screen.getByText("Intentar de nuevo"));
  expect(onRetry).toHaveBeenCalledTimes(1);
  await view.rerender(<ChartShell loading empty />);
  expect(screen.getByLabelText("Cargando la gráfica")).toBeTruthy();
  await view.rerender(<ChartShell empty />);
  expect(screen.getByText("Sin datos en este periodo")).toBeTruthy();
});

test("ChartCard sin ningún dato dice que está vacía y abre desde su botón", async () => {
  const onOpen = jest.fn();
  await renderVaho(<ChartCard title="Citas" onOpen={onOpen} spec={{ ...SPEC, series: [{ ...SPEC.series[0], values: [null, null, null] }] }} />);
  expect(screen.getByText("Sin datos en este periodo")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Ver detalle: Citas"));
  expect(onOpen).toHaveBeenCalledTimes(1);
});

describe("ChartLegend", () => {
  const items = [{ id: "a", label: "Tarjeta", color: "#000000", value: "10" }];
  test("el primer toque destaca y el segundo abre", async () => {
    const [onFocusChange, onSelect] = [jest.fn(), jest.fn()];
    const view = await renderVaho(<ChartLegend items={items} onFocusChange={onFocusChange} onSelect={onSelect} />);
    await fireEvent.press(screen.getByLabelText("Tarjeta, 10"));
    expect(onFocusChange).toHaveBeenCalledWith("a");
    expect(onSelect).not.toHaveBeenCalled();
    await view.rerender(<ChartLegend items={items} focusId="a" onFocusChange={onFocusChange} onSelect={onSelect} />);
    await fireEvent.press(screen.getByLabelText("Tarjeta, 10"));
    expect(onSelect).toHaveBeenCalledWith("a");
  });
  test("cuando filtra, un toque basta", async () => {
    const onSelect = jest.fn();
    await renderVaho(<ChartLegend items={items} selectedId={null} onFocusChange={jest.fn()} onSelect={onSelect} />);
    await fireEvent.press(screen.getByLabelText("Tarjeta, 10"));
    expect(onSelect).toHaveBeenCalledWith("a");
  });
});

test("CompositionDonut: al destacar una parte, el centro dice la suya; en cero no hay anillo", async () => {
  const slices = [{ id: "a", label: "Tarjeta", value: 75 }, { id: "b", label: "Efectivo", value: 25 }];
  const view = await renderVaho(<CompositionDonut title="Cómo pagan" slices={slices} />);
  expect(screen.getByText("100")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Tarjeta, 75"));
  expect(screen.getByText("75 %")).toBeTruthy();
  await view.rerender(<CompositionDonut title="Cómo pagan" slices={[{ id: "a", label: "Tarjeta", value: 0 }]} />);
  expect(screen.getByText("Sin datos en este periodo")).toBeTruthy();
});

test("DistributionBar no pinta el tramo en cero, pero la leyenda lo cuenta", async () => {
  await renderVaho(<DistributionBar unit="citas" segments={[{ id: "a", label: "Mañana", value: 4 }, { id: "b", label: "Noche", value: 0 }]} />);
  expect(screen.queryByTestId("segment-b", { includeHiddenElements: true })).toBeNull();
  expect(screen.getByLabelText("Noche, 0 citas, 0 %")).toBeTruthy();
});

test("BarList ordena, dice el puesto y abre las que faltan", async () => {
  await renderVaho(<BarList limit={1} unit="citas" items={[{ id: "a", label: "Andrés", value: 2 }, { id: "b", label: "Mateo", value: 9 }]} />);
  expect(screen.getByLabelText("Mateo, 9 citas, 1.º de 2")).toBeTruthy();
  expect(screen.queryByText("Andrés")).toBeNull();
  await fireEvent.press(screen.getByText("Ver todos (2)"));
  expect(screen.getByLabelText("Andrés, 2 citas, 2.º de 2")).toBeTruthy();
});

test("BarChart con nombres largos se acuesta; con negativos se queda de pie", async () => {
  const view = await renderVaho(<BarChart title="Citas" seriesName="Citas" data={[{ label: "Andrés Gómez", value: 4 }]} />);
  expect(screen.getByLabelText("Andrés Gómez, 4 citas")).toBeTruthy();
  await view.rerender(<BarChart title="Citas" seriesName="Citas" data={[{ label: "Andrés Gómez", value: -4 }]} />);
  expect(screen.queryByLabelText("Andrés Gómez, -4 citas")).toBeNull();
});

test("HeatmapChart: el cero se lee y la casilla sin dato se salta", async () => {
  await renderVaho(<HeatmapChart title="Agenda" seriesName="Citas" summary="Lunes lleno" xLabels={["Lun", "Mar", "Mié"]} yLabels={["8–10"]} data={[{ x: "Lun", y: "8–10", value: 0 }, { x: "Mié", y: "8–10", value: 3 }]} />);
  const grid = screen.getByLabelText("Lunes lleno");
  await fireEvent(grid, "accessibilityAction", step("increment"));
  expect(screen.getByText("Lun, 8–10 · Citas: 0")).toBeTruthy();
  await fireEvent(grid, "accessibilityAction", step("increment"));
  expect(screen.getByText("Mié, 8–10 · Citas: 3")).toBeTruthy();
});

test("JourneyLoop: la etapa con personas se abre y dice su lugar", async () => {
  const onSelect = jest.fn();
  await renderVaho(<JourneyLoop accessibilityLabel="Camino" path={[{ id: "n", label: "Nuevos", value: "64", onSelect }, { id: "f", label: "Frecuentes", value: "24" }]} loop={[{ id: "p", label: "Perdidos", value: "11" }]} transitions={["48 % vuelve"]} outLabel="Se van" backLabel="Vuelven" />);
  await fireEvent.press(screen.getByLabelText("Nuevos, 64, etapa 1 de 2"));
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(screen.getByText("48 % vuelve")).toBeTruthy();
});

describe("DetailDrawer", () => {
  let open: () => void = () => undefined;
  function Page(props: DetailDrawerProps) {
    open = useDetailDrawer(props);
    return null;
  }
  /** Monta la pantalla, abre la hoja y devuelve cómo pintar las dos con otro contenido. */
  const show = async (props: DetailDrawerProps) => {
    const view = await renderVaho(<><Page {...props} />{null}</>);
    open();
    mockParams = mockPush.mock.lastCall![0].params;
    const both = (next: DetailDrawerProps) => view.rerender(<><Page {...next} /><DetailDrawerScreen /></>);
    await both(props);
    return both;
  };

  test("sigue vivo con la hoja abierta y no enseña las pestañas en cero", async () => {
    const tabs = [{ id: "a", label: "Hoy", count: 0, body: null }];
    const update = await show({ title: "Citas", hero: { eyebrow: "Citas", value: "18" }, tabs, empty: "Nada por aquí" });
    expect(screen.getByText("18")).toBeTruthy();
    expect(screen.getByText("Nada por aquí")).toBeTruthy();
    await update({ title: "Citas", hero: { eyebrow: "Citas", value: "19" }, tabs });
    expect(screen.getByText("19")).toBeTruthy();
  });
  test("al volver de una persona sigue en la pestaña en la que estaba", async () => {
    const tabs = [{ id: "a", label: "Van tarde", count: 1, body: <Text>Ana</Text> }, { id: "b", label: "Se perdieron hace más de tres meses", count: 1, body: <Text>Carlos</Text> }];
    const update = await show({ title: "Clientes", tabs });
    await fireEvent.press(screen.getByRole("tab", { name: /Se perdieron/ }));
    await update({ title: "Clientes", tabs, subpage: { title: "Carlos", onBack: () => undefined, content: <Text>Su ficha</Text> } });
    expect(screen.getByText("Su ficha")).toBeTruthy();
    await update({ title: "Clientes", tabs });
    expect(screen.getByText("Carlos")).toBeTruthy();
  });
  test("ir a otra pantalla cierra antes la hoja", async () => {
    const order: string[] = [];
    mockBack.mockImplementation(() => order.push("cierra"));
    await show({ title: "Citas", destination: { id: "x", label: "Ver en Seguimiento", onSelect: () => order.push("abre") } });
    await fireEvent.press(screen.getByText("Ver en Seguimiento"));
    expect(order).toEqual(["cierra", "abre"]);
  });
  test("una hoja sin su pantalla lo dice", async () => {
    mockParams = { id: "otra" };
    await renderVaho(<DetailDrawerScreen />);
    expect(screen.getByText("Este detalle ya no está abierto")).toBeTruthy();
  });
});

/** Cuántos iconos hay pintados: son decorativos y no tienen nombre que buscar. */
const icons = () => (JSON.stringify(screen.toJSON()).match(/"RNSVGSvgView(Android)?"/g) ?? []).length;

test("lo que se abre lleva flecha; lo que solo se lee, no", async () => {
  const items = [{ id: "corte", label: "Corte clásico", value: 9 }];
  const readOnly = await renderVaho(<BarList items={items} />);
  expect(icons()).toBe(0);
  await readOnly.unmount();
  const opens = await renderVaho(<BarList items={items} onItemClick={jest.fn()} />);
  expect(icons()).toBe(1);
  await opens.unmount();
  await renderVaho(<MetricCard label="Volvieron este mes" value="38" onOpen={jest.fn()} />);
  expect(icons()).toBe(1);
});
