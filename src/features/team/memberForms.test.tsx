import { useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, screen, within, waitFor } from "@/test/render";
import { AccessProvider, buildAccess } from "@/features/access";
import { db } from "@/mocks/db";
import { isBarberRole, type ServiceOverride, type TeamRole } from "./types";
import { MemberProfilePage } from "./MemberProfilePage";
import { MemberWizardPage } from "./MemberWizardPage";
import { defaultPayments, draftFromRole, toggleBranch, validateTab } from "./memberDraft";
import { PaymentsForm, PaymentsView } from "./forms/PaymentsForm";
import { ServicesForm } from "./forms/ServicesForm";
import { overrideFor, skillLabel } from "./teamUtils";
import type { Service } from "@/features/calendar/types";

/* jsdom no tiene canvas: el lienzo de ECharts se sustituye por un hueco. */
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div /> }));

const TOKEN = "mock-acc_admin-test";
const STEP_UP = "paso-ok";
const PAGE_TIMEOUT = 60_000;

const setCountry = (id: string, country: string) => {
  db.settings.lists.branches = db.settings.lists.branches.map((branch) => (branch.id === id ? { ...branch, country } : branch));
};
const call = (path: string, method = "GET", body?: unknown, stepUp = false) =>
  fetch(`http://localhost:3000/api${path}`, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", ...(stepUp ? { "X-Step-Up": STEP_UP } : {}) }, body: body ? JSON.stringify(body) : undefined });
const renderWizard = (role: TeamRole) =>
  renderWithProviders(<AccessProvider value={buildAccess({ role: "owner" })}><MemberWizardPage /></AccessProvider>, { route: `/usuarios/nuevo?rol=${role}`, token: TOKEN });
const newMember = (extra: Record<string, unknown>) => ({ role: "barbero-renta", branchId: "ma", firstName: "Nora", lastName: "Paz", phone: "+16175550199", email: "nora@barberia.com", levelId: "lvl_junior", ...extra });

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
  db.stepUps.set(STEP_UP, { accountId: "acc_admin", expiresAt: Date.now() + 60_000 } as never);
});

describe("el borrador", () => {
  test("pide al menos una sucursal y la principal es siempre una de las marcadas", () => {
    const draft = toggleBranch(draftFromRole("recepcion", "ma"), "nc", true, "ma");
    expect(draft).toMatchObject({ branchId: "ma", branchIds: ["ma", "nc"] });
    const onlyNc = toggleBranch(draft, "ma", false, "ma");
    expect(onlyNc).toMatchObject({ branchId: "nc", branchIds: ["nc"] });
    expect(validateTab("branches", onlyNc)).toEqual({});
    expect(validateTab("branches", toggleBranch(onlyNc, "nc", false, "ma"))).toHaveProperty("branchIds");
  });

  test("la cuenta lleva solo números y la enmascarada pasa", () => {
    const withAccount = (accountNumber: string) => validateTab("payments", { ...draftFromRole("barbero-renta", "ma"), payments: { ...defaultPayments(), accountNumber } });
    expect(withAccount("•••• 4471")).toEqual({});
    expect(withAccount("123 456")).toEqual({});
    expect(withAccount("12A")).toHaveProperty("accountNumber");
    expect(withAccount("1".repeat(41))).toHaveProperty("accountNumber");
  });

  test("una habilidad se lee en el idioma de quien mira; la escrita a mano, tal cual", () => {
    const options = [{ name: "Barba", nameEn: "Beard" }];
    expect(skillLabel("Barba", options, "en")).toBe("Beard");
    expect(skillLabel("Barba", options, "es")).toBe("Barba");
    expect(skillLabel("Trenzas", options, "en")).toBe("Trenzas");
  });
});

describe("el servidor", () => {
  test("entra en todas las sucursales marcadas y en el orden de cada una; sin ninguna, no se crea", async () => {
    expect((await call("/team/members", "POST", newMember({ branchIds: [] }))).status).toBe(422);
    const created = await (await call("/team/members", "POST", newMember({ branchIds: ["ma", "nc"] }))).json();
    expect(created.branchIds).toEqual(["ma", "nc"]);
    const inOrder = (branchId: string) => db.team.orders.find((order) => order.branchId === branchId)?.calendar.includes(created.id);
    expect([inOrder("ma"), inOrder("nc"), inOrder("ri")]).toEqual([true, true, false]);
  });

  test("el documento sale enmascarado, se conserva al guardar y cambiar la ruta pide confirmar la identidad", async () => {
    const renter = db.team.members.find((member) => member.role === "barbero-renta")!;
    const path = `/team/members/${renter.id}`;
    const payments = { ...renter.payments, accountNumber: "•••• 4471", documentType: "CC", documentNumber: "1020304050", routingNumber: "011000015" };
    const saved = await (await call(path, "PATCH", { payments })).json();
    expect(saved.payments.documentNumber).toBe("•••• 4050");
    expect((await call(path, "PATCH", { payments: saved.payments })).ok).toBe(true);
    const stored = () => db.team.members.find((member) => member.id === renter.id)?.payments;
    expect(stored()).toMatchObject({ documentNumber: "1020304050", accountNumber: renter.payments?.accountNumber });
    const rerouted = { payments: { ...saved.payments, routingNumber: "999" } };
    expect((await call(path, "PATCH", rerouted)).status).toBe(403);
    expect((await call(path, "PATCH", rerouted, true)).ok).toBe(true);
    expect((await call(path, "PATCH", { payments: { ...saved.payments, accountNumber: "12A" } }, true)).status).toBe(422);
    expect((await (await call(`${path}/bank`, "GET", undefined, true)).json()).documentNumber).toBe("1020304050");
  });
});

