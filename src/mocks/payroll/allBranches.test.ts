import { describe, expect, test } from "vitest";
import { mergeBranches } from "./allBranches";

const line = (date: string) => ({ date });

describe("nómina de todas las sucursales", () => {
  test("suma lo de cada sucursal y cuenta el salario una sola vez", () => {
    const [row, ...rest] = mergeBranches([
      { branchId: "ma", members: [{ memberId: "a", payout: "salary", net: 540, salary: 500, tips: 40, lines: [line("2026-09-21")] }] },
      { branchId: "ut", members: [{ memberId: "a", payout: "salary", net: 510, salary: 500, tips: 10, lines: [line("2026-09-22")] }] },
    ]);
    expect(rest).toHaveLength(0);
    expect(row).toMatchObject({ salary: 500, tips: 50, net: 550, branchIds: ["ma", "ut"] });
    expect(row.lines).toEqual([{ date: "2026-09-22", branchId: "ut" }, { date: "2026-09-21", branchId: "ma" }]);
  });

  test("la renta también se cuenta una vez, en el neto, el saldo y lo que le queda", () => {
    const [row] = mergeBranches([
      { branchId: "ma", members: [{ memberId: "b", payout: "rent", net: -200, rent: 300, held: 100, rentPaid: 50, balance: -150, profit: 200 }] },
      { branchId: "ut", members: [{ memberId: "b", payout: "rent", net: -260, rent: 300, held: 40, rentPaid: 0, balance: -260, profit: -100 }] },
    ]);
    // 100 + 40 − 300 = −160; con los 50 pagados, −110. De ganancia, 200 − 100 + los 300 repetidos.
    expect(row).toMatchObject({ rent: 300, net: -160, balance: -110, profit: 400 });
  });

  test("con dos formas de pago distintas quedan dos filas", () => {
    const rows = mergeBranches([
      { branchId: "ma", members: [{ memberId: "c", payout: "commission", net: 10 }] },
      { branchId: "ut", members: [{ memberId: "c", payout: "rent", net: -10 }] },
    ]);
    expect(rows.map((row) => row.payout)).toEqual(["commission", "rent"]);
  });
});
