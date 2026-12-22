import { parseInline, parseMarkdown } from "./markdown";

describe("markdown", () => {
  test("separa negrita, cursiva, código y enlaces", () => {
    expect(parseInline("**4** no *vinieron* a `corte`: [ver](/agenda).")).toEqual([
      { text: "4", bold: true },
      { text: " no " },
      { text: "vinieron", italic: true },
      { text: " a " },
      { text: "corte", code: true },
      { text: ": " },
      { text: "ver", href: "/agenda" },
      { text: "." },
    ]);
  });

  test("un asterisco suelto se queda como texto", () => {
    expect(parseInline("2 * 3 * 4")).toEqual([{ text: "2 * 3 * 4" }]);
    expect(parseInline("**a medio escri")).toEqual([{ text: "**a medio escri" }]);
  });

  test("reconoce párrafos, listas, citas y títulos como negrita", () => {
    const kinds = parseMarkdown("# Hoy\n\nUna línea\ny otra\n- uno\n2. dos\n> cita").map((block) => (block.kind === "item" ? block.marker : block.kind));
    expect(kinds).toEqual(["paragraph", "paragraph", "•", "2.", "quote"]);
    expect(parseMarkdown("# Hoy")[0].content).toEqual([{ text: "Hoy", bold: true }]);
  });
});
