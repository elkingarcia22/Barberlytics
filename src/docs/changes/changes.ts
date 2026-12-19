import type { DocChange, DocEntry } from "../registry/types";

/**
 * Los cambios del sistema, juntos y por día. Salen del `history` de cada ficha: no hay otra lista que
 * mantener, salvo la de lo retirado, que ya no tiene ficha donde contarlo.
 */

/** `breaking`: hay que tocar código · `new`: piezas nuevas · `change`: cambió una pieza · `docs`: solo cambió su ficha. */
export type ChangeKind = "breaking" | "new" | "change" | "docs";

export interface ChangePiece {
  id: string;
  name: string;
}

export interface SystemChange {
  kind: ChangeKind;
  title: string;
  body: string;
  /** Qué hay que hacer en el código que ya lo usaba. */
  action?: string;
  pieces: readonly ChangePiece[];
}

export interface ChangeDay {
  /** `2026-12-18`. */
  iso: string;
  changes: readonly SystemChange[];
}

interface RetiredPiece {
  date: string;
  title: string;
  body: string;
  action: string;
  /** Ids de las fichas que la sustituyen. */
  use: readonly string[];
}

/** Lo que salió del sistema. Se apunta aquí al retirar una pieza: su ficha se va con ella. */
export const RETIRED: readonly RetiredPiece[] = [
  {
    date: "17 dic 2026",
    title: "`lucide-react` sale del proyecto",
    body: "Todos los iconos se dibujan con Hugeicons.",
    action: "Pide el icono al registro con `<ThemaIcon name=\"…\" />`. Si no tiene el concepto, el mismo nombre de lucide está en `@/icons/glyphs`.",
    use: ["thema-icon"],
  },
  { date: "3 oct 2026", title: "Se retira `FeedbackPanel`", body: "Un solo diálogo para pedir opinión.", action: "Usa `FeedbackDialog`.", use: ["feedback-dialog"] },
  { date: "22 sep 2026", title: "Se retira `AppShell`", body: "La aplicación y la documentación comparten marco.", action: "Monta `AdminShell`.", use: ["admin-shell"] },
  {
    date: "20 sep 2026",
    title: "Se retiran `SidebarRail`, `PlaygroundSidebar` y `ThemaSubNav`",
    body: "Repetían lo que ya resuelven el marco y las pestañas.",
    action: "La navegación lateral la pone `AdminShell`; la secundaria, `ThemaTabs` o `TabsNav`.",
    use: ["admin-shell", "thema-tabs", "tabs-nav"],
  },
];

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const KIND_ORDER: readonly ChangeKind[] = ["breaking", "new", "change", "docs"];

/** «18 dic 2026» → «2026-12-18». `null` si no se entiende: una prueba vigila que no pase. */
export function parseChangeDate(date: string): string | null {
  const match = date.match(/^(\d{1,2}) ([a-z]{3}) (\d{4})$/);
  const month = match ? MONTHS.indexOf(match[2]) : -1;
  if (!match || month < 0) return null;
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}

function kindOf(change: DocChange): ChangeKind {
  if (change.breaking) return "breaking";
  if (/^Nacen? /.test(change.title)) return "new";
  return /^Ficha /.test(change.title) ? "docs" : "change";
}

/** Los cambios que son el mismo contado en varias fichas comparten clave y salen una vez, con todas sus piezas. */
function keyOf(kind: ChangeKind, change: DocChange): string {
  return kind === "new" || kind === "docs" ? kind : `${kind}|${change.title}|${change.body}`;
}

/** Todos los cambios por día, del más nuevo al más viejo; dentro del día, primero lo que rompe. */
export function changesByDay(entries: readonly DocEntry[], retired: readonly RetiredPiece[] = RETIRED): ChangeDay[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const days = new Map<string, Map<string, SystemChange>>();
  const add = (date: string, key: string, change: SystemChange) => {
    const iso = parseChangeDate(date);
    if (!iso) return;
    const day = days.get(iso) ?? new Map<string, SystemChange>();
    const known = day.get(key);
    const pieces = [...(known?.pieces ?? []), ...change.pieces.filter((piece) => !known?.pieces.some((item) => item.id === piece.id))];
    days.set(iso, new Map(day).set(key, { ...change, pieces }));
  };

  for (const item of retired) {
    const pieces = item.use.flatMap((id) => (byId.has(id) ? [{ id, name: byId.get(id)!.name }] : []));
    add(item.date, `breaking|${item.title}`, { kind: "breaking", title: item.title, body: item.body, action: item.action, pieces });
  }
  for (const entry of entries) {
    for (const change of entry.visual?.history ?? []) {
      const kind = kindOf(change);
      const grouped = kind === "new" ? { title: "Piezas nuevas", body: "" } : kind === "docs" ? { title: "Fichas completadas", body: "" } : { title: change.title, body: change.body };
      add(change.date, keyOf(kind, change), { kind, ...grouped, ...(change.breaking ? { action: change.breaking } : {}), pieces: [{ id: entry.id, name: entry.name }] });
    }
  }

  return [...days]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([iso, changes]) => ({
      iso,
      changes: [...changes.values()]
        .map((change) => ({ ...change, pieces: [...change.pieces].sort((a, b) => a.name.localeCompare(b.name)) }))
        .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind)),
    }));
}
