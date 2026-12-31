import { fireEvent, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import { Badge, StatusBadge } from "~/vaho/data-display";
import { FilterTiles } from "~/vaho/filters";
import { withFontScale } from "~/test/fontScale";
import { renderVaho } from "~/test/render";
import { listBlockRowClass } from "./ListBlockRow";
import { ListItem, ListSection } from "./ListItem";

const row = <ListItem title="Juan Sebastián Rodríguez Castellanos" description="Corte y barba" meta="US$ 50" badge={<Text>Sin confirmar</Text>} />;

describe("ListItem", () => {
  test("el nombre puede ocupar dos líneas y el detalle es lo que se corta", async () => {
    await withFontScale(1);
    await renderVaho(row);
    expect(screen.getByText("Juan Sebastián Rodríguez Castellanos").props.numberOfLines).toBe(2);
    expect(screen.getByText("Corte y barba").props.numberOfLines).toBe(1);
    expect(screen.getByText("Sin confirmar")).toBeTruthy();
  });

  test("con la letra grande del teléfono el detalle ya no se corta", async () => {
    await withFontScale(1.5);
    await renderVaho(row);
    expect(screen.getByText("Corte y barba").props.numberOfLines).toBeUndefined();
  });
});

describe("lo que dice el lector de la fila", () => {
  test.each([
    ["StatusBadge con su texto", <StatusBadge key="a" status="pending" />, undefined, "Ana, Pendiente"],
    ["Badge", <Badge key="b">Nuevo</Badge>, undefined, "Ana, Nuevo"],
    ["otra cosa, con badgeLabel", <Text key="c">★</Text>, "Favorita", "Ana, Favorita"],
  ])("%s", async (_, badge, badgeLabel, label) => {
    await renderVaho(<ListItem title="Ana" badge={badge} badgeLabel={badgeLabel} />);
    expect(screen.getByLabelText(label)).toBeTruthy();
  });
});

describe("ListSection records", () => {
  const row = <ListItem title="Mateo" description="Hace 3 días" footer="Massachusetts" onPress={() => undefined} />;

  test("en tarjeta sale el dato del pie; en un bloque, no", async () => {
    await renderVaho(<ListSection records>{row}</ListSection>);
    expect(screen.getByText("Massachusetts")).toBeTruthy();
    await screen.unmount();
    await renderVaho(<ListSection>{row}</ListSection>);
    expect(screen.queryByText("Massachusetts")).toBeNull();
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
    await renderVaho(<FilterTiles label="Clientes" items={[{ value: "all", label: "Todos" }, { value: "due", label: "Por volver", count: 4 }]} value="all" onValueChange={onChange} leading={<Text>Filtros</Text>} />);
    expect(screen.getByText("Filtros")).toBeTruthy();
    await fireEvent.press(screen.getByText("Por volver"));
    expect(onChange).toHaveBeenCalledWith("due");
  });
});
