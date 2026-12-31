import { fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { renderVaho } from "~/test/render";
import { InputOtp } from "./InputOtp";

const code = () => screen.getByLabelText("Código de verificación");

describe("InputOtp", () => {
  test("acepta un código pegado con espacio o guion, sin que el teléfono lo recorte antes", async () => {
    const onComplete = jest.fn();
    await renderVaho(<InputOtp onComplete={onComplete} />);
    expect(code().props.maxLength ?? Infinity).toBeGreaterThanOrEqual("246 810".length);
    await fireEvent.changeText(code(), "246 810");
    expect(onComplete).toHaveBeenCalledWith("246810");
  });

  test("una tecla de más no envía el código otra vez", async () => {
    const onComplete = jest.fn();
    await renderVaho(<InputOtp onComplete={onComplete} />);
    await fireEvent.changeText(code(), "246810");
    await fireEvent.changeText(code(), "2468109");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  test("si falla se vacía, lo anuncia y deja mandar el mismo código", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const onComplete = jest.fn();
    await renderVaho(<InputOtp onComplete={onComplete} errorKey={0} />);
    await fireEvent.changeText(code(), "111111");
    await screen.rerender(<InputOtp onComplete={onComplete} errorKey={1} />);
    expect(code().props.value).toBe("");
    expect(announce).toHaveBeenCalledWith("Código incorrecto");
    await fireEvent.changeText(code(), "111111");
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  test("con letras las pasa a mayúscula", async () => {
    const onChange = jest.fn();
    await renderVaho(<InputOtp type="alphanumeric" length={4} onValueChange={onChange} />);
    await fireEvent.changeText(code(), "a1-b");
    expect(onChange).toHaveBeenLastCalledWith("A1B");
  });
});
