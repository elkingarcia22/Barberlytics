import { act } from "@testing-library/react-native";
import { router, Stack } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { renderRouter, screen } from "expo-router/testing-library";
import { Text } from "react-native";

import { buildAccess } from "@/features/access/access";
import { openCustomer } from "~/customers/customerRoutes";

import * as customersLayout from "../app/(tabs)/clientes/_layout";
import { openFromSearch } from "./openFromSearch";

// Aquí importa la navegación de verdad, no la simulada de las demás pruebas.
jest.unmock("expo-router");

const page = (name: string) =>
  function Page() {
    return <Text>{name}</Text>;
  };
const owner = buildAccess({ role: "owner" });
const APP = {
  _layout: () => <Stack />,
  "(tabs)/_layout": () => (
    <Tabs>
      <Tabs.Screen name="inicio" />
      <Tabs.Screen name="clientes" />
    </Tabs>
  ),
  "(tabs)/inicio": page("inicio"),
  "(tabs)/clientes/_layout": { ...customersLayout, default: () => <Stack /> },
  "(tabs)/clientes/index": page("lista"),
  "(tabs)/clientes/[id]": page("ficha"),
  buscar: page("búsqueda"),
};
const openIt = () => act(async () => openFromSearch(() => openCustomer(owner, "7", { withAnchor: true })));

test.each(["/inicio", "/clientes"])("desde %s: una sola vez las pestañas, y «Atrás» de la ficha lleva a la lista", async (initialUrl) => {
  await renderRouter(APP, { initialUrl });
  await act(async () => router.push("/buscar"));
  expect(screen).toHavePathname("/buscar");
  await openIt();
  expect(screen).toHavePathname("/clientes/7");
  await act(async () => router.back());
  expect(screen).toHavePathname("/clientes");
  // Ni la búsqueda ni otras pestañas quedan debajo.
  expect(router.canDismiss()).toBe(false);
});
