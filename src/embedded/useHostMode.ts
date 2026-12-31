import * as React from "react";
import type { ResolvedMode } from "@/themes";

function subscribeToRoot(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** Claro u oscuro según la clase `dark` del `<html>`, que pone y quita la app anfitriona. */
export function useHostMode(): ResolvedMode {
  return React.useSyncExternalStore<ResolvedMode>(
    subscribeToRoot,
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light"
  );
}
