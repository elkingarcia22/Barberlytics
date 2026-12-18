import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { BarberScene, type BarberSceneKind } from "./BarberScene";

const KINDS: BarberSceneKind[] = ["pole-wipe", "scissor-cut", "razor-swipe", "clipper-pass", "seal-stamp", "comb-sort"];

describe("BarberScene", () => {
  test.each(KINDS)("pinta %s como decorado", (kind) => {
    const { container } = render(<BarberScene kind={kind} animated={false} />);
    const scene = container.querySelector('[data-slot="barber-scene"]');
    expect(scene).toHaveAttribute("aria-hidden", "true");
    expect(scene).toHaveAttribute("data-kind", kind);
    expect(scene?.firstElementChild?.childElementCount).toBeGreaterThan(0);
  });
});
