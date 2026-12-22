import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";
import { Sortable } from "./Sortable";
import { moveTo } from "./positions";

const NAMES = ["Corte", "Barba", "Cejas"] as const;
const show = (onReorder: (next: string[]) => void | Promise<void>) =>
  renderVaho(<Sortable items={NAMES} getId={(n) => n} getLabel={(n) => n} renderItem={(n) => <Text>{n}</Text>} onReorder={onReorder} editing />);
const press = (label: string, actionName: "up" | "down") => fireEvent(screen.getByLabelText(label), "accessibilityAction", { nativeEvent: { actionName } });

describe("moveTo", () => {
  const start = { a: 0, b: 1, c: 2, d: 3 };
  test("al saltar varias filas de golpe, las del medio se corren una", () => {
    expect(moveTo(start, "a", 3)).toEqual({ b: 0, c: 1, d: 2, a: 3 });
    expect(moveTo(start, "d", 1)).toEqual({ a: 0, d: 1, b: 2, c: 3 });
  });
  test("sin cambio, el mismo orden", () => expect(moveTo(start, "b", 1)).toEqual(start));
});

describe("Sortable", () => {
  test("con «Subir» y «Bajar» entrega el orden nuevo y respeta los extremos", async () => {
    const onReorder = jest.fn();
    await show(onReorder);
    await press("Corte, posición 1 de 3", "up");
    expect(onReorder).not.toHaveBeenCalled();
    await press("Corte, posición 1 de 3", "down");
    expect(onReorder).toHaveBeenCalledWith(["Barba", "Corte", "Cejas"]);
  });

  test("si no se guarda, avisa y vuelve al orden de antes", async () => {
    const onReorder = jest.fn(() => Promise.reject(new Error("sin red")));
    await show(onReorder);
    await press("Corte, posición 1 de 3", "down");
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    await press("Corte, posición 1 de 3", "down");
    expect(onReorder).toHaveBeenLastCalledWith(["Barba", "Corte", "Cejas"]);
  });
});
