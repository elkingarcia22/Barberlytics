import { fireEvent, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import type { ChatAction } from "@/lib/chat/types";
import { renderVaho } from "~/test/render";

import { ChatActionCard } from "./ChatActionCard";
import { ChatQuestionCard } from "./ChatQuestionCard";

const ACTION: ChatAction = { id: "a", kind: "moveAppointment", title: "Mover la cita", rows: [{ label: "Hora", before: "4:00", after: "5:00" }], payload: {}, status: "proposed", href: "/agenda" };

describe("ChatActionCard", () => {
  test("dice qué cambia, aplica y anuncia el resultado", async () => {
    const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const onApply = jest.fn();
    const view = await renderVaho(<ChatActionCard action={ACTION} onApply={onApply} onUndo={jest.fn()} />);
    expect(screen.getByLabelText("Hora: antes 4:00, ahora 5:00")).toBeTruthy();
    await fireEvent.press(screen.getByText("Aplicar"));
    expect(onApply).toHaveBeenCalledTimes(1);

    await view.rerender(<ChatActionCard action={{ ...ACTION, status: "applied", undo: {} }} onApply={onApply} onUndo={jest.fn()} onNavigate={jest.fn()} />);
    expect(say).toHaveBeenCalledWith("Aplicado. Mover la cita");
    expect(screen.queryByText("Aplicar")).toBeNull();
    expect(screen.getByText("Deshacer")).toBeTruthy();
    expect(screen.getByText("Ver")).toBeTruthy();
    say.mockRestore();
  });

  test("si falla, dice por qué y deja reintentar", async () => {
    await renderVaho(<ChatActionCard action={{ ...ACTION, status: "failed", error: "Esa hora ya no está libre." }} onApply={jest.fn()} />);
    expect(screen.getByText("Esa hora ya no está libre.")).toBeTruthy();
    expect(screen.getByText("Intentar de nuevo")).toBeTruthy();
  });
});

describe("ChatQuestionCard", () => {
  test("una opción responde al tocarla", async () => {
    const onAnswer = jest.fn();
    await renderVaho(<ChatQuestionCard active question={{ options: ["Mateo", "Daniela"] }} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByLabelText("Daniela"));
    expect(onAnswer).toHaveBeenCalledWith("Daniela");
  });

  test("varias, con cantidad, se envían juntas y en el orden de la lista", async () => {
    const onAnswer = jest.fn();
    await renderVaho(<ChatQuestionCard active question={{ options: ["Cera", "Aceite"], multiple: { confirmLabel: "Sumar" }, quantity: { max: 3 } }} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByLabelText("Aceite"));
    await fireEvent.press(screen.getByLabelText("Cera"));
    await fireEvent.press(screen.getByText("Sumar · 2"));
    expect(onAnswer).toHaveBeenCalledWith("Cera · Aceite");
  });

  test("respondida se pliega; una vieja sin responder no se puede tocar", async () => {
    const onAnswer = jest.fn();
    const view = await renderVaho(<ChatQuestionCard active question={{ options: ["Mateo"], answer: "Mateo" }} onAnswer={onAnswer} />);
    expect(screen.getByLabelText("Respondiste: Mateo")).toBeTruthy();
    await view.rerender(<ChatQuestionCard active={false} question={{ options: ["Mateo"] }} onAnswer={onAnswer} />);
    await fireEvent.press(screen.getByLabelText("Mateo"));
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
