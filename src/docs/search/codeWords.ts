import type { DocsRoute } from "../router";

/**
 * Lo que se copia del código y no es una pieza: una clase (`shadow-card`, `hover:bg-primary/90`), un
 * token (`--primary`) o un color a mano. Dice a qué página va y qué token lo pinta.
 */
export interface CodeWord {
  /** Tal como se escribió, sin `hover:` ni `/90`. */
  name: string;
  /** Los tokens que puede ser, del más probable al menos. */
  tokens: readonly string[];
  route: DocsRoute;
  /** Sin token también se sabe de qué va: `p-4`, `text-sm`. */
  isKnown: boolean;
}

const page = (id: string, section: string): DocsRoute => ({ kind: "foundation", id, section });
const STATE = /^(success|warning|destructive|info|caution)/;
const SURFACE = /^(surface|background|card|popover|muted|accent)/;
/** Los que pone cada tema: no tienen un valor fijo que enseñar. */
const THEMED = /^(primary|secondary|destructive|success|warning|info|caution|muted|accent|popover|card|background|foreground|border|input|ring|sidebar)(-|$)/;
export const isThemed = (name: string): boolean => THEMED.test(name);
const NUMBER = /^\d+(\.\d+)?$/;
const TEXT_SIZE = /^(xs|sm|base|lg|xl|\dxl)$/;

const colorSection = (name: string, prefix: string): string => (STATE.test(name) ? "estado" : SURFACE.test(name) && prefix === "bg" ? "superficies" : prefix === "text" && name.startsWith("text-") ? "texto" : name.startsWith("ai") ? "ia" : "marca");

/** Cada familia de clases, con su token y su sección. La primera que coincide manda. */
const FAMILIES: readonly { match: RegExp; read: (rest: string, prefix: string) => Omit<CodeWord, "name"> }[] = [
  { match: /^(shadow)-(.+)$/, read: (rest) => ({ tokens: [`--shadow-${rest}`], route: page("radius", "elevaciones"), isKnown: false }) },
  { match: /^(rounded(?:-(?:[tblrse]|[tb][lr]))?)-(.+)$/, read: (rest) => ({ tokens: [`--radius-${rest}`], route: page("radius", "escala"), isKnown: false }) },
  { match: /^(ease)-(.+)$/, read: (rest) => ({ tokens: [`--ease-${rest.replace("in-standard", "in")}`], route: page("motion", "curvas"), isKnown: rest === "out" || rest === "in-out" }) },
  { match: /^(duration)-(.+)$/, read: (rest) => ({ tokens: [`--duration-${rest}`], route: page("motion", "duraciones"), isKnown: NUMBER.test(rest) }) },
  { match: /^(animate)-(.+)$/, read: () => ({ tokens: [], route: page("motion", "animaciones"), isKnown: true }) },
  { match: /^(z)-(.+)$/, read: (rest) => ({ tokens: [`--z-${rest}`], route: page("motion", "capas"), isKnown: NUMBER.test(rest) }) },
  { match: /^(max-w)-(.+)$/, read: (rest) => ({ tokens: [`--container-${rest}`], route: page("spacing", "contenedores"), isKnown: false }) },
  { match: /^((?:gap|space)(?:-[xy])?|[pm][xytblr]?)-(.+)$/, read: (rest) => ({ tokens: [`--space-${rest}`], route: page("spacing", NUMBER.test(rest) ? "pasos" : "alias"), isKnown: NUMBER.test(rest) }) },
  { match: /^(font)-(.+)$/, read: (rest) => ({ tokens: [`--font-${rest}`], route: page("typography", "pesos"), isKnown: /^(normal|medium|semibold|bold)$/.test(rest) }) },
  { match: /^(bg|text|border|ring|fill|stroke|from|to)-(.+)$/, read: (rest, prefix) => (prefix === "text" && TEXT_SIZE.test(rest) ? { tokens: [], route: page("typography", "tamanos"), isKnown: true } : { tokens: [`--color-${rest}`, `--${rest}`], route: page("colors", colorSection(rest, prefix)), isKnown: isThemed(rest) }) },
];

/** Los colores de fábrica de Tailwind y los escritos a mano: no son de Vaho. */
const PALETTE = /^(?:bg|text|border|ring|fill|stroke|from|to)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-\d{2,3})?$/;
const HAND_COLOR = /^(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|(?:rgb|hsl)a?\(.+\))$/i;

/** Una sola cosa, sin lo que la rodea en el código: `className="…"`, `var(…)`, `hover:`, `/90`. */
function bare(query: string): string | undefined {
  const text = query.trim().replace(/^className=["'{]*|["'}]+$/g, "").replace(/^var\((.+)\)$/, "$1");
  if (/^(rgb|hsl)a?\(/i.test(text)) return text;
  if (!text || /\s/.test(text)) return undefined;
  return text.replace(/^\.|^!/, "").replace(/^(?:[\w-]+:)+/, "").replace(/\/\d+$/, "");
}

export type CodeQuery = { kind: "color"; name: string } | { kind: "token"; name: string; themed?: DocsRoute } | { kind: "class"; word: CodeWord };

export function codeQueryOf(query: string): CodeQuery | undefined {
  const name = bare(query);
  if (!name) return undefined;
  if (HAND_COLOR.test(name) || PALETTE.test(name)) return { kind: "color", name };
  if (/^--[\w-]+$/.test(name)) return { kind: "token", name, themed: isThemed(name.slice(2)) ? page("colors", colorSection(name.slice(2), "bg")) : undefined };
  for (const { match, read } of FAMILIES) {
    const found = match.exec(name);
    if (found) return { kind: "class", word: { name, ...read(found[2], found[1]) } };
  }
  return undefined;
}
