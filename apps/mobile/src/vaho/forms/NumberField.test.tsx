import { act, fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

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

  test("mantener pulsado sigue sumando y al soltar se detiene", async () => {
    jest.useFakeTimers();
    const onValueChange = jest.fn();
    await renderVaho(<NumberField defaultValue={10} step={5} unit="minutos" max={60} onValueChange={onValueChange} aria-label="Duración" />);
    const plus = screen.getByLabelText("Sumar 5 minutos");
    await fireEvent(plus, "longPress");
    await act(async () => jest.advanceTimersByTime(90));
    expect(onValueChange).toHaveBeenLastCalledWith(15);
    await act(async () => jest.advanceTimersByTime(80));
    expect(onValueChange).toHaveBeenLastCalledWith(20);
    await fireEvent(plus, "pressOut");
    await act(async () => jest.advanceTimersByTime(1000));
    expect(onValueChange).toHaveBeenLastCalledWith(20);
    jest.useRealTimers();
  });

  test("refleja lo que llega de fuera sin pisar lo que se escribe", async () => {
    const field = (value: number) => <NumberField value={value} precision={2} aria-label="Precio" />;
    const view = await renderVaho(field(3));
    const input = screen.getByLabelText("Precio");
    await fireEvent.changeText(input, "4,");
    await view.rerender(field(4));
    expect(input.props.value).toBe("4,");
    await view.rerender(field(7.5));
    expect(input.props.value).toBe("7,50");
  });

  test("lo que entrega está siempre dentro de los límites", async () => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" min={10} max={50} onValueChange={onValueChange} />);
    await fireEvent.changeText(field(), "2");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    // Puede ir para 25: no se le cambia lo escrito.
    expect(field().props.value).toBe("2");
    await fireEvent.changeText(field(), "25");
    expect(onValueChange).toHaveBeenLastCalledWith(25);
    await fireEvent.changeText(field(), "250");
    expect(onValueChange).toHaveBeenLastCalledWith(50);
    expect(field().props.value).toBe("50");
    await fireEvent.changeText(field(), "2");
    await fireEvent(field(), "blur");
    expect(field().props.value).toBe("10");
  });

  test("con el valor de fuera, un número a medias por debajo del mínimo se deja escribir", async () => {
    const seen: (number | null)[] = [];
    function Controlled() {
      const [value, setValue] = React.useState<number | null>(30);
      return <NumberField aria-label="Precio" min={10} max={50} value={value} onValueChange={(next) => { seen.push(next); setValue(next); }} />;
    }
    await renderVaho(<Controlled />);
    await fireEvent.changeText(field(), "2");
    expect(field().props.value).toBe("2");
    await fireEvent.changeText(field(), "25");
    expect(field().props.value).toBe("25");
    expect(seen).toEqual([10, 25]);
  });

  test.each([{ readOnly: true }, { disabled: true }])("con %o el lector tampoco lo cambia", async (props) => {
    const onValueChange = jest.fn();
    await renderVaho(<NumberField aria-label="Precio" defaultValue={5} onValueChange={onValueChange} {...props} />);
    const input = field();
    expect(input.props.accessibilityActions).toBeUndefined();
    input.props.onAccessibilityAction?.({ nativeEvent: { actionName: "increment" } });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
