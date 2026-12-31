import { fireEvent, screen } from "@testing-library/react-native";
import { Platform, StyleSheet, Text } from "react-native";

import { renderVaho } from "~/test/render";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

import { KeyboardFooter } from "./KeyboardFooter";
import { ScreenScroll } from "./ScreenScroll";

const BAR = 34; // La barra del sistema de `renderVaho`.
const paddingBottom = () => StyleSheet.flatten(screen.getByTestId("scroll").props.contentContainerStyle).paddingBottom;
const footer = (
  <KeyboardFooter>
    <Text>Guardar</Text>
  </KeyboardFooter>
);

describe("ScreenScroll", () => {
  test("sin pie, lo último queda por encima de la barra del sistema", async () => {
    await renderVaho(<ScreenScroll testID="scroll"><Text>Nota</Text></ScreenScroll>);
    // En iOS la barra la suma el sistema (`contentInsetAdjustmentBehavior`).
    expect(paddingBottom()).toBe(SCREEN_MARGIN * 2 + (Platform.OS === "android" ? BAR : 0));
    expect(screen.getByTestId("scroll").props.contentInsetAdjustmentBehavior).toBe("automatic");
  });

  test("con pie, la barra la respeta el pie y el campo queda por encima de él", async () => {
    await renderVaho(<ScreenScroll testID="scroll" footer={footer}><Text>Nota</Text></ScreenScroll>);
    await fireEvent(screen.getByText("Guardar").parent!, "layout", { nativeEvent: { layout: { height: 90 } } });
    expect(paddingBottom()).toBe(SCREEN_MARGIN * 2);
    expect(screen.getByTestId("scroll").props.bottomOffset).toBe(90 + 16);
  });
});
