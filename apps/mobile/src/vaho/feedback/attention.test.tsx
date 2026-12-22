import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { AccessibilityInfo } from "react-native";

import { renderVaho } from "~/test/render";

import { AttentionCenter } from "./AttentionCenter";
import { SaveIndicator } from "./SaveIndicator";
import type { AttentionTopic } from "./attentionStore";

const topic = (over: Partial<AttentionTopic>): AttentionTopic => ({ id: "away", icon: "clock", label: "Se alejan", hint: "Pasó más tiempo", count: 3, cases: [{ id: "1", title: "Mateo" }], ...over });
const center = (topics: AttentionTopic[]) => <AttentionCenter testID="center" label="Por atender" calmTitle="Todo en orden" calmDetail="Nadie espera" topics={topics} />;
const params = () => (jest.mocked(router.push).mock.calls[0][0] as unknown as { params: Record<string, string> }).params;

describe("AttentionCenter", () => {
  beforeEach(() => jest.clearAllMocks());

  test("sin casos está en calma y no se toca", async () => {
    await renderVaho(center([topic({ count: 0 })]));
    expect(screen.getByText("Todo en orden")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("center"));
    expect(router.push).not.toHaveBeenCalled();
  });

  test("con un solo tema va directo a sus casos", async () => {
    await renderVaho(center([topic({})]));
    await fireEvent.press(screen.getByTestId("center"));
    expect(params().topic).toBe("away");
  });

  test("con varios cuenta temas y casos, y abre la lista de temas", async () => {
    await renderVaho(center([topic({}), topic({ id: "debt", count: 2 })]));
    expect(screen.getByText("2 temas · 5 casos")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("center"));
    expect(params().topic).toBeUndefined();
  });
});

test("el guardado se anuncia al terminar, no mientras se escribe", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
  const view = await renderVaho(<SaveIndicator status="idle" />);
  await view.rerender(<SaveIndicator status="saving" />);
  expect(announce).not.toHaveBeenCalled();
  await view.rerender(<SaveIndicator status="saved" timestamp="10:32" />);
  expect(announce).toHaveBeenCalledWith("Guardado");
  expect(screen.getByText("Guardado a las 10:32")).toBeTruthy();
});
