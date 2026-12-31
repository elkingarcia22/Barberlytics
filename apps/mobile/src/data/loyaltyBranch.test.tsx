import { fireEvent, screen } from "@testing-library/react-native";
import { Pressable, Text } from "react-native";

import { renderVaho } from "~/test/render";

import { api } from "./api";
import { useGiftCatalog, useMomentRules, useSurveySettings } from "./loyalty";

const mockRetry = jest.fn(async () => undefined);
let mockBranchError: Error | null = null;
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return { useSession: () => ({ status: "authenticated", scopeKey: "x", branch: null, branchError: mockBranchError, retryBranches: mockRetry, access: buildAccess({ role: "owner" }) }) };
});

function Probe({ useIt }: { useIt: () => { error: Error | null; isPending: boolean; refetch: () => unknown } }) {
  const { error, isPending, refetch } = useIt();
  return (
    <Pressable accessibilityRole="button" onPress={() => void refetch()}>
      <Text>{error ? error.message : isPending ? "cargando" : "listo"}</Text>
    </Pressable>
  );
}

beforeEach(() => mockRetry.mockClear());

test.each([
  ["la encuesta", useSurveySettings],
  ["los momentos", useMomentRules],
  ["lo que se regala", useGiftCatalog],
])("sin sucursales, %s dice el error y al reintentar las vuelve a pedir", async (_name, useIt) => {
  const get = jest.spyOn(api, "get");
  mockBranchError = new Error("Ahora no.");
  await renderVaho(<Probe useIt={useIt} />);
  await fireEvent.press(screen.getByText("Ahora no."));
  expect(mockRetry).toHaveBeenCalledTimes(1);
  expect(get).not.toHaveBeenCalled();
});

test("mientras las sucursales llegan, sigue cargando", async () => {
  mockBranchError = null;
  await renderVaho(<Probe useIt={useMomentRules} />);
  expect(screen.getByText("cargando")).toBeTruthy();
});
