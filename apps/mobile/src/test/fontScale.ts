import { act } from "@testing-library/react-native";
import { Dimensions } from "react-native";

/** Pone el tamaño de letra del teléfono, como si la persona lo cambiara en Ajustes. */
export async function withFontScale(fontScale: number): Promise<void> {
  const { window, screen } = { window: Dimensions.get("window"), screen: Dimensions.get("screen") };
  await act(async () => Dimensions.set({ window: { ...window, fontScale }, screen: { ...screen, fontScale } }));
}
