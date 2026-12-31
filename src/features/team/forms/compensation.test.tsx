import * as React from "react";
import { describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/render";
import { defaultCompensation, draftFromMember, draftFromRole, validateTab } from "../memberDraft";
import type { Compensation, TeamMember } from "../types";
import { CompensationForm, CompensationView } from "./CompensationForm";

const money = (value: number) => `$${value}`;

function Harness({ initial, onChange }: { initial: Compensation; onChange: (value: Compensation) => void }) {
  const [value, setValue] = React.useState(initial);
  return (
    <CompensationForm
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
      formatMoney={money}
    />
  );
}

describe("cómo se le paga a cada quien", () => {
  test("un gerente que también atiende tiene su compensación desde el borrador", () => {
    expect(draftFromRole("admin", "ma").compensation).toEqual(defaultCompensation());
    expect(draftFromRole("barbero-renta", "ma").compensation).toBeNull();
    const manager = { role: "owner", isAlsoBarber: true, compensation: null } as TeamMember;
    expect(draftFromMember({ ...manager, homeBranchId: "ma" }).compensation).toEqual(defaultCompensation());
  });

  test("sin compensación, la ficha lo dice en vez de salir en blanco", () => {
    renderWithProviders(<CompensationView value={null} formatMoney={money} />);
    expect(screen.getByText("Falta decir cómo se le paga")).toBeInTheDocument();
  });

  test("la escala dice hasta dónde llega cada tramo y deja elegir cómo paga", async () => {
    const onChange = vi.fn();
    renderWithProviders(<Harness initial={{ ...defaultCompensation(), type: "scale", scale: [{ from: 1000, percent: 45 }, { from: 2000, percent: 50 }] }} onChange={onChange} />);
    const user = userEvent.setup();
    expect(screen.getByText("Hasta $2000")).toBeInTheDocument();
    expect(screen.getByText("Sin tope")).toBeInTheDocument();
    await user.click(screen.getByText("Por tramos"));
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ scaleMode: "progressive" });
    await user.click(screen.getByTestId("scale-add"));
    expect(onChange.mock.lastCall?.[0].scale.at(-1)).toEqual({ from: 3000, percent: 55 });
  });

  test("no se guarda una escala vacía, repetida ni un valor por unidad sin valor", () => {
    const errorsOf = (patch: Partial<Compensation>) => validateTab("compensation", { ...draftFromRole("barbero-comision", "ma"), compensation: { ...defaultCompensation(), ...patch } });
    expect(errorsOf({})).toEqual({});
    expect(errorsOf({ type: "scale" })).toHaveProperty("scale");
    expect(errorsOf({ productType: "scale", productScale: [{ from: 5, percent: 1 }, { from: 5, percent: 2 }] })).toHaveProperty("productScale");
    expect(errorsOf({ productType: "fixed" })).toHaveProperty("productAmount");
    expect(errorsOf({ productType: "fixed", productAmount: 2 })).toEqual({});
  });
});
