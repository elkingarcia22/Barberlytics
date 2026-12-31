import * as React from "react";
import { openGlobalSearch } from "@/components/search/searchOpener";
import { isLetterShortcut } from "@/lib/letterShortcut";

/** B de buscar, S de search y la barra de siempre. */
const SEARCH_KEYS: readonly string[] = ["b", "s", "/"];

/** Además de ⌘K, una sola tecla abre el buscador cuando nadie está escribiendo. */
export function useSearchShortcut(): void {
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || !SEARCH_KEYS.includes(event.key.toLowerCase()) || !isLetterShortcut(event)) return;
      event.preventDefault();
      openGlobalSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
