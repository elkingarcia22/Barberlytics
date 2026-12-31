import { describe, expect, it } from "vitest";
import { longDescriptions } from "../../scripts/lib/description-lines.mjs";

describe("longDescriptions", () => {
  it("flags a description that can wrap", () => {
    expect(longDescriptions('<div>\n  <p className="text-sm">{description}</p>\n</div>')).toEqual([{ line: 2 }]);
    expect(longDescriptions("<CardDescription>{item.description}</CardDescription>")).toHaveLength(1);
    expect(longDescriptions('<Text tone="muted">{t("book.ret.cohorts.description")}</Text>')).toHaveLength(1);
  });

  it("accepts one line, an ellipsis or a text only for screen readers", () => {
    expect(longDescriptions('<p className="text-sm lg:line-clamp-1">{description}</p>')).toEqual([]);
    expect(longDescriptions('<p className="truncate">{description}</p>')).toEqual([]);
    expect(longDescriptions('<SheetDescription className="sr-only">{description}</SheetDescription>')).toEqual([]);
  });
});
