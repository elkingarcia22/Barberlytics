import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { fireEvent } from "@testing-library/react";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import { SettingsSectionPage } from "./SettingsSectionPage";

const TOKEN = "mock-acc_admin-branches";

function renderSection(id: string) {
  db.sessions.set(TOKEN, "acc_admin");
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <Routes>
        <Route path="/configuracion/:seccion" element={<SettingsSectionPage />} />
      </Routes>
    </AccessProvider>,
    { route: `/configuracion/${id}`, token: TOKEN }
  );
}

describe("sucursales en Configuración", () => {
  beforeEach(() => db.reset());

  test("se busca una, se abre su ficha y se desactiva", async () => {
    const user = userEvent.setup();
    renderSection("sucursales");
    const search = await screen.findByTestId("branches-search");
    await user.type(within(search.parentElement!).getByRole("searchbox"), "charlotte");
    expect(screen.queryByText("Rhode Island")).toBeNull();
    await user.click(screen.getByText("North Carolina"));
    expect(await screen.findByTestId("branch-detail")).toBeInTheDocument();
    await user.click(screen.getByTestId("branch-status"));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Desactivar" }));
    await waitFor(() => expect(db.settings.lists.branches.find((item) => item.id === "nc")?.status).toBe("inactive"));
  });

  test("borrarla pide escribir su nombre", async () => {
    const user = userEvent.setup();
    renderSection("sucursales");
    await user.click(await screen.findByText("Utah"));
    await user.click(await screen.findByTestId("branch-delete"));
    const dialog = await screen.findByRole("alertdialog");
    const confirm = within(dialog).getByRole("button", { name: /borrar|eliminar/i });
    expect(confirm).toBeDisabled();
    fireEvent.change(within(dialog).getByRole("textbox"), { target: { value: "Utah" } });
    expect(confirm).toBeEnabled();
  });

  test("un ajuste guardado para una sucursal solo cambia en ella", async () => {
    const user = userEvent.setup();
    renderSection("tarifa-tarjeta");
    const before = structuredClone(db.settings.sections.cardFee);
    await user.click(await screen.findByTestId("settings-scope-select"));
    await user.click(await screen.findByRole("option", { name: "North Carolina" }));
    const switchControl = (await screen.findAllByRole("switch"))[0];
    await user.click(switchControl);
    // Con cambios sin guardar no se salta a otra sucursal.
    expect(screen.getByTestId("settings-scope-select")).toBeDisabled();
    const name = screen.queryByTestId("cardFee-name");
    if (name && !(name as HTMLInputElement).value) fireEvent.change(name, { target: { value: "Tarjeta" } });
    await user.click(screen.getByTestId("settings-save"));
    await waitFor(() => expect(db.settings.branchSections?.nc?.cardFee).toBeDefined());
    expect(db.settings.sections.cardFee).toEqual(before);
    expect(await screen.findByTestId("settings-scope-reset")).toBeInTheDocument();
  });
});
