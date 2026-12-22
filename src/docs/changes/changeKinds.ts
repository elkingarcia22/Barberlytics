import type { ChangeKind } from "./changes";

/** Cómo se llama y de qué color es cada tipo de cambio. */
export const KIND_TEXT: Readonly<Record<ChangeKind, { one: string; many: string }>> = {
  breaking: { one: "Obliga a tocar código", many: "Rompen" },
  new: { one: "Piezas nuevas", many: "Nuevas" },
  change: { one: "Mejora", many: "Mejoras" },
  docs: { one: "Documentación", many: "Fichas" },
};

export const KIND_TONE: Readonly<Record<ChangeKind, string>> = {
  breaking: "bg-destructive",
  new: "bg-success",
  change: "bg-primary",
  docs: "bg-border-strong",
};
