import { screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { renderVaho } from "~/test/render";
import { FilterChips } from "~/vaho/filters/FilterChips";
import { FilterTiles } from "~/vaho/filters/FilterTiles";
import { TOUCH_TARGET } from "./VahoPressable";

/** Lo que mide la tira por dentro y lo que ocupa en la pantalla. */
function rowSize() {
  const { style, contentContainerStyle } = screen.root!.queryAll((node) => node.props.horizontal === true)[0].props;
  const inside = Number(StyleSheet.flatten(contentContainerStyle).minHeight);
  return { inside, onScreen: inside + 2 * Number(StyleSheet.flatten(style).marginVertical) };
}

const chip = (id: string) => ({ id, label: id, onRemove: jest.fn() });

test("la tira mide el blanco táctil entero y en pantalla ocupa lo mismo que sus chips", async () => {
  await renderVaho(<FilterTiles label="Clientes" items={[{ value: "all", label: "Todos" }]} value="all" onValueChange={jest.fn()} />);
  expect(rowSize()).toEqual({ inside: TOUCH_TARGET, onScreen: 32 });
  await screen.rerender(<FilterChips filters={[chip("Norte")]} />);
  expect(rowSize()).toEqual({ inside: TOUCH_TARGET, onScreen: 32 });
  // «Quitar todos» es un botón de 36.
  await screen.rerender(<FilterChips filters={[chip("Norte"), chip("Sur")]} onClear={jest.fn()} />);
  expect(rowSize()).toEqual({ inside: TOUCH_TARGET, onScreen: 36 });
});
