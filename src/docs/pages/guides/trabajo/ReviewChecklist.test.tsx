import { describe, expect, test } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/render";
import { ReviewChecklist } from "./ReviewChecklist";

const check = (name: string) => screen.getByRole("checkbox", { name });

describe("Flujo de trabajo › Mírala", () => {
  test("cada casilla cambia la muestra y desmarcarla la devuelve", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ReviewChecklist />);
    const sample = screen.getByTestId("review-sample");
    const initialMode = sample.dataset.mode;

    await user.click(check("Modo claro"));
    expect(sample).toHaveAttribute("data-mode", "light");
    await user.click(check("Modo oscuro"));
    expect(sample).toHaveAttribute("data-mode", "dark");
    await user.click(check("Modo oscuro"));
    expect(sample).toHaveAttribute("data-mode", "light");
    await user.click(check("Modo claro"));
    expect(sample).toHaveAttribute("data-mode", initialMode);

    await user.click(check("Celular, 375 px"));
    expect(sample).toHaveAttribute("data-width", "narrow");
    await user.click(check("Sin desbordes ni textos cortados"));
    expect(sample).toHaveTextContent("Andrés Felipe Gómez Villavicencio");
  });

  test("con las cuatro marcadas dice que está lista", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ReviewChecklist />);
    for (const box of screen.getAllByRole("checkbox")) await user.click(box);
    expect(screen.getByRole("status")).toHaveTextContent("Lista para entregar.");
  });
});
