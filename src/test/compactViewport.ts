import { afterEach, beforeEach, vi } from "vitest";

const original = window.matchMedia;

/** jsdom no lo trae y las listas del teléfono lo usan para cargar más al llegar al final. */
export class StillIntersectionObserver {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
  takeRecords = () => [];
}

/** Dentro de un `describe`: sus pruebas corren como en un teléfono (por debajo de 1024 px). */
export function useCompactViewportInTests(): void {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", StillIntersectionObserver);
    window.matchMedia = ((query: string) => ({ matches: /max-width/.test(query), media: query, onchange: null, addEventListener: () => undefined, removeEventListener: () => undefined, addListener: () => undefined, removeListener: () => undefined, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = original;
    vi.unstubAllGlobals();
  });
}
