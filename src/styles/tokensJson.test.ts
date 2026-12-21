import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// @ts-expect-error — script de Node en JS, sin tipos
import { TOKENS_JSON_PATH, tokensJsonText } from "../../scripts/tokens-json.mjs";

describe("tokens.json", () => {
  it("está al día con tokens.css y globals.css (si falla: npm run tokens:json)", () => {
    expect(readFileSync(TOKENS_JSON_PATH, "utf8")).toBe(tokensJsonText());
  });
});
