import { describe, expect, test } from "vitest";
// @ts-expect-error módulo de scripts, sin tipos
import { embedCss } from "../../scripts/lib/embeddedCss.mjs";

const out = (css: string): string => (embedCss(css) as { css: string }).css;

describe("embedCss", () => {
  test("a class gets the prefix and the mark", () => {
    expect(out(".p-4{padding:1rem}")).toContain(".vh-p-4.vaho.vaho{padding:1rem}");
  });

  test("the mark goes on the element that carries the class, not on what it reaches", () => {
    expect(out(".stack>*{margin:0}")).toContain(".vh-stack.vaho.vaho>*{margin:0}");
    expect(out(".x::before{top:0}")).toContain(".vh-x.vaho.vaho::before{top:0}");
  });

  test("a bare tag only applies to what Vaho draws", () => {
    expect(out("button,*,::before{margin:0}")).toContain("button.vaho.vaho,.vaho.vaho,.vaho.vaho::before{margin:0}");
  });

  test("on the document only variables stay; inherited text moves to the first Vaho element", () => {
    const css = out(":root{--a:1}body{margin:0;color:red}");
    expect(css).toContain(":root{--a:1}");
    expect(css).not.toMatch(/body\s*\{/);
    expect(css).toMatch(/:where\(:not\(\.vaho\)\) > \.vaho\.vaho[^{]*\{[^}]*color:\s*red/);
    expect(css).not.toContain("margin:0");
  });

  test("the host's dark class keeps its name", () => {
    expect(out(".dark .card{color:#fff}")).toContain(".dark .vh-card.vaho.vaho{color:#fff}");
    expect(out(".dark{--a:2;color:#fff}")).toMatch(/\.dark\s*\{\s*--a:\s*2;?\s*\}/);
  });

  test("animations get their own name", () => {
    const css = out("@keyframes spin{to{rotate:1turn}}.s{animation:spin 1s linear}");
    expect(css).toContain("@keyframes vh-spin");
    expect(css).toContain("animation:vh-spin 1s linear");
  });

  test("Radix's own wrapper, which has no mark, is left alone", () => {
    expect(out("[data-radix-popper-content-wrapper]{z-index:9}")).toContain("[data-radix-popper-content-wrapper]{z-index:9}");
  });
});
