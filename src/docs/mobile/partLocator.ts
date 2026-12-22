export interface PartBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Dónde está una parte dentro de la pieza de la app, en las coordenadas de su marco. `at` es:
 * - un texto que se lee en ella, tal cual (también vale el nombre que oye el lector o el texto de ejemplo de un campo);
 * - `css:` y un selector, para lo que no tiene texto;
 * - cualquiera de los dos con ` ^N` al final, para subir N cajas (de un título a su fila entera).
 * Con varios, la caja que los contiene a todos.
 *
 * No usa nada de fuera: las pruebas de la app la mandan entera al navegador (`e2e/anatomy.spec.ts`).
 */
export function locatePartIn(root: Document, at: string | readonly string[]): PartBox | null {
  const clean = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim();
  // Solo en los campos: el `value` de un `<li>` es un número.
  const valueOf = (element: Element) => (element.matches("input, textarea") ? (element as HTMLInputElement).value : undefined);
  const visible = (element: Element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  };
  const byText = (wanted: string): Element | undefined => {
    const all = Array.from(root.body.querySelectorAll("*")).filter(visible);
    const read = all.filter((element) => clean(element.textContent) === wanted);
    // La más de adentro: el texto mismo, no las cajas que solo lo contienen a él.
    const text = read.find((element) => !read.some((other) => other !== element && element.contains(other)));
    return text ?? all.find((element) => ["aria-label", "placeholder"].some((name) => clean(element.getAttribute(name)) === wanted) || clean(valueOf(element)) === wanted);
  };
  const boxes: DOMRect[] = [];
  for (const query of typeof at === "string" ? [at] : at) {
    const climb = / \^(\d+)$/.exec(query);
    const target = climb ? query.slice(0, climb.index) : query;
    let element = target.startsWith("css:") ? Array.from(root.body.querySelectorAll(target.slice(4))).find(visible) : byText(clean(target));
    for (let up = Number(climb?.[1] ?? 0); element && up > 0; up--) element = element.parentElement ?? undefined;
    if (!element) return null;
    boxes.push(element.getBoundingClientRect());
  }
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((box) => box.left));
  const y = Math.min(...boxes.map((box) => box.top));
  return { x, y, width: Math.max(...boxes.map((box) => box.right)) - x, height: Math.max(...boxes.map((box) => box.bottom)) - y };
}
