import { describe, expect, it } from "vitest";
import { isRichHtml, normalizeLink, toRichHtml } from "./richText";
import { sanitizeHtml } from "./sanitizeHtml";

describe("toRichHtml", () => {
  it("convierte el texto plano en un párrafo por línea y protege sus símbolos", () => {
    expect(toRichHtml("Avisa <<time_for_cancel>> antes.\n2 < 3 & ya")).toBe("<p>Avisa &lt;&lt;time_for_cancel&gt;&gt; antes.</p><p>2 &lt; 3 &amp; ya</p>");
  });

  it("deja el HTML como está y lo vacío, vacío", () => {
    expect(toRichHtml("<p>Hola</p>")).toBe("<p>Hola</p>");
    expect(toRichHtml("  \n ")).toBe("");
  });

  it("un código entre dobles ángulos no es una etiqueta, aunque se llame como una", () => {
    expect(isRichHtml("<<b>>")).toBe(false);
    expect(isRichHtml("a <b>b</b>")).toBe(true);
  });
});

describe("normalizeLink", () => {
  it.each([
    ["barberia.com", "https://barberia.com"],
    ["https://barberia.com/a?b=1", "https://barberia.com/a?b=1"],
    ["hola@barberia.com", "mailto:hola@barberia.com"],
    ["tel:3001234567", "tel:3001234567"],
    ["javascript:alert(1)", null],
    ["data:text/html,x", null],
    ["hola", null],
    ["dos palabras.com", null],
    ["", null],
  ])("%s", (input, expected) => expect(normalizeLink(input)).toBe(expected));
});

describe("sanitizeHtml", () => {
  it("limpia también lo que venía dentro de una etiqueta no permitida", () => {
    const html = sanitizeHtml('<font><img src=x onerror="alert(1)"><b onclick="alert(1)">Hola</b><a href="javascript:alert(1)">x</a></font>');
    expect(html).not.toMatch(/onerror|onclick|javascript|<img|<font/);
    expect(html).toContain("<b>Hola</b>");
  });

  it("conserva el formato del editor", () => {
    const html = "<h2>Título</h2><ul><li><p><strong>Uno</strong></p></li></ul>";
    expect(sanitizeHtml(html)).toBe(html);
  });
});
