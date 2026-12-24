import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import { BookListDialogs } from "./BookListDialogs";

const TOKEN = "mock-acc_admin-test";

function openTagDialog() {
  const onClose = vi.fn();
  const onDone = vi.fn();
  renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <BookListDialogs dialog={{ kind: "tag", ids: ["cli_029"] }} onClose={onClose} onDone={onDone} branchId="all" />
    </AccessProvider>,
    { route: "/clientes", token: TOKEN },
  );
  return { onClose, onDone };
}

describe("Ventanas de la lista de clientes", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("cancelar cierra la ventana y no suelta los clientes marcados", async () => {
    const { onClose, onDone } = openTagDialog();
    await userEvent.setup().click(await screen.findByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  test("al etiquetar, avisa de que ya se hizo", async () => {
    const { onClose, onDone } = openTagDialog();
    const user = userEvent.setup();
    await user.type(await screen.findByTestId("customer-tag-bulk-input"), "vip");
    await user.click(screen.getByTestId("customer-tag-bulk-save"));
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    expect(onClose).toHaveBeenCalled();
  });
});
