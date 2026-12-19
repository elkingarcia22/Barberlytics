import type { ChangeDay } from "../../src/docs/changes/changes";

export interface CatalogPiece {
  id: string;
  name: string;
  description: string;
  import: string;
  status: string;
  tags: string[];
  props: { name: string; type: string; default: string | null; description: string }[];
  choose: { when: string[]; instead: { need: string; use: string }[]; pitfalls: string[] } | null;
  examples: { id: string; title: string; description: string | null; code: string }[];
}

export interface Catalog {
  components: CatalogPiece[];
  icons: string[];
  changes: ChangeDay[];
}

export interface Finding {
  line: number;
  level: "error" | "aviso";
  rule: string;
  message: string;
}

export function words(text: string): string[];
export function searchPieces(catalog: Catalog, query: string, limit?: number): CatalogPiece[];
export function findPiece(catalog: Catalog, idOrName: string): CatalogPiece | null;
export function reviewCode(catalog: Catalog, code: string): Finding[];
export function changesSince(catalog: Catalog, options?: { since?: string; pieceId?: string }): ChangeDay[];
