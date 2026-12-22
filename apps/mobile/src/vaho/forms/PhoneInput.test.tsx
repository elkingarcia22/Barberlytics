import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { renderVaho } from "~/test/render";
import { PhoneInput } from "./PhoneInput";

const number = () => screen.root!.queryAll((node) => Boolean(node.props.onChangeText))[0]!;

describe("PhoneInput", () => {
  test("agrupa lo escrito y entrega el número con prefijo", async () => {
    const onChange = jest.fn();
    await renderVaho(<PhoneInput value="+573001234567" onValueChange={onChange} />);
    expect(screen.getByDisplayValue("300 123 4567")).toBeTruthy();
    await fireEvent.changeText(number(), "310 555 0000");
    expect(onChange).toHaveBeenLastCalledWith("+573105550000");
    await fireEvent.changeText(number(), "");
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  test("si el número llega después, el país es el del número", async () => {
    const onChange = jest.fn();
    await renderVaho(<PhoneInput value="" onValueChange={onChange} />);
    await screen.rerender(<PhoneInput value="+525512345678" onValueChange={onChange} />);
    expect(screen.getByLabelText("País: México, +52. Cambiar")).toBeTruthy();
    await fireEvent.changeText(number(), "55 1234 5679");
    expect(onChange).toHaveBeenLastCalledWith("+525512345679");
  });

  test.each([
    ["+52 55 1234 5678", "+525512345678"],
    ["57 300 123 4567", "+573001234567"],
  ])("al pegar «%s» no se cuela el prefijo en el número", async (pasted, expected) => {
    const onChange = jest.fn();
    await renderVaho(<PhoneInput value="" onValueChange={onChange} />);
    await fireEvent.changeText(number(), pasted);
    expect(onChange).toHaveBeenLastCalledWith(expected);
  });

  test("el país abre la pantalla de selección, y como hoja dentro de una hoja", async () => {
    await renderVaho(<PhoneInput value="" inSheet />);
    await fireEvent.press(screen.getByLabelText("País: Colombia, +57. Cambiar"));
    expect(router.push).toHaveBeenLastCalledWith(expect.objectContaining({ pathname: "/seleccion-hoja/[id]" }));
  });
});
