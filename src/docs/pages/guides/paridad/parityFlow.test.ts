import { describe, expect, test } from "vitest";
import { allMobileInfo, type Clase } from "../../../mobile/mobilePlatform";
import { destinationOf, parityFlow } from "./parityFlow";

const ORDER: readonly Clase[] = ["igual", "transforma", "nativa", "movil", "web"];
const SIZE = { height: 360, gap: 10, minBand: 28 };

describe("figura de paridad", () => {
  const all = allMobileInfo();
  const flow = parityFlow(all, ORDER, SIZE);

  test("cuenta cada pieza una vez a cada lado", () => {
    const total = (nodes: readonly { count: number }[]) => nodes.reduce((sum, node) => sum + node.count, 0);
    expect(total(flow.classes)).toBe(all.length);
    expect(total(flow.destinations)).toBe(all.length);
    expect(total(flow.ribbons)).toBe(all.length);
  });

  test("ninguna franja es más baja que el mínimo ni se sale", () => {
    for (const node of flow.classes) expect(node.height).toBeGreaterThanOrEqual(SIZE.minBand);
    const last = flow.classes[flow.classes.length - 1];
    expect(last.top + last.height).toBeCloseTo(SIZE.height);
  });

  test("las piezas solo web terminan en la web", () => {
    expect(all.filter((info) => info.clase === "web").every((info) => destinationOf(info) === "web")).toBe(true);
  });
});
