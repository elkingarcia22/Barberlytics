import { describe, expect, it } from "vitest";
import { compareEntryProps } from "../../../scripts/lib/entry-props.mjs";
import { ALL_ENTRIES } from "./index";

const TYPE_CHECK_TIMEOUT = 120_000;

describe("props de las fichas frente a los tipos", () => {
  it("toda prop contada existe y toda prop propia está contada", { timeout: TYPE_CHECK_TIMEOUT }, () => {
    const entries = ALL_ENTRIES.map(({ id, importPath, props = [] }) => ({ id, importPath, props }));

    const { checked, unknown, missing } = compareEntryProps(entries);

    expect(checked).toBeGreaterThan(200);
    expect({ unknown, missing }).toEqual({ unknown: [], missing: [] });
  });

  it("avisa de una prop inventada y de una que falta", { timeout: TYPE_CHECK_TIMEOUT }, () => {
    const entry = { id: "field", importPath: 'import { Field } from "@/components/forms"', props: [{ name: "inventada", type: "string" }] };

    const { unknown, missing } = compareEntryProps([entry]);

    expect(unknown).toEqual(["field.inventada"]);
    expect(missing).toContain("field.label");
  });
});
