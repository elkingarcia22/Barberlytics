import AsyncStorage from "@react-native-async-storage/async-storage";
import * as React from "react";

/**
 * Lo último que se abrió desde la búsqueda, en el teléfono (la web lo guarda en `localStorage`). Se
 * guarda el tipo y el id; al pintarlo se busca otra vez en lo que hay, así un cliente borrado no vuelve.
 */
export interface SearchRecent {
  kind: "object" | "navigate";
  id: string;
}

const MAX_RECENTS = 5;

const isRecent = (value: unknown): value is SearchRecent => {
  const record = value as Partial<SearchRecent> | null;
  return Boolean(record) && (record?.kind === "object" || record?.kind === "navigate") && typeof record?.id === "string";
};

function parse(raw: string | null): SearchRecent[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isRecent).slice(0, MAX_RECENTS) : [];
  } catch {
    return [];
  }
}

export interface SearchRecentsApi {
  recents: readonly SearchRecent[];
  push: (recent: SearchRecent) => void;
  remove: (recent: SearchRecent) => void;
  clear: () => void;
}

/** Con `key` en `null` no recuerda nada. Sin almacenamiento la búsqueda funciona igual. */
export function useSearchRecents(key: string | null): SearchRecentsApi {
  const [recents, setRecents] = React.useState<readonly SearchRecent[]>([]);
  React.useEffect(() => {
    if (!key) return;
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => alive && setRecents(parse(raw)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [key]);

  const save = (next: readonly SearchRecent[]) => {
    setRecents(next);
    if (key) AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => undefined);
  };
  const same = (a: SearchRecent, b: SearchRecent) => a.kind === b.kind && a.id === b.id;
  return {
    recents,
    push: (recent) => save([recent, ...recents.filter((r) => !same(r, recent))].slice(0, MAX_RECENTS)),
    remove: (recent) => save(recents.filter((r) => !same(r, recent))),
    clear: () => save([]),
  };
}
