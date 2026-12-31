import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "./ConfirmDialog";
import { DrawerShell } from "./DrawerShell";
import { nextTrail } from "./innerPageMotion";

const animate = vi.fn();
const nextFrame = () => act(() => new Promise<void>((done) => window.requestAnimationFrame(() => done())));
const startOf = (call: number) => (animate.mock.calls[call][0] as Keyframe[])[0].transform;

beforeEach(() => {
  animate.mockReset();
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches: query.includes("max-width"), media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLElement.prototype, "animate");
});

const Drawer = ({ page }: { page: string | null }) => (
  <DrawerShell open onOpenChange={() => {}} compactAs="page" title={page ?? "Cita"} compactBack={page ? () => {} : undefined}>
    x
  </DrawerShell>
);

describe("inner pages below 1024 px", () => {
  it("enter from the right and go back from the left", async () => {
    const { rerender } = render(<Drawer page={null} />);
    await nextFrame();
    rerender(<Drawer page="Actividad" />);
    expect(startOf(0)).toContain("(100%");
    rerender(<Drawer page={null} />);
    expect(startOf(1)).toContain("(-100%");
  });

  it("do not slide while the window itself is opening", async () => {
    render(<Drawer page="Actividad" />);
    await nextFrame();
    expect(animate).not.toHaveBeenCalled();
  });

  it("know when a page was already on the way", () => {
    expect(nextTrail(["a"], "b")).toEqual(["a", "b"]);
    expect(nextTrail(["a", "b"], "a")).toEqual(["a"]);
    expect(nextTrail(["a", "b"], null)).toEqual([]);
  });
});

describe("a question asked from a sheet", () => {
  const question = <ConfirmDialog title="¿Quitar el servicio?" trigger={<button type="button">Quitar</button>} />;

  it("comes out of the sheet itself, not as another window on top", async () => {
    render(<DrawerShell open onOpenChange={() => {}} title="Crear cita">{question}</DrawerShell>);
    fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
    const alert = await screen.findByRole("alertdialog");
    expect(alert.closest('[data-slot="sheet-content"]')).not.toBeNull();
    expect(alert).toHaveAttribute("data-within-sheet");
  });

  it("stays an alert when there is no sheet to answer from", async () => {
    render(question);
    fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
    expect(await screen.findByRole("alertdialog")).not.toHaveAttribute("data-within-sheet");
  });
});
