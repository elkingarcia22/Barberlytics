import { beforeEach, describe, expect, test } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import { markEntry, readEntry } from "@/features/auth/entry";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { ActiveBranchProvider } from "@/features/branches";
import type { TeamRole } from "@/features/team/types";
import { Route, Routes } from "react-router";
import { EntryFlow } from "./EntryFlow";

const open = (account: string, role: TeamRole) => {
  const token = `mock-${account}-entrada`;
  db.sessions.set(token, account);
  return renderWithProviders(
    <Routes>
      <Route element={<RequireAuth />}>
        <Route
          path="*"
          element={
            <AccessProvider value={buildAccess({ role, previewing: false })}>
              <ActiveBranchProvider canSeeAll={false}>
                <p>adentro</p>
                <EntryFlow />
              </ActiveBranchProvider>
            </AccessProvider>
          }
        />
      </Route>
    </Routes>,
    { token }
  );
};

beforeEach(() => {
  db.reset();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe("al entrar", () => {
  test("se elige la sucursal una vez; al recargar no vuelve a salir", async () => {
    markEntry();
    const { unmount } = open("acc_admin", "owner");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("radio", { name: /north carolina/i }));
    await waitFor(() => expect(screen.queryByTestId("entry-branches")).not.toBeInTheDocument());
    expect(readEntry()).toBeNull();
    expect(window.localStorage.getItem("thema.branch.active")).toContain("nc");
    unmount();
    open("acc_admin", "owner");
    expect(await screen.findByText("adentro")).toBeInTheDocument();
    expect(screen.queryByTestId("entry-branches")).not.toBeInTheDocument();
  });

  test("una cuenta nueva ve lo que quedó listo", async () => {
    markEntry({ kind: "signup", company: "La Esquina", summary: "Sucursal y moneda listas." });
    open("acc_admin", "owner");
    expect(await screen.findByText("La Esquina ya tiene su espacio")).toBeInTheDocument();
    expect(screen.getByText("Sucursal y moneda listas.")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByTestId("entry-start"));
    await waitFor(() => expect(readEntry()).toBeNull());
  });

  test("al barbero de renta se le ofrece traer sus clientes hasta que dice que no tiene", async () => {
    markEntry();
    open("acc_renter", "barbero-renta");
    await userEvent.setup().click(await screen.findByTestId("entry-offer-never"));
    await waitFor(() => expect(db.accounts.byId.acc_renter?.importOfferClosed).toBe(true));
  });
});
