import { describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/render";
import { FollowUpReplyDialog } from "./FollowUpReplyDialog";
import { withSuggestion } from "./followUpResultsModel";

describe("withSuggestion", () => {
  test("suma la sugerencia como una frase más y no la repite", () => {
    expect(withSuggestion("", "Está de viaje")).toBe("Está de viaje");
    expect(withSuggestion("Contestó rápido.", "Está de viaje")).toBe("Contestó rápido. Está de viaje");
    expect(withSuggestion("está de viaje", "Está de viaje")).toBe("está de viaje");
  });
});

describe("FollowUpReplyDialog", () => {
  test("pide elegir la respuesta y manda lo que dijo, con las sugerencias de esa respuesta", async () => {
    // Arrange
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderWithProviders(<FollowUpReplyDialog target={{ count: 3 }} onClose={() => {}} onSubmit={onSubmit} />);
    const submit = screen.getByRole("button", { name: "Anotar (3)" });
    expect(submit).toBeDisabled();
    // Act
    await user.click(screen.getByRole("button", { name: /Aún no/ }));
    await user.click(screen.getByRole("button", { name: "Está de viaje" }));
    await user.click(submit);
    // Assert
    expect(onSubmit).toHaveBeenCalledWith("notYet", "Está de viaje");
  });
});
