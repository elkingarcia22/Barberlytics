import * as React from "react";
import { describe, expect, test } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { es, type MessageKey, type MessageParams } from "@/i18n";
import { EMPTY_CONDITIONS, compactConditions, type ConditionGroup } from "@/lib/conditions";
import { ConditionBuilder } from "./ConditionBuilder";
import { describeConditions, type ConditionField } from "./conditionFields";

const FIELDS: readonly ConditionField[] = [
  { id: "visits", label: "Visitas", type: "number", suffix: "visitas" },
  { id: "stage", label: "Etapa", type: "select", options: [{ value: "vip", label: "VIP" }, { value: "new", label: "Nuevo" }] },
  { id: "name", label: "Nombre", type: "text" },
];
const t = (key: MessageKey, params?: MessageParams) => Object.entries(params ?? {}).reduce<string>((text, [name, value]) => text.replace(`{${name}}`, String(value)), es[key]);

function Harness({ initial = EMPTY_CONDITIONS, maxRules }: { initial?: ConditionGroup; maxRules?: number }) {
  const [value, setValue] = React.useState(initial);
  return (
    <>
      <ConditionBuilder fields={FIELDS} value={value} onChange={setValue} maxRules={maxRules} />
      <pre data-testid="json">{JSON.stringify(compactConditions(value))}</pre>
    </>
  );
}
const json = () => JSON.parse(screen.getByTestId("json").textContent ?? "null") as ConditionGroup | null;
const row = (n: number) => screen.getByRole("group", { name: `Condición ${n}` });

describe("ConditionBuilder", () => {
  test("se arma una condición: dato, comparación y valor", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Agregar condición" }));
    expect(json()).toBeNull();
    await user.type(within(row(1)).getByLabelText("Valor"), "5{Enter}");
    expect(json()).toEqual({ match: "all", items: [{ field: "visits", operator: "gte", value: 5 }] });

    await user.click(within(row(1)).getByRole("combobox", { name: "Dato" }));
    await user.click(screen.getByRole("option", { name: "Nombre" }));
    expect(json()).toBeNull();
    await user.type(within(row(1)).getByLabelText("Valor"), "gil");
    expect(json()?.items).toEqual([{ field: "name", operator: "contains", value: "gil" }]);

    await user.click(within(row(1)).getByRole("combobox", { name: "Comparación" }));
    await user.click(screen.getByRole("option", { name: "está vacío" }));
    expect(within(row(1)).queryByLabelText("Valor")).not.toBeInTheDocument();
    expect(json()?.items).toEqual([{ field: "name", operator: "empty", value: null }]);
  });

  test("con dos o más se elige si cumplen todas o alguna, y se quitan una a una", async () => {
    const user = userEvent.setup();
    const initial: ConditionGroup = { match: "all", items: [{ field: "visits", operator: "gte", value: 5 }, { field: "stage", operator: "is", value: ["vip"] }] };
    render(<Harness initial={initial} />);
    await user.click(screen.getByRole("combobox", { name: "Cómo se combinan" }));
    await user.click(screen.getByRole("option", { name: "Cumple alguna" }));
    expect(json()?.match).toBe("any");
    await user.click(screen.getByRole("button", { name: "Quitar condición 1" }));
    expect(json()?.items).toEqual([initial.items[1]]);
    expect(screen.queryByRole("combobox", { name: "Cómo se combinan" })).not.toBeInTheDocument();
  });

  test("un grupo mezcla «y» con «o», y al quedarse sin condiciones desaparece", async () => {
    const user = userEvent.setup();
    render(<Harness initial={{ match: "all", items: [{ field: "visits", operator: "gte", value: 5 }] }} />);
    await user.click(screen.getByRole("button", { name: "Agregar grupo" }));
    const group = screen.getByRole("group", { name: "Grupo de condiciones" });
    await user.type(within(group).getByLabelText("Valor"), "1{Enter}");
    expect(json()?.items[1]).toEqual({ match: "any", items: [{ field: "visits", operator: "gte", value: 1 }] });
    await user.click(within(group).getByRole("button", { name: "Quitar condición 1" }));
    expect(screen.queryByRole("group", { name: "Grupo de condiciones" })).not.toBeInTheDocument();
  });

  test("al llegar al tope no se agregan más", () => {
    render(<Harness maxRules={1} initial={{ match: "all", items: [{ field: "visits", operator: "gte", value: 5 }] }} />);
    expect(screen.getByRole("button", { name: "Agregar condición" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Agregar grupo" })).toBeDisabled();
  });

  test("se lee en una frase", () => {
    const group: ConditionGroup = { match: "all", items: [{ field: "visits", operator: "gte", value: 5 }, { match: "any", items: [{ field: "stage", operator: "is", value: ["vip", "new"] }, { field: "name", operator: "contains", value: "gil" }] }] };
    expect(describeConditions(group, FIELDS, t)).toBe("Visitas es al menos 5 visitas y (Etapa es VIP, Nuevo o Nombre contiene «gil»)");
    expect(describeConditions(null, FIELDS, t)).toBe("");
  });
});
