import { Platform, Pressable } from "react-native";

import { renderVaho } from "~/test/render";

import { VahoPressable } from "./VahoPressable";

jest.mock("react-native/Libraries/Components/Pressable/Pressable", () => ({ __esModule: true, default: jest.fn(() => null) }));

const ripple = () => (Pressable as unknown as jest.Mock).mock.lastCall?.[0].android_ripple;

describe("VahoPressable", () => {
  test("en Android, todo lo que se toca responde aunque no pida color", async () => {
    await renderVaho(<VahoPressable onPress={jest.fn()} />);
    if (Platform.OS === "android") expect(ripple()).toMatchObject({ color: expect.stringMatching(/^#[0-9a-f]{6}1A$/i), foreground: true });
    else expect(ripple()).toBeUndefined();
  });

  test("lo que no hace nada no finge que sí, y `null` lo quita", async () => {
    await renderVaho(<VahoPressable />);
    expect(ripple()).toBeUndefined();
    await renderVaho(<VahoPressable onPress={jest.fn()} rippleColor={null} />);
    expect(ripple()).toBeUndefined();
  });
});
