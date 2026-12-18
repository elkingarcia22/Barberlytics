import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "./Settings";

describe("Settings", () => {
  test("tocar el nombre de un ajuste de sí o no lo cambia", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SettingsBlock title="Avisos">
        <SettingsSwitch label="Enviar recordatorio" hint="Un día antes" checked={false} onCheckedChange={onChange} />
      </SettingsBlock>
    );
    await user.click(screen.getByText("Enviar recordatorio"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test("dentro de una caja la fila va en línea; suelta, en columnas con su ayuda", () => {
    render(
      <>
        <SettingsBlock variant="card" title="Color">
          <SettingsRow label="En caja" hint="No cabe">
            <span>control</span>
          </SettingsRow>
        </SettingsBlock>
        <SettingsRow label="Suelta" hint="Sí se ve">
          <span>control</span>
        </SettingsRow>
      </>
    );
    expect(screen.queryByText("No cabe")).not.toBeInTheDocument();
    expect(screen.getByText("Sí se ve")).toBeInTheDocument();
  });
});
