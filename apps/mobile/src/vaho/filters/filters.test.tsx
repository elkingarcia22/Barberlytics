import { fireEvent, screen } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";

import { renderVaho } from "~/test/render";
import { FilterChips } from "./FilterChips";
import { FilterSheet } from "./FilterSheet";
import { FilterSheetScreen } from "./FilterSheetScreen";

const chip = (label: string, onRemove = jest.fn()) => ({ id: label, label, onRemove });

describe("FilterChips", () => {
  test("quita uno, y «Quitar todos» solo sale con dos o más", async () => {
    const onRemove = jest.fn();
    await renderVaho(<FilterChips filters={[chip("Norte", onRemove)]} onClear={jest.fn()} />);
    expect(screen.queryByText("Quitar todos")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Quitar Norte"));
    expect(onRemove).toHaveBeenCalledTimes(1);
    await screen.rerender(<FilterChips filters={[chip("Norte"), chip("Sur")]} onClear={jest.fn()} />);
    expect(screen.getByText("Quitar todos")).toBeTruthy();
  });
});

describe("FilterSheet", () => {
  // La pantalla y su hoja a la vez, como las deja la pila.
  function Both({ count, results, onClear = jest.fn() }: { count: number; results: number; onClear?: () => void }) {
    return (
      <>
        <FilterSheet count={count} resultCount={results} noun="cliente" onClear={onClear}>
          <Text>{`Criterios: ${count}`}</Text>
        </FilterSheet>
        <FilterSheetScreen />
      </>
    );
  }

  test("la hoja abierta sigue a la pantalla y dice cuántos quedan", async () => {
    const onClear = jest.fn();
    await renderVaho(<Both count={0} results={12} />);
    await fireEvent.press(screen.getByLabelText("Filtros"));
    const { params } = (router.push as jest.Mock).mock.lastCall[0] as { params: { id: string } };
    (useLocalSearchParams as jest.Mock).mockReturnValue(params);
    await screen.rerender(<Both count={2} results={1} onClear={onClear} />);
    expect(screen.getByText("Criterios: 2")).toBeTruthy();
    expect(screen.getByText("Ver 1 cliente")).toBeTruthy();
    await fireEvent.press(screen.getByText("Borrar"));
    expect(onClear).toHaveBeenCalledTimes(1);
    await screen.rerender(<Both count={0} results={0} />);
    expect(screen.getByText("Sin clientes")).toBeTruthy();
    expect(screen.queryByText("Borrar")).toBeNull();
  });
});
