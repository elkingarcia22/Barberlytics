import { baseDiffTexts, type DiffText } from "./diffRows";
import { ASPECTS, PIECE_DIFFS } from "./diffs";
import { mobileInfo } from "./mobilePlatform";

export interface DiffGroup {
  id: "uso" | "exclusivo" | "construccion";
  title: string;
  rows: readonly DiffText[];
}

const EXCLUSIVE_LABELS: ReadonlySet<string> = new Set(ASPECTS.filter(({ id }) => id === "soloApp" || id === "soloWeb").map(({ label }) => label));

/**
 * Las filas de «Diferencias» repartidas en los tres grupos del acordeón: cómo se usa, lo que solo tiene una
 * de las dos y en qué va su construcción. Entre los tres están todas las filas, una sola vez.
 */
export function diffGroups(id: string, webImport: string): readonly DiffGroup[] {
  const info = mobileInfo(id);
  if (!info) return [];
  const own = PIECE_DIFFS[id] ?? [];
  const groups: readonly DiffGroup[] = [
    { id: "uso", title: "Medidas y uso", rows: own.filter((row) => !EXCLUSIVE_LABELS.has(row.label)) },
    { id: "exclusivo", title: "Solo en una", rows: own.filter((row) => EXCLUSIVE_LABELS.has(row.label)) },
    // Con filas propias, «En qué cambia» ya está contado en ellas.
    { id: "construccion", title: "Estado e import", rows: baseDiffTexts(info, webImport, own.length === 0) },
  ];
  return groups.filter((group) => group.rows.length > 0);
}
