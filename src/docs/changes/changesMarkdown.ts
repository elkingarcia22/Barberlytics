import type { ChangeDay, SystemChange } from "./changes";

const names = (change: SystemChange) => change.pieces.map((piece) => piece.name).join(", ");

function line(change: SystemChange): string {
  if (change.kind === "new" || change.kind === "docs") return `- ${change.title} (${change.pieces.length}): ${names(change)}`;
  const action = change.action ? ` Qué hacer: ${change.action}` : "";
  const pieces = change.pieces.length > 0 ? ` [${names(change)}]` : "";
  return `- ${change.kind === "breaking" ? "**Rompe** · " : ""}${change.title} — ${change.body}${action}${pieces}`;
}

/** Los cambios en Markdown: lo que se publica en `/vaho/cambios.md` y lo que se copia desde la página. */
export function changesMarkdown(days: readonly ChangeDay[]): string {
  return ["# Cambios de Vaho", "", ...days.flatMap((day) => [`## ${day.iso}`, "", ...day.changes.map(line), ""])].join("\n");
}
