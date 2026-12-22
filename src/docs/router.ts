import * as React from "react";

/**
 * Enrutado por hash, sin dependencias: `#/`, `#/foundations/<id>`,
 * `#/guides/<id>` y `#/components/<id>`; las tres admiten una sección al final
 * (`#/foundations/motion/curvas`) y la página abre ahí. El hash es estado compartible (copiar la URL lleva a la
 * misma página) y no necesita configuración del servidor.
 */
export type DocsRoute =
  | { kind: "home" }
  | { kind: "foundation"; id: string; section?: string }
  | { kind: "guide"; id: string; section?: string }
  | { kind: "component"; id: string; section?: string }
  | { kind: "group"; id: string };

/**
 * Los enlaces viejos de la propuesta «Diseño nuevo» (`#/dos/…`): ya no es una sección aparte,
 * cada página vive en su sitio. Se resuelven ahí para que un enlace guardado no dé «no encontrado».
 */
const LEGACY_DOS: Record<string, DocsRoute> = {
  color: { kind: "foundation", id: "colors" },
  boton: { kind: "component", id: "button" },
  marca: { kind: "foundation", id: "brand" },
};

type SectionRoute = Extract<DocsRoute, { section?: string }>;

/** Sin sección, la ruta va sin la clave: así dos rutas a la misma página son iguales. */
const withSection = (route: SectionRoute, section: string | undefined): DocsRoute => (section ? { ...route, section: decodeURIComponent(section) } : route);

/** La página, sin la sección: con ella se sabe si se cambió de página o solo de sitio dentro. */
export function pageHash(route: DocsRoute): string {
  return routeToHash("section" in route ? { ...route, section: undefined } : route);
}

export function parseHash(hash: string): DocsRoute {
  const path = hash.replace(/^#/, "").replace(/^\/+/, "");
  const [section, id, target] = path.split("/").filter(Boolean);
  if (section === "foundations" && id) return withSection({ kind: "foundation", id }, target);
  if (section === "guides" && id) return withSection({ kind: "guide", id }, target);
  if (section === "components" && id) return withSection({ kind: "component", id }, target);
  if (section === "group" && id) return { kind: "group", id };
  if (section === "dos") return (id && LEGACY_DOS[id]) || { kind: "home" };
  return { kind: "home" };
}

const sectionPath = (section: string | undefined): string => (section ? `/${encodeURIComponent(section)}` : "");

export function routeToHash(route: DocsRoute): string {
  switch (route.kind) {
    case "home":
      return "#/";
    case "foundation":
      return `#/foundations/${route.id}${sectionPath(route.section)}`;
    case "guide":
      return `#/guides/${route.id}${sectionPath(route.section)}`;
    case "component":
      return `#/components/${route.id}${sectionPath(route.section)}`;
    case "group":
      return `#/group/${route.id}`;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useHashRoute(): { route: DocsRoute; hash: string; navigate: (route: DocsRoute) => void } {
  const hash = React.useSyncExternalStore(subscribe, () => window.location.hash, () => "#/");
  const route = React.useMemo(() => parseHash(hash), [hash]);
  const navigate = React.useCallback((next: DocsRoute) => {
    window.location.hash = routeToHash(next);
  }, []);
  return { route, hash, navigate };
}
