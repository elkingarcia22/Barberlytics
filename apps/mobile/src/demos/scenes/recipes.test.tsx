import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import type * as React from "react";
import { toast } from "sonner-native";

import { renderVaho } from "~/test/render";
import * as overlays from "~/vaho/overlays/confirm";

import { answer } from "../RecipeStage";
import { findScene } from "./index";
import { NoteSheet } from "./recipes";

const WAIT = { timeout: 3000 };

/** Pinta una receta y, si se pide, enciende «Que falle». */
async function show(piece: string, id: string, failing: boolean) {
  const Scene = findScene(piece, `datos.${id}`)!.render as () => React.ReactElement;
  await renderVaho(<Scene />);
  if (failing) await fireEvent(screen.getByLabelText("Que falle"), "valueChange", true);
}

beforeEach(() => jest.clearAllMocks());

describe("recetas «Con datos reales»", () => {
  test("el interruptor cambia al instante y vuelve si falla", async () => {
    await show("switch", "al-instante", true);
    const reminders = () => screen.getByLabelText("Recordatorios por mensaje");
    // iOS lo llama `value` y Android `on`.
    const isOn = () => reminders().props.value ?? reminders().props.on;
    await fireEvent(reminders(), "valueChange", false);
    expect(isOn()).toBe(false);
    await waitFor(() => expect(isOn()).toBe(true), WAIT);
    expect(toast.error).toHaveBeenCalled();
  });

  test.each([
    { failing: false, result: "success" as const },
    { failing: true, result: "error" as const },
  ])("borrar avisa cuando contesta el servidor (falla: $failing)", async ({ failing, result }) => {
    jest.spyOn(overlays, "confirm").mockResolvedValue(true);
    await show("confirm-dialog", "eliminar", failing);
    await fireEvent.press(screen.getByText("Borrar cupón"));
    expect(toast[result]).not.toHaveBeenCalled();
    await waitFor(() => expect(toast[result]).toHaveBeenCalled(), WAIT);
  });

  test("el formulario valida antes de enviar y pinta en su campo el error del servidor", async () => {
    await show("field", "validacion", true);
    await fireEvent.press(screen.getByText("Crear cliente"));
    expect(screen.getByText("Escribe el nombre.", { includeHiddenElements: true })).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText("Nombre, obligatorio"), "Julián");
    await fireEvent.changeText(screen.getByLabelText("Correo, obligatorio"), "julian@correo.co");
    await fireEvent.press(screen.getByText("Crear cliente"));
    await waitFor(() => expect(screen.getByText("Ese correo ya es de otro cliente.", { includeHiddenElements: true })).toBeTruthy(), WAIT);
    expect(screen.getByLabelText("Nombre, obligatorio").props.value).toBe("Julián");
  });

  test("la hoja de la nota solo se cierra si se guardó", async () => {
    const back = jest.spyOn(router, "back").mockImplementation(() => undefined);
    let failing = true;
    await renderVaho(<NoteSheet saveNote={(note) => answer(note, failing)} />);
    await fireEvent.changeText(screen.getByLabelText("Nota, obligatorio"), "Al 2");
    await fireEvent.press(screen.getByText("Guardar nota"));
    await waitFor(() => expect(toast.error).toHaveBeenCalled(), WAIT);
    expect(back).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Nota, obligatorio").props.value).toBe("Al 2");

    failing = false;
    await fireEvent.press(screen.getByText("Guardar nota"));
    await waitFor(() => expect(back).toHaveBeenCalledTimes(1), WAIT);
  });

  test("el horario no deja cerrar antes de abrir", async () => {
    await show("time-picker", "horario", false);
    await fireEvent.press(screen.getByText("Guardar horario"));
    expect(screen.getByText("Tiene que cerrar después de abrir.", { includeHiddenElements: true })).toBeTruthy();
    expect(toast.success).not.toHaveBeenCalled();
  });

  test("la lista vuelve al orden anterior si no se guardó", async () => {
    await show("sortable", "guardar-orden", true);
    await fireEvent(screen.getByLabelText("Corte clásico, posición 1 de 4"), "accessibilityAction", { nativeEvent: { actionName: "down" } });
    // Mientras guarda no hay asas y las filas ya están en el orden nuevo.
    expect(screen.queryByLabelText("Corte clásico, posición 1 de 4")).toBeNull();
    await waitFor(() => expect(screen.getByLabelText(/^Corte clásico, posición 1 de 4/)).toBeTruthy(), WAIT);
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
