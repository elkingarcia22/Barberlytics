import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { HairTrail } from "./HairTrail";

function stubMatchMedia(matches: boolean) {
  window.matchMedia = (query: string) =>
    ({ matches, media: query, onchange: null, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false }) as MediaQueryList;
}

function stubCanvas() {
  const context = {
    setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(), translate: vi.fn(), rotate: vi.fn(),
    beginPath: vi.fn(), moveTo: vi.fn(), quadraticCurveTo: vi.fn(), stroke: vi.fn(), strokeStyle: "", lineWidth: 0, lineCap: "butt",
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 800, height: 600, top: 0, left: 0, right: 800, bottom: 600, x: 0, y: 0, toJSON: () => ({}) });
  return context;
}

describe("HairTrail", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    stubMatchMedia(false);
  });

  test("no dibuja nada con el cursor quieto", () => {
    // Arrange
    stubMatchMedia(false);
    const context = stubCanvas();

    // Act
    render(<section className="relative"><div className="relative"><HairTrail /></div></section>);

    // Assert
    expect(context.stroke).not.toHaveBeenCalled();
  });

  test("suelta cabellos al mover el cursor", async () => {
    // Arrange
    stubMatchMedia(false);
    const context = stubCanvas();
    const { container } = render(<section className="relative"><div className="relative"><HairTrail /></div></section>);
    const section = container.querySelector("section") as HTMLElement;

    // Act
    for (let x = 0; x <= 200; x += 20) fireEvent.pointerMove(section, { clientX: x, clientY: 100 });

    // Assert
    await waitFor(() => expect(context.stroke).toHaveBeenCalled());
  });

  test("con «reducir movimiento» no se monta", () => {
    // Arrange
    stubMatchMedia(true);

    // Act
    const { container } = render(<HairTrail />);

    // Assert
    expect(container.querySelector("canvas")).toBeNull();
  });
});
