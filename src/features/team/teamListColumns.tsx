import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { FilterSortHeader, SortOnlyHeader } from "@/components/data-display/TableHeaderControls";
import type { AppMessageKey } from "@/app/i18n/types";
import { teamColumns } from "./teamHome";
import { NO_LEVEL, countByLevel, nextTeamSort, type TeamListRow, type TeamSort, type TeamSortKey } from "./teamList";
import type { Level } from "./types";

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

const EMPTY = "—";

const SORTABLE: readonly { key: TeamSortKey; label: AppMessageKey; align?: "right" }[] = [
  { key: "person", label: "team.column.person" },
  { key: "role", label: "team.column.role" },
  { key: "branch", label: "team.column.branch" },
  { key: "email", label: "team.column.email" },
  { key: "phone", label: "team.column.phone" },
  { key: "chair", label: "team.column.chair" },
  { key: "agenda", label: "team.column.agenda", align: "right" },
  { key: "services", label: "team.column.services", align: "right" },
  { key: "revenue", label: "team.column.revenue", align: "right" },
  { key: "payout", label: "team.column.payout", align: "right" },
  { key: "status", label: "team.column.status" },
  { key: "lastActive", label: "team.column.lastActive" },
];

export interface TeamListColumnsAccess {
  /** Ve lo generado, lo liquidado y la cuenta de los barberos. */
  money: boolean;
  /** Ve el contacto de los demás. */
  contact: boolean;
  /** La lista está puesta en «Barbero en renta»: solo ahí tiene sentido la cuenta. */
  rentOnly: boolean;
}

/** Las columnas del equipo con las que salen de la ficha: nivel y sucursal, contacto y, en renta, la cuenta. */
export function teamListColumns(t: Translate, { money, contact, rentOnly }: TeamListColumnsAccess): readonly TableColumnSpec[] {
  const columns = teamColumns(t, { money });
  // El estado va con quién es: al final quedaba tras el scroll lateral, y es lo que se cambia desde la fila.
  const status = columns.filter((column) => column.id === "status");
  return columns.flatMap((column) => {
    if (column.id === "status") return [];
    if (column.id === "role") return [column, { id: "level", label: t("team.column.level") }, ...status];
    if (column.id === "branch")
      return [
        column,
        // El correo ya va bajo el nombre y con el celular la tabla no cabe: las dos se piden desde el panel «Columnas».
        { id: "email", label: t("team.column.email"), hiddenByDefault: true, available: contact },
        { id: "phone", label: t("team.column.phone"), hiddenByDefault: true, available: contact },
        { id: "account", label: t("team.column.account"), available: money && rentOnly },
      ];
    return [column];
  });
}

export interface TeamListCellsOptions {
  base: TableColumnCells<TeamListRow>;
  /** Las filas que cuenta el filtro de nivel: las del rol elegido, antes de filtrar por nivel. */
  rows: readonly TeamListRow[];
  levels: readonly Level[];
  level: string | null;
  onLevel: (level: string | null) => void;
  sort: TeamSort | null;
  onSort: (sort: TeamSort) => void;
}

/** Las celdas del equipo con encabezados que ordenan y el nivel, que además filtra. */
export function teamListCells(t: Translate, { base, rows, levels, level, onLevel, sort, onSort }: TeamListCellsOptions): TableColumnCells<TeamListRow> {
  const counts = countByLevel(rows);
  const levelName = (id: string): string => (id === NO_LEVEL ? t("teamMember.noLevel") : (levels.find((item) => item.id === id)?.name ?? id));
  const sortProps = (key: TeamSortKey) => ({ sortActive: sort?.key === key, sortDirection: sort?.key === key ? sort.dir : undefined, onSort: () => onSort(nextTeamSort(sort, key)), labelStyle: "inherit" as const });
  const own: TableColumnCells<TeamListRow> = {
    ...base,
    email: { head: null, cell: (row) => row.email || EMPTY, cellClassName: "text-text-secondary" },
    phone: { head: null, cell: (row) => row.phone || EMPTY, cellClassName: "whitespace-nowrap text-text-secondary tabular-nums" },
    account: { head: t("team.column.account"), cell: (row) => (row.account === null ? EMPTY : row.account || t("team.noAccount")), cellClassName: "whitespace-nowrap text-text-secondary tabular-nums" },
  };
  const sortable = Object.fromEntries(SORTABLE.map(({ key, label, align }) => [key, { ...own[key], head: <SortOnlyHeader label={t(label)} align={align} {...sortProps(key)} /> }]));
  return {
    ...own,
    ...sortable,
    level: {
      head: (
        <FilterSortHeader
          single
          label={t("team.column.level")}
          options={[...levels.map((item) => item.id), NO_LEVEL].filter((id) => id === level || (counts.get(id) ?? 0) > 0)}
          selected={new Set(level ? [level] : [])}
          optionLabel={(id) => `${levelName(id)} (${counts.get(id) ?? 0})`}
          onToggleFilter={(id) => onLevel(id === level ? null : id)}
          onClearFilter={() => onLevel(null)}
          {...sortProps("level")}
        />
      ),
      cell: (row) => (row.level === null ? <span className="text-text-muted">{EMPTY}</span> : <span className={row.level === NO_LEVEL ? "text-text-muted" : "text-text-secondary"}>{levelName(row.level)}</span>),
    },
  };
}
