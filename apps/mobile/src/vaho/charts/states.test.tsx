import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { renderVaho } from "~/test/render";
import { BarList, CompositionDonut, DistributionBar, type ChartStates } from ".";

const ITEMS = [{ id: "a", label: "Corte", value: 12 }, { id: "b", label: "Barba", value: 8 }];
const CHARTS: [string, (states: ChartStates) => React.ReactElement][] = [
  ["BarList", (states) => <BarList title="Servicios" items={ITEMS} {...states} />],
  ["CompositionDonut", (states) => <CompositionDonut title="Servicios" slices={ITEMS} {...states} />],
  ["DistributionBar", (states) => <DistributionBar title="Servicios" segments={ITEMS} {...states} />],
];

describe.each(CHARTS)("los estados de %s", (_name, chart) => {
  test("cargando y con error, el título sigue y no se ven cifras", async () => {
    const onRetry = jest.fn();
    await renderVaho(chart({ loading: true }));
    expect(screen.getByText("Servicios")).toBeTruthy();
    expect(screen.getByLabelText("Cargando la gráfica")).toBeTruthy();
    expect(screen.queryByText("Corte")).toBeNull();
    await screen.rerender(chart({ error: "Revisa tu conexión.", onRetry }));
    expect(screen.getByText("Revisa tu conexión.")).toBeTruthy();
    expect(screen.queryByText("Corte")).toBeNull();
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("sin señal dice de cuándo es la cifra", async () => {
    await renderVaho(chart({ staleLabel: "Cifras de hace 2 h" }));
    expect(screen.getByText("Cifras de hace 2 h")).toBeTruthy();
    expect(screen.getByText("Corte")).toBeTruthy();
  });
});