describe("en pantalla", { timeout: PAGE_TIMEOUT }, () => {
  test("el alta suma el paso Sucursales tras el perfil, menos para un dueño", async () => {
    const user = userEvent.setup();
    const { unmount } = renderWizard("recepcion");
    await user.type(await screen.findByTestId("profile-first-name"), "Nora");
    await user.type(screen.getByTestId("profile-last-name"), "Paz");
    await user.type(screen.getByTestId("profile-email"), "nora@barberia.com");
    await user.type(within(screen.getByTestId("profile-form")).getAllByRole("textbox").find((input) => input.getAttribute("type") === "tel")!, "6175550199");
    await user.click(screen.getByTestId("wizard-next"));
    const form = within(await screen.findByTestId("branches-form"));
    expect(form.getByRole("switch", { name: "Massachusetts" })).toBeChecked();
    await user.click(form.getByRole("switch", { name: "Massachusetts" }));
    await user.click(screen.getByTestId("wizard-next"));
    expect(form.getByRole("alert")).toBeInTheDocument();
    await user.click(form.getByRole("switch", { name: "North Carolina" }));
    await user.click(screen.getByTestId("wizard-next"));
    await waitFor(() => expect(screen.queryByTestId("branches-form")).not.toBeInTheDocument());
    unmount();
    renderWizard("owner");
    await screen.findByTestId("profile-first-name");
    expect(screen.queryByText("Sucursales")).not.toBeInTheDocument();
  });

  test("«Marcar todos» marca y quita, y conserva los ajustes propios", async () => {
    const services = ["Corte", "Barba", "Color"].map((name) => ({ id: name, name, category: "Barbería", durationMin: 30, price: 20 }) as Service);
    let current: ServiceOverride[] = [{ ...overrideFor([], services[0].id), offered: false, price: 99 }];
    function Harness() {
      const [value, setValue] = useState(current);
      return <ServicesForm services={services} value={value} onChange={(next) => { current = next; setValue(next); }} formatMoney={String} />;
    }
    const user = userEvent.setup();
    renderWithProviders(<Harness />, { token: TOKEN });
    const all = screen.getByRole("checkbox", { name: "Marcar todos" });
    expect(all).toHaveAttribute("aria-checked", "mixed");
    await user.click(all);
    expect(current.every((item) => item.offered)).toBe(true);
    expect(overrideFor(current, services[0].id).price).toBe(99);
    await user.click(all);
    expect(services.every((service) => !overrideFor(current, service.id).offered)).toBe(true);
  });

  test("Colombia pide documento y los demás países, número de ruta; sin lista de bancos, se escribe", async () => {
    setCountry("nc", "Colombia");
    setCountry("ri", "Venezuela");
    const form = (branchId: string) => renderWithProviders(<PaymentsForm branchId={branchId} value={defaultPayments()} onChange={() => undefined} />, { token: TOKEN });
    const first = form("ma");
    expect(await screen.findByTestId("payments-routing")).toBeInTheDocument();
    expect(screen.queryByTestId("payments-document")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("combobox"));
    expect(await screen.findByRole("option", { name: /Chase/ })).toBeInTheDocument();
    first.unmount();
    const second = form("nc");
    expect(await screen.findByTestId("payments-document")).toBeInTheDocument();
    expect(screen.queryByTestId("payments-routing")).not.toBeInTheDocument();
    second.unmount();
    form("ri");
    expect(await screen.findByTestId("payments-bank")).toBeInTheDocument();
  });

  test("quien solo tiene documento también puede ver el número completo", async () => {
    setCountry("nc", "Colombia");
    const view = (value: Partial<ReturnType<typeof defaultPayments>>) =>
      renderWithProviders(<PaymentsView memberId="team-30" branchId="nc" value={{ ...defaultPayments(), ...value }} formatMoney={String} />, { token: TOKEN });
    const { unmount } = view({ documentType: "CC", documentNumber: "•••• 4050" });
    expect(await screen.findByText("•••• 4050")).toBeInTheDocument();
    expect(screen.getByTestId("payments-account-reveal")).toBeInTheDocument();
    unmount();
    view({});
    expect(screen.queryByTestId("payments-account-reveal")).not.toBeInTheDocument();
  });

  test("desde la ficha se llama y se escribe con un toque", async () => {
    const barber = db.team.members.find((member) => isBarberRole(member.role))!;
    renderWithProviders(
      <AccessProvider value={buildAccess({ role: "owner" })}><Routes><Route path="/usuarios/miembros/:id" element={<MemberProfilePage />} /></Routes></AccessProvider>,
      { route: `/usuarios/miembros/${barber.id}`, token: TOKEN }
    );
    expect(await screen.findByRole("link", { name: barber.phone })).toHaveAttribute("href", `tel:${barber.phone.replace(/[^\d+]/g, "")}`);
    expect(screen.getByRole("link", { name: barber.email })).toHaveAttribute("href", `mailto:${barber.email}`);
  });
});
