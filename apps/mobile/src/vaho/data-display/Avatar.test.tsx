import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";
import { Avatar } from "./Avatar";

const photo = () => screen.root!.queryAll((node) => Boolean(node.props.source))[0];

test("si una foto falla salen las iniciales, y la siguiente foto sí se intenta", async () => {
  await renderVaho(<Avatar name="Mateo Vargas" src="https://fotos.test/rota.jpg" />);
  await fireEvent(photo()!, "error");
  expect(screen.getByText("MV")).toBeTruthy();
  await screen.rerender(<Avatar name="Julián Ríos" src="https://fotos.test/buena.jpg" />);
  expect(photo()?.props.source).toEqual({ uri: "https://fotos.test/buena.jpg" });
});
