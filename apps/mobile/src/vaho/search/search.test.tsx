import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen } from "@testing-library/react-native";
import { useNavigation } from "expo-router";

import { renderVaho } from "~/test/render";
import { GlobalSearch } from "./GlobalSearch";
import { SearchField } from "./SearchField";

const setOptions = jest.fn();
jest.mock("expo-router", () => ({ useNavigation: jest.fn(), router: { push: jest.fn(), back: jest.fn() } }));

/** Escribe en la barra de búsqueda del sistema. */
const type = (text: string) =>
  act(async () => setOptions.mock.lastCall[0].headerSearchBarOptions.onChangeText({ nativeEvent: { text } }));

const client = (id: string, title: string, phone: string, onSelect = jest.fn()) => ({ id, title, keywords: [phone], kind: "Cliente", group: "Clientes", onSelect });

beforeEach(async () => {
  (useNavigation as jest.Mock).mockReturnValue(NAVIGATION);
  await AsyncStorage.clear();
});
const NAVIGATION = { setOptions };

describe("GlobalSearch", () => {
  test("encuentra sin tildes y por el celular, y ofrece preguntar al final", async () => {
    const onAsk = jest.fn();
    await renderVaho(<GlobalSearch objects={[client("1", "Andrés Gómez", "300 123 4567"), client("2", "Mateo Vargas", "310 555 0000")]} navigate={[{ id: "n", path: ["Más", "Nómina"], onSelect: jest.fn() }]} onAsk={onAsk} />);
    await type("andres");
    expect(screen.getByText("Andrés Gómez")).toBeTruthy();
    expect(screen.queryByText("Mateo Vargas")).toBeNull();
    await type("3105550000");
    expect(screen.getByText("Mateo Vargas")).toBeTruthy();
    await type("nomina");
    expect(screen.getByText("Nómina")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Preguntar a Clipper: nomina"));
    expect(onAsk).toHaveBeenCalledWith("nomina");
  });

  test("lo abierto queda en recientes; si ya no existe, no vuelve", async () => {
    const onSelect = jest.fn();
    const objects = [client("1", "Andrés Gómez", "300", onSelect)];
    await renderVaho(<GlobalSearch objects={objects} />);
    await type("andres");
    await fireEvent.press(screen.getByText("Andrés Gómez"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    await type("");
    expect(screen.getByText("Recientes")).toBeTruthy();
    await screen.rerender(<GlobalSearch objects={[]} />);
    expect(screen.queryByText("Recientes")).toBeNull();
    expect(JSON.parse((await AsyncStorage.getItem("vaho.search.recents")) ?? "[]")).toEqual([{ kind: "object", id: "1" }]);
  });

  test("mientras llegan no dice «Nada coincide»; si fallan, lo dice, deja reintentar y las pantallas siguen", async () => {
    const onRetry = jest.fn();
    const navigate = [{ id: "n", path: ["Más", "Nómina"], onSelect: jest.fn() }];
    await renderVaho(<GlobalSearch loading navigate={navigate} />);
    await type("zoe");
    expect(screen.queryByText("Nada coincide")).toBeNull();
    await screen.rerender(<GlobalSearch error="Sin conexión" onRetry={onRetry} navigate={navigate} />);
    expect(screen.queryByText("Nada coincide")).toBeNull();
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await type("nomina");
    expect(screen.getByText("Nómina")).toBeTruthy();
  });

  test("con más de cinco dice cuántos son, y el detalle no se busca", async () => {
    const objects = Array.from({ length: 7 }, (_, i) => ({ ...client(`${i}`, `Ana ${i}`, "300"), detail: "2 visitas" }));
    await renderVaho(<GlobalSearch objects={objects} byPhone={false} />);
    await type("ana");
    expect(screen.getByText("5 de 7")).toBeTruthy();
    expect(screen.getAllByText("2 visitas")).toHaveLength(5);
    await type("visitas");
    expect(screen.getByText("Nada con «visitas». Prueba con otra palabra.")).toBeTruthy();
  });

  test("unos recientes guardados a medias no rompen la pantalla", async () => {
    await AsyncStorage.setItem("vaho.search.recents", "{roto");
    await renderVaho(<GlobalSearch objects={[client("1", "Andrés Gómez", "300")]} />);
    expect(screen.getByText("Busca lo que necesites")).toBeTruthy();
  });
});

test("SearchField: «Cancelar» sale con el foco y vacía el campo", async () => {
  const onChangeText = jest.fn();
  await renderVaho(<SearchField value="and" onChangeText={onChangeText} placeholder="Buscar cliente" />);
  expect(screen.queryByText("Cancelar")).toBeNull();
  await fireEvent(screen.getByLabelText("Buscar cliente"), "focus");
  await fireEvent.press(screen.getByText("Cancelar"));
  expect(onChangeText).toHaveBeenCalledWith("");
});
