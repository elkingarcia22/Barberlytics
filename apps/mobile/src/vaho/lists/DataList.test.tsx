import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useNavigation } from "expo-router";
import { BackHandler, type RefreshControl } from "react-native";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";
import type { ActionsSheetEntry } from "~/vaho/actions/actionsSheetStore";
import { StatusBadge } from "~/vaho/data-display";
import { DataList, type DataListProps, type DataListServer } from "./DataList";

type Client = { id: string; name: string; phone: string };
const CLIENTS: readonly Client[] = [
  { id: "1", name: "Andrés Gómez", phone: "300 123 4567" },
  { id: "2", name: "Mateo Vargas", phone: "310 555 0000" },
  { id: "3", name: "Julián Ríos", phone: "320 777 1111" },
];

const list = (props: Partial<DataListProps<Client>> = {}) => (
  <DataList rows={CLIENTS} getRowId={(c) => c.id} item={(c) => ({ title: c.name, description: c.phone })} noun="cliente" title="Clientes" {...props} />
);
const show = (props: Partial<DataListProps<Client>> = {}) => renderVaho(list(props));

const server = (over: Partial<DataListServer> = {}): DataListServer => ({
  total: 3, hasMore: false, loadingMore: false, onLoadMore: jest.fn(), search: "", onSearchChange: jest.fn(), resetKey: "a", ...over,
});

/** Sin más acciones en la pantalla, «Seleccionar» va directo en la fila de arriba. */
const enterSelection = () => fireEvent.press(screen.getByLabelText("Seleccionar"));

describe("DataList", () => {
  test("buscar es un icono: abre el campo, cuenta lo encontrado y «Cancelar» lo guarda", async () => {
    await show({ searchBy: (c) => c.name, summary: "3 clientes" });
    expect(screen.queryByPlaceholderText("Buscar")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Buscar"));
    await fireEvent.changeText(screen.getByPlaceholderText("Buscar"), "mateo");
    expect(screen.getByText("1 cliente")).toBeTruthy();
    expect(screen.queryByText("Andrés Gómez")).toBeNull();
    await fireEvent.press(screen.getByText("Cancelar"));
    expect(screen.getByText("3 clientes")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Buscar")).toBeNull();
  });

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

  test("lo marcado antes de buscar se cuenta y también recibe la acción", async () => {
    const onPress = jest.fn();
    const props = { selectable: true, actions: [{ id: "message", label: "Mensaje", icon: "chat", bulk: true, onPress }] } as const;
    const view = await show({ ...props, server: server() });
    await enterSelection();
    await fireEvent.press(screen.getByText("Andrés Gómez"));
    // El servidor contesta la búsqueda: la marcada ya no viene.
    await view.rerender(list({ ...props, rows: [CLIENTS[1]], server: server({ search: "mateo", total: 1 }) }));
    await fireEvent.press(screen.getByText("Los 1 cargados"));
    expect(screen.getByText("2 seleccionados")).toBeTruthy();
    await fireEvent.press(screen.getByText("Mensaje"));
    expect(onPress.mock.lastCall[0]).toHaveLength(2);
    expect(onPress.mock.lastCall[0]).toEqual(expect.arrayContaining([CLIENTS[0], CLIENTS[1]]));
  });

  test("marcar una fila solo repinta esa", async () => {
    const item = jest.fn((c: Client) => ({ title: c.name }));
    await show({ selectable: true, item });
    await enterSelection();
    item.mockClear();
    await fireEvent.press(screen.getByText("Mateo Vargas"));
    expect(new Set(item.mock.calls.map(([c]) => c.id))).toEqual(new Set(["2"]));
  });

  test("el atrás de Android sale de la selección, salvo con una hoja encima", async () => {
    const listen = jest.spyOn(BackHandler, "addEventListener");
    await show({ selectable: true });
    await enterSelection();
    const goBack = listen.mock.lastCall![1];
    jest.mocked(useNavigation().isFocused).mockReturnValueOnce(false);
    expect(goBack({} as never)).toBe(false);
    expect(screen.getByText("Listo")).toBeTruthy();
    await act(async () => expect(goBack({} as never)).toBe(true));
    expect(screen.queryByText("Listo")).toBeNull();
    listen.mockRestore();
  });

  test("el estado se dice con la fila, también si se desliza", async () => {
    const item = (c: Client) => ({ title: c.name, description: c.phone, badge: <StatusBadge status="error" label="Bloqueado" /> });
    await show({ item, rows: [CLIENTS[0]], actions: [{ id: "call", label: "Llamar", icon: "phone", swipe: "trailing", onPress: jest.fn() }] });
    const rows = screen.getAllByLabelText("Andrés Gómez, 300 123 4567, Bloqueado");
    expect(rows.some((row) => row.props.accessibilityActions?.length > 0)).toBe(true);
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
