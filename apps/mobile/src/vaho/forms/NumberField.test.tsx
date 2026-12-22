import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";
import { NumberField } from "./NumberField";

const field = () => screen.getByLabelText("Precio");

describe("NumberField", () => {
  test("lee el punto de los miles como en Colombia: 25.000 son veinticinco mil", async () => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" onValueChange={onValueChange} />);
    await fireEvent.changeText(field(), "25.000");
    expect(onValueChange).toHaveBeenLastCalledWith(25000);
    await fireEvent.changeText(field(), "1.250.000");
    expect(onValueChange).toHaveBeenLastCalledWith(1250000);
  });

  test("lee la coma y el punto decimales", async () => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" precision={1} onValueChange={onValueChange} />);
    await fireEvent.changeText(field(), "12,5");
    expect(onValueChange).toHaveBeenLastCalledWith(12.5);
    await fireEvent.changeText(field(), "12.5");
    expect(onValueChange).toHaveBeenLastCalledWith(12.5);
  });

  test("al salir del campo ajusta el número al máximo", async () => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" max={100} onValueChange={onValueChange} />);
    await fireEvent.changeText(field(), "250");
    await fireEvent(field(), "blur");
    expect(onValueChange).toHaveBeenLastCalledWith(100);
  });

  test("los botones suman y restan un paso y se apagan en el tope", async () => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" defaultValue={5} min={0} max={10} step={5} unit="minutos" onValueChange={onValueChange} />);
    await fireEvent.press(screen.getByLabelText("Sumar 5 minutos"));
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    await fireEvent.press(screen.getByLabelText("Sumar 5 minutos"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
