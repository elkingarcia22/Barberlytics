export interface EntryWithProps {
  id: string;
  importPath: string;
  props: { name: string; type: string }[];
}

export function compareEntryProps(entries: EntryWithProps[], root?: string): { checked: number; unknown: string[]; missing: string[] };
