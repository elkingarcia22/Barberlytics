import { fireEvent, screen } from "@testing-library/react-native";

import { renderVaho } from "~/test/render";

import { Tree, type TreeNode } from "./Tree";

const NODES: readonly TreeNode[] = [
  {
    id: "centro",
    label: "Sede Centro",
    children: [
      { id: "barberos", label: "Barberos", children: [{ id: "mateo", label: "Mateo" }, { id: "daniela", label: "Daniela" }] },
      { id: "sergio", label: "Sergio (de vacaciones)", disabled: true },
    ],
  },
];

describe("Tree", () => {
  test("cada rama se abre y se cierra en su sitio, también las de dentro", async () => {
    await renderVaho(<Tree nodes={NODES} />);
    expect(screen.queryByText("Barberos")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: /^Sede Centro/ }));
    expect(screen.queryByText("Mateo")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: /^Barberos/ }));
    expect(screen.getByText("Mateo")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: /^Sede Centro/ }));
    expect(screen.queryByText("Barberos")).toBeNull();
  });

  test("la casilla de una rama marca todo lo activo y no la abre", async () => {
    const onSelectedChange = jest.fn();
    await renderVaho(<Tree nodes={NODES} selectable="multiple" onSelectedChange={onSelectedChange} />);
    await fireEvent.press(screen.getByRole("checkbox", { name: "Sede Centro, con todo lo que tiene dentro" }));
    expect([...onSelectedChange.mock.calls[0][0]].sort()).toEqual(["barberos", "centro", "daniela", "mateo"]);
    expect(screen.queryByText("Barberos")).toBeNull();
  });

  test("con una hoja marcada, sus ramas quedan a medias", async () => {
    await renderVaho(<Tree nodes={NODES} selectable="multiple" defaultExpandedIds={["centro", "barberos"]} />);
    await fireEvent.press(screen.getByRole("checkbox", { name: /^Mateo/ }));
    expect(screen.getByRole("checkbox", { name: /^Barberos/ }).props.accessibilityState.checked).toBe("mixed");
  });

  test("con single se elige una hoja; lo apagado no", async () => {
    const onSelectedChange = jest.fn();
    await renderVaho(<Tree nodes={NODES} selectable="single" defaultExpandedIds={["centro", "barberos"]} onSelectedChange={onSelectedChange} />);
    await fireEvent.press(screen.getByRole("radio", { name: /^Daniela/ }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["daniela"]);
    await fireEvent.press(screen.getByRole("radio", { name: /^Sergio/ }));
    expect(onSelectedChange).toHaveBeenCalledTimes(1);
  });

  test("solo de lectura, una hoja se lee como texto: ni apagada ni con papel de botón", async () => {
    await renderVaho(<Tree nodes={NODES} defaultExpandedIds={["centro", "barberos"]} />);
    const leaf = screen.getByLabelText("Mateo, nivel 3");
    expect(leaf.props.accessibilityRole).toBe("text");
    expect(leaf).toBeEnabled();
    expect(leaf).not.toHaveStyle({ opacity: 0.5 });
    expect(screen.getByLabelText("Sergio (de vacaciones), nivel 2")).toBeDisabled();
  });
});
