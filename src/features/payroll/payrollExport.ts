import type { AppMessageKey } from "@/app/i18n/types";
import { columnIdsFor, columnLabel, columnValue } from "./payrollHome";
import { RULE_KEYS, type Payout, type PayrollLine, type PayrollMember } from "./types";

/** Lo que se descarga de la nómina, en filas: la lista de una forma de pago y el detalle de una persona. */

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

export interface ExportSheet {
  /** El nombre del archivo, sin la extensión. */
  filename: string;
  title: string;
  header: readonly string[];
  rows: readonly (readonly (string | number)[])[];
}

interface ListExport {
  members: readonly PayrollMember[];
  payout: Payout;
  from: string;
  to: string;
  /** Dónde trabajó cada quien; solo al mirar todas las sucursales. */
  branchNames?: (member: PayrollMember) => string;
}

export function listSheet(t: Translate, { members, payout, from, to, branchNames }: ListExport): ExportSheet {
  const ids = columnIdsFor(payout).filter((id) => id !== "member");
  return {
    filename: `nomina-${branchNames ? "todas-las-sucursales-" : ""}${payout}-${from}-${to}`,
    title: t("payroll.title"),
    header: [t("payroll.column.member"), ...(branchNames ? [t("payroll.column.branches")] : []), ...ids.map((id) => columnLabel(t, id))],
    rows: members.map((member) => [member.name, ...(branchNames ? [branchNames(member)] : []), ...ids.map((id) => columnValue(member, id))]),
  };
}

const round = (value: number): number => Math.round(value * 100) / 100;

/** Para el nombre de un archivo: sin tildes ni signos que un sistema no acepte. */
const slug = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface DetailExport {
  member: PayrollMember;
  from: string;
  to: string;
  branchName: (id: string) => string;
  /** El día y la hora de la cita, como se leen en la sucursal. */
  dayOf: (line: PayrollLine) => string;
  timeOf: (line: PayrollLine) => string;
}

/** Cita por cita, del precio a lo que gana, con el total al final. */
export function detailSheet(t: Translate, { member, from, to, branchName, dayOf, timeOf }: DetailExport): ExportSheet {
  const isRent = member.payout === "rent";
  const hasBranches = member.lines.some((line) => line.branchId);
  const amounts: readonly { label: string; value: (line: PayrollLine) => number }[] = [
    { label: t("payroll.line.gross"), value: (line) => line.gross ?? line.sale },
    { label: t("payroll.line.discount"), value: (line) => line.discount ?? 0 },
    { label: t("payroll.line.tax"), value: (line) => line.tax ?? 0 },
    { label: t("payroll.line.cost"), value: (line) => line.cost ?? 0 },
    { label: t("payroll.line.refunded"), value: (line) => line.refunded ?? 0 },
    { label: t("payroll.line.base"), value: (line) => line.sale },
    ...(isRent
      ? [{ label: t("payroll.column.deductions"), value: (line: PayrollLine) => line.deduction }]
      : [
          { label: t("payroll.line.commission"), value: (line: PayrollLine) => line.commission },
          { label: t("payroll.line.extraColumn"), value: (line: PayrollLine) => line.extra },
        ]),
    { label: t("payroll.column.tips"), value: (line) => line.tip },
  ];
  const texts = [t("payroll.line.date"), t("payroll.line.time"), t("payroll.line.client"), t("payroll.line.service"), ...(hasBranches ? [t("payroll.column.branches")] : []), t("payroll.line.rule"), "%"];
  return {
    filename: `nomina-${slug(member.name)}-${from}-${to}`,
    title: member.name,
    header: [...texts, ...amounts.map((item) => item.label)],
    rows: [
      ...member.lines.map((line) => [dayOf(line), timeOf(line), line.client, line.service, ...(hasBranches ? [line.branchId ? branchName(line.branchId) : ""] : []), t(RULE_KEYS[line.rule]), line.rate ?? "", ...amounts.map((item) => item.value(line))]),
      [t("payroll.total"), ...texts.slice(1).map(() => ""), ...amounts.map((item) => round(member.lines.reduce((sum, line) => sum + item.value(line), 0)))],
    ],
  };
}
