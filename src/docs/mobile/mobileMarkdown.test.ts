import { describe, expect, it } from "vitest";
import { allMobileInfo } from "./mobilePlatform";
import { mobileMarkdown, nativeAiOrPending } from "./mobileMarkdown";

describe("Markdown de la app", () => {
  const all = allMobileInfo();

  it("toda ficha tiene su Markdown y su texto para IA en la app", () => {
    expect(all.filter((info) => !mobileMarkdown(info.id, info.id, "import x") || !nativeAiOrPending(info.id, info.id)).map((info) => info.id)).toEqual([]);
  });

  it("ninguna celda de la tabla queda con una raya suelta", () => {
    const holes = all.filter((info) => /\|[ \t]*[—–-]?[ \t]*\|/.test((mobileMarkdown(info.id, info.id, "import x") ?? "").replace(/\| --- \| --- \| --- \|/, ""))).map((info) => info.id);
    expect(holes).toEqual([]);
  });
});
