// @vitest-environment node
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { classLiterals, createDeadClassTest } from "../../scripts/lib/dead-classes.mjs";

let isDead: (name: string) => boolean;
beforeAll(async () => {
  isDead = await createDeadClassTest(process.cwd());
});

describe("clases sin efecto", () => {
  it.each(["rounded-xl!", "in-data-[slot=x]:p-0", "shadow-xs", "duration-[600ms]", "no-existe", "inventada:p-card"])("detecta %s", (name) => {
    expect(isDead(name)).toBe(true);
  });

  it.each(["bg-surface/60", "aria-invalid:border-destructive", "data-disabled:opacity-50", "p-card", "hover:p-card", "group/fila", "!size-3"])("acepta %s", (name) => {
    expect(isDead(name)).toBe(false);
  });

  it("lee className, cn y cva sin confundir condiciones ni nombres de variante", () => {
    const code = `
      const x = cva("base", { variants: { tone: { warning: "tono" } }, defaultVariants: { tone: "warning" } });
      const y = <div className={cn("a", estado === "condicion" && "b", { c: true, "d": abierto })} panelClassName="e" />;
    `;
    expect(classLiterals(ts, "x.tsx", code).map((found: { text: string }) => found.text)).toEqual(["base", "tono", "a", "b", "d", "e"]);
  });
});
