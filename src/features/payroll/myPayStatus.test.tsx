import { expect, test } from "vitest";
import { renderWithProviders, screen, within } from "@/test/render";
import { MyPayStatus } from "./MyPayStatus";
import type { PayrollMember } from "./types";

const adjustment = (kind: "bonus" | "shortage" | "loan", amount: number) => ({ id: kind, kind, amount, note: `nota ${kind}`, createdAt: "2026-10-05T10:00:00Z", createdBy: "Carolina" });

test("el faltante de caja y la cuota de un préstamo restan; el bono suma", () => {
  const member = { adjustments: [adjustment("bonus", 20), adjustment("shortage", 15), adjustment("loan", 33)], rentPayments: [] } as unknown as PayrollMember;
  renderWithProviders(<MyPayStatus run={null} member={member} formatMoney={(value) => `$${value}`} />);
  const moves = within(screen.getByTestId("my-pay-moves"));
  expect(moves.getByText("+ $20")).toBeInTheDocument();
  expect(moves.getByText("− $15")).toBeInTheDocument();
  expect(moves.getByText("− $33")).toBeInTheDocument();
});
