import { fireEvent, screen } from "@testing-library/react-native";
import { PixelRatio, Text } from "react-native";

import { FilterTiles } from "~/vaho/filters";
import { renderVaho } from "~/test/render";
import { listBlockRowClass } from "./ListBlockRow";
import { ListItem } from "./ListItem";

const row = <ListItem title="Juan Sebastián Rodríguez Castellanos" description="Corte y barba" meta="US$ 50" badge={<Text>Sin confirmar</Text>} />;
const withFontScale = (fontScale: number) => jest.spyOn(PixelRatio, "getFontScale").mockReturnValue(fontScale);

describe("ListItem", () => {
  afterEach(() => jest.restoreAllMocks());

  test("el nombre puede ocupar dos líneas y el detalle es lo que se corta", async () => {
    withFontScale(1);
    await renderVaho(row);
    expect(screen.getByText("Juan Sebastián Rodríguez Castellanos").props.numberOfLines).toBe(2);
    expect(screen.getByText("Corte y barba").props.numberOfLines).toBe(1);
    expect(screen.getByText("Sin confirmar")).toBeTruthy();
  });

  test("con la letra grande del teléfono el detalle ya no se corta", async () => {
    withFontScale(1.5);
    await renderVaho(row);
    expect(screen.getByText("Corte y barba").props.numberOfLines).toBeUndefined();
  });
});

describe("ListBlockRow", () => {
  test("toda fila va en el margen de la pantalla y solo la primera y la última cierran el bloque", () => {
    expect(listBlockRowClass(false, false)).toContain("mx-page");
    expect(listBlockRowClass(false, false)).not.toMatch(/rounded/);
    expect(listBlockRowClass(true, false)).toContain("rounded-t-2xl");
    expect(listBlockRowClass(false, true)).toContain("rounded-b-2xl");
  });
});

describe("FilterTiles", () => {
  test("lleva «Filtros» delante y elige de un toque", async () => {
    const onChange = jest.fn();
    await renderVaho(<FilterTiles label="Clientes" items={[{ value: "all", label: "Todos" }, { value: "due", label: "Por volver", count: 4 }]} value="all" onChange={onChange} leading={<Text>Filtros</Text>} />);
    expect(screen.getByText("Filtros")).toBeTruthy();
    await fireEvent.press(screen.getByText("Por volver"));
    expect(onChange).toHaveBeenCalledWith("due");
  });
});
