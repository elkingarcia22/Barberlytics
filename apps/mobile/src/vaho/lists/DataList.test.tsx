import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import type { RefreshControl } from "react-native";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";
import type { ActionsSheetEntry } from "~/vaho/actions/actionsSheetStore";
import { DataList, type DataListProps, type DataListServer } from "./DataList";

type Client = { id: string; name: string; phone: string };
const CLIENTS: readonly Client[] = [
  { id: "1", name: "Andrés Gómez", phone: "300 123 4567" },
  { id: "2", name: "Mateo Vargas", phone: "310 555 0000" },
  { id: "3", name: "Julián Ríos", phone: "320 777 1111" },
];

const show = (props: Partial<DataListProps<Client>> = {}) =>
  renderVaho(
    <DataList rows={CLIENTS} getRowId={(c) => c.id} item={(c) => ({ title: c.name, description: c.phone })} noun="cliente" title="Clientes" {...props} />,
  );

const server = (over: Partial<DataListServer> = {}): DataListServer => ({
  total: 3, hasMore: false, loadingMore: false, onLoadMore: jest.fn(), search: "", onSearchChange: jest.fn(), resetKey: "a", ...over,
});

/** «Seleccionar» vive en la hoja del «⋯», que es otra ruta: se elige desde lo que la lista le publica. */
async function enterSelection() {
  await fireEvent.press(screen.getByLabelText("Más acciones"));
  const { params } = jest.mocked(router.push).mock.lastCall![0] as unknown as { params: { id: string } };
  const { __vahoLiveSheets } = globalThis as unknown as { __vahoLiveSheets: { actions: { entries: Map<string, ActionsSheetEntry> } } };
  const select = __vahoLiveSheets.actions.entries.get(params.id)?.actions.find((action) => action.id === "select");
  await act(async () => select?.onSelect?.());
}

describe("DataList", () => {
  test("al tocar una fila la abre", async () => {
    const onRowPress = jest.fn();
    await show({ onRowPress });
    await fireEvent.press(screen.getByText("Mateo Vargas"));
    expect(onRowPress).toHaveBeenCalledWith(CLIENTS[1]);
  });

  test("en modo selección cuenta lo marcado y la acción recibe solo esas filas", async () => {
    const onPress = jest.fn();
    await show({ selectable: true, actions: [{ id: "message", label: "Mensaje", icon: "chat", bulk: true, onPress }] });
    await enterSelection();
    await fireEvent.press(screen.getByText("Andrés Gómez"));
    await fireEvent.press(screen.getByText("Julián Ríos"));
    expect(screen.getByText("2 seleccionados")).toBeTruthy();
    await fireEvent.press(screen.getByText("Mensaje"));
    expect(onPress).toHaveBeenCalledWith([CLIENTS[0], CLIENTS[2]]);
    expect(screen.queryByText("Listo")).toBeNull();
  });

  test("con varias marcadas solo quedan las acciones en lote", async () => {
    await show({
      selectable: true,
      actions: [
        { id: "call", label: "Llamar", icon: "phone", onPress: jest.fn() },
        { id: "message", label: "Mensaje", icon: "chat", bulk: true, onPress: jest.fn() },
      ],
    });
    await enterSelection();
    await fireEvent.press(screen.getByText("Todos"));
    expect(screen.getByText("Mensaje")).toBeTruthy();
    expect(screen.queryByText("Llamar")).toBeNull();
  });

  test("si falla la actualización avisa y conserva la lista", async () => {
    const view = await show({ onRefresh: () => Promise.reject(new Error("sin red")) });
    const list = view.root!.queryAll((node) => Boolean(node.props.refreshControl))[0];
    const control = list?.props.refreshControl as React.ReactElement<React.ComponentProps<typeof RefreshControl>>;
    await act(async () => control.props.onRefresh?.());
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByText("Andrés Gómez")).toBeTruthy();
  });

  test("si falla la carga muestra el error y deja reintentar", async () => {
    const onRetry = jest.fn();
    await show({ rows: [], error: "No se pudieron cargar los clientes", onRetry });
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test("si falla el siguiente tramo lo dice al pie y reintenta", async () => {
    const onLoadMore = jest.fn();
    await show({ server: server({ hasMore: true, loadError: true, onLoadMore }) });
    expect(screen.getByText("No se pudo cargar más.")).toBeTruthy();
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    expect(onLoadMore).toHaveBeenCalled();
  });
});
