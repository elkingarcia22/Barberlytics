import { screen } from "@testing-library/react-native";
import { Text } from "react-native";

import { withFontScale } from "~/test/fontScale";
import { renderVaho } from "~/test/render";

import { useFontScale } from "./scale";

function Scale() {
  return <Text>{`letra ${useFontScale()}`}</Text>;
}

test("sigue el tamaño de letra del teléfono con la app abierta", async () => {
  await renderVaho(<Scale />);
  expect(screen.getByText("letra 1")).toBeTruthy();
  await withFontScale(1.5);
  expect(screen.getByText("letra 1.5")).toBeTruthy();
});
