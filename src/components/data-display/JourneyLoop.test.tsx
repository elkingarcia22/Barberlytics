import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JourneyLoop } from "./JourneyLoop";

describe("JourneyLoop", () => {
  it("dibuja el camino y el ciclo, y cada parada con personas se abre con clic o Enter", async () => {
    // Arrange
    const onLost = vi.fn();
    const onRetained = vi.fn();
    const user = userEvent.setup();
    render(
      <JourneyLoop
        path={[
          { id: "new", label: "Nuevo", value: "120" },
          { id: "retained", label: "Retenido", value: "64", highlight: true, onSelect: onRetained },
        ]}
        transitions={["pasa el 53 %"]}
        weakTransition={0}
        loop={[
          { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
          { id: "lost", label: "Perdidos", value: "9", tone: "negative", onSelect: onLost },
        ]}
        outLabel="Se alejan desde cualquier etapa"
        backLabel="Vuelven al camino"
        ariaLabel="El camino del cliente"
      />
    );
    // Act
    await user.click(screen.getByRole("button", { name: "Perdidos, 9" }));
    screen.getByRole("button", { name: "Retenido, 64" }).focus();
    await user.keyboard("{Enter}");
    // Assert
    expect(onLost).toHaveBeenCalledOnce();
    expect(onRetained).toHaveBeenCalledOnce();
    expect(screen.getByRole("group", { name: "El camino del cliente" })).toBeInTheDocument();
    // Lo que no se abre no se anuncia como botón
    expect(screen.queryByRole("button", { name: "Nuevo, 120" })).not.toBeInTheDocument();
  });

  it("de cada etapa salen los que se fueron ahí, y se abren", async () => {
    // Arrange
    const onLeft = vi.fn();
    const user = userEvent.setup();
    render(
      <JourneyLoop
        path={[
          { id: "new", label: "Nuevo", value: "120", exit: { amount: 6, value: "6", label: "se salieron", ariaLabel: "Se salieron en Nuevo", onSelect: onLeft } },
          { id: "vip", label: "VIP", value: "18", exit: { amount: 0, value: "0", label: "se salieron" } },
        ]}
        loop={[{ id: "lost", label: "Perdidos", value: "9" }]}
        outLabel="Se alejan"
        backLabel="Vuelven"
        ariaLabel="El camino del cliente"
      />
    );
    // Act
    await user.click(screen.getByTestId("journey-loop-exit-new"));
    // Assert
    expect(onLeft).toHaveBeenCalledOnce();
    expect(screen.getByTestId("journey-loop-exit-new")).toHaveAccessibleName("Se salieron en Nuevo, 6");
    expect(screen.getByTestId("journey-loop-exit-vip")).toHaveAttribute("role", "img");
  });
});
