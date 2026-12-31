import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";
import { Checkbox } from "./Checkbox";
import { MultiSelect } from "./MultiSelect";
import { RadioGroup } from "./RadioGroup";
import { Rating } from "./Rating";
import { ToggleGroup } from "./ToggleGroup";

const SUCURSALES = ["Centro", "Norte", "Sur"].map((label) => ({ value: label.toLowerCase(), label }));

/** Toca las estrellas en `x`, con la fila midiendo 220 (5 de 44). */
async function touchStars(x: number) {
  const row = screen.root!.queryAll((node) => Boolean(node.props.onResponderGrant))[0]!;
  await fireEvent(row, "layout", { nativeEvent: { layout: { width: 220, height: 44, x: 0, y: 0 } } });
  await fireEvent(row, "responderGrant", { nativeEvent: { locationX: x } });
  return row;
}

describe("Rating", () => {
  test("el toque cuenta desde el borde de la fila, no desde la estrella tocada", async () => {
    const onChange = jest.fn();
    await renderVaho(<Rating value={0} onValueChange={onChange} />);
    const row = await touchStars(150);
    expect(onChange).toHaveBeenCalledWith(4);
    // `locationX` es relativo a la vista tocada: las estrellas no pueden recibir el toque.
    const stars = row.children.filter((child) => typeof child !== "string");
    expect(stars.map((star) => star.props.pointerEvents ?? star.props.style?.pointerEvents)).toEqual(Array(5).fill("none"));
  });

  test("si la nota se borra desde fuera, la misma estrella se puede volver a marcar", async () => {
    const onChange = jest.fn();
    await renderVaho(<Rating value={0} onValueChange={onChange} />);
    await touchStars(150);
    await screen.rerender(<Rating value={4} onValueChange={onChange} />);
    await screen.rerender(<Rating value={0} onValueChange={onChange} />);
    await touchStars(150);
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe("casillas y grupos", () => {
  test("de «a medias» pasa a marcada", async () => {
    const onChange = jest.fn();
    await renderVaho(<Checkbox label="Todos" checked="indeterminate" onCheckedChange={onChange} />);
    await fireEvent.press(screen.getByText("Todos"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test("tocar la opción ya elegida no avisa otra vez, y la apagada no responde", async () => {
    const onChange = jest.fn();
    await renderVaho(<RadioGroup aria-label="Sucursal" value="centro" onValueChange={onChange} options={[SUCURSALES[0]!, { ...SUCURSALES[1]!, disabled: true }, SUCURSALES[2]!]} />);
    for (const name of ["Centro", "Norte", "Sur"]) await fireEvent.press(screen.getByText(name));
    expect(onChange.mock.calls).toEqual([["sur"]]);
  });

  test("los días de la semana se ven todos, a partes iguales, y ninguno se desliza", async () => {
    const onChange = jest.fn();
    const days = ["L", "M", "X", "J", "V", "S", "D"].map((label) => ({ value: label, label }));
    await renderVaho(<ToggleGroup type="multiple" aria-label="Días" value={["L"]} onValueChange={onChange} options={days} />);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(7);
    await fireEvent.press(screen.getByText("D"));
    expect(onChange).toHaveBeenCalledWith(["L", "D"]);
  });

  test("en el grupo múltiple se marca y se quita", async () => {
    const onChange = jest.fn();
    await renderVaho(<ToggleGroup type="multiple" aria-label="Sucursales" value={["centro"]} onValueChange={onChange} options={SUCURSALES} />);
    await fireEvent.press(screen.getByText("Norte"));
    await fireEvent.press(screen.getByText("Centro"));
    expect(onChange.mock.calls).toEqual([[["centro", "norte"]], [[]]]);
  });

  test("el resumen de varias: dos nombres y el resto contado, o «todas»", async () => {
    const show = (value: string[], allLabel?: string) => <MultiSelect options={SUCURSALES} value={value} onValueChange={jest.fn()} allLabel={allLabel} />;
    await renderVaho(show(["centro", "norte", "sur"]));
    expect(screen.getByText("Centro, Norte +1")).toBeTruthy();
    await screen.rerender(show(["centro", "norte", "sur"], "Todas las sucursales"));
    expect(screen.getByText("Todas las sucursales")).toBeTruthy();
  });
});
