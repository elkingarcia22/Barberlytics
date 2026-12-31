/**
 * La nómina de todas las sucursales, solo para consultar: una fila por persona y forma de pago, con lo de
 * cada sucursal sumado. El salario y la renta son de la persona, no de la sucursal: se cuentan una vez.
 */

interface Line {
  date: string;
}

export interface BranchPayrollRow extends Record<string, unknown> {
  memberId: string;
  payout: string;
  net: number;
  salary?: number;
  rent?: number;
  lines?: Line[];
}

const SUMMED = ["services", "taxes", "serviceSales", "productSales", "serviceCommission", "productCommission", "tips", "tipsCash", "tipsCard", "tipsPaidOut", "tipPoolGiven", "tipPoolReceived", "deductions", "held", "counterSales", "adjustmentsTotal", "net", "rentPaid", "balance", "profit"] as const;
const LISTS = ["adjustments", "rentPayments"] as const;

const round = (value: number): number => Math.round(value * 100) / 100;
const numberOf = (row: BranchPayrollRow, key: string): number => (typeof row[key] === "number" ? (row[key] as number) : 0);

function mergePerson(rows: readonly { branchId: string; row: BranchPayrollRow }[]): BranchPayrollRow {
  const first = rows[0].row;
  const total = (key: string) => round(rows.reduce((sum, { row }) => sum + numberOf(row, key), 0));
  const once = (key: string) => Math.max(...rows.map(({ row }) => numberOf(row, key)));
  const summed = Object.fromEntries(SUMMED.filter((key) => first[key] !== undefined).map((key) => [key, total(key)]));
  const lists = Object.fromEntries(LISTS.filter((key) => first[key] !== undefined).map((key) => [key, rows.flatMap(({ row }) => (row[key] as unknown[] | undefined) ?? [])]));
  const salary = once("salary");
  const rent = once("rent");
  // Cada sucursal ya sumó el salario y restó la renta: se quita lo repetido.
  const repeated = round(total("salary") - salary - (total("rent") - rent));
  const fixed = (key: "net" | "balance" | "profit", correction: number) => (first[key] === undefined ? {} : { [key]: round(total(key) - correction) });
  const expenses = rows.map(({ row }) => row.chairExpenses as { fixed: number; variable: number; total: number } | undefined);
  const expense = (key: "fixed" | "variable" | "total") => round(expenses.reduce((sum, item) => sum + (item?.[key] ?? 0), 0));
  return {
    ...first,
    ...summed,
    ...lists,
    salary,
    rent,
    net: round(total("net") - repeated),
    ...fixed("balance", repeated),
    ...fixed("profit", -round(total("rent") - rent)),
    ...(first.chairExpenses !== undefined && { chairExpenses: { fixed: expense("fixed"), variable: expense("variable"), total: expense("total") } }),
    branchIds: rows.map(({ branchId }) => branchId),
    lines: rows.flatMap(({ branchId, row }) => (row.lines ?? []).map((line) => ({ ...line, branchId }))).sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function mergeBranches(branches: readonly { branchId: string; members: readonly BranchPayrollRow[] }[]): BranchPayrollRow[] {
  const people = new Map<string, { branchId: string; row: BranchPayrollRow }[]>();
  for (const { branchId, members } of branches) {
    for (const row of members) {
      const key = `${row.memberId}:${row.payout}`;
      people.set(key, [...(people.get(key) ?? []), { branchId, row }]);
    }
  }
  return [...people.values()].map(mergePerson);
}
