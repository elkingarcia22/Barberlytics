/**
 * El Markdown ligero de una respuesta: negritas, cursivas, código, enlaces, listas y citas. Un mensaje
 * no lleva títulos ni tablas; un título que venga se lee como negrita.
 */
export interface Inline {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  href?: string;
}

export type Block =
  | { kind: "paragraph"; content: readonly Inline[] }
  | { kind: "quote"; content: readonly Inline[] }
  | { kind: "item"; marker: string; content: readonly Inline[] };

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s][^*]*)\*/g;
const ITEM = /^\s*(?:([-*•])|(\d+)[.)])\s+(.*)$/;

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let from = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > from) parts.push({ text: text.slice(from, match.index) });
    const [whole, bold, code, label, href, italic] = match;
    if (bold) parts.push({ text: bold, bold: true });
    else if (code) parts.push({ text: code, code: true });
    else if (label) parts.push({ text: label, href });
    else parts.push({ text: italic, italic: true });
    from = match.index + whole.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from) });
  return parts;
}

export function parseMarkdown(text: string): Block[] {
  const blocks: Block[] = [];
  let open: { kind: "paragraph" | "quote"; lines: string[] } | null = null;
  const flush = () => {
    if (open) blocks.push({ kind: open.kind, content: parseInline(open.lines.join("\n")) });
    open = null;
  };
  const add = (kind: "paragraph" | "quote", line: string) => {
    if (open?.kind !== kind) flush();
    open = { kind, lines: [...(open?.lines ?? []), line] };
  };
  for (const line of text.split("\n")) {
    const item = ITEM.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (!line.trim()) flush();
    else if (item) {
      flush();
      blocks.push({ kind: "item", marker: item[2] ? `${item[2]}.` : "•", content: parseInline(item[3]) });
    } else if (heading) {
      flush();
      blocks.push({ kind: "paragraph", content: [{ text: heading[1].replace(/\*\*/g, ""), bold: true }] });
    } else if (line.startsWith(">")) add("quote", line.replace(/^>\s?/, ""));
    else add("paragraph", line);
  }
  flush();
  return blocks;
}
