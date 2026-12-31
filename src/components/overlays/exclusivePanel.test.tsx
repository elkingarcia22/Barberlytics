import * as React from "react";
import { act, renderHook, screen, render, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShellSidePanelSlotProvider } from "@/components/app-shell/shellAgentPanelSlot";
import { DrawerShell } from "./DrawerShell";
import { SidePanelShell } from "./SidePanelShell";
import { PanelScope, useExclusivePanel } from "./exclusivePanel";

function wideWindow() {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("min-width"), media: query, addEventListener: () => {}, removeEventListener: () => {} }));
}

/** El marco con dos paneles de sitios distintos, como «Crear cita» y «Personalización», y un cajón encima. */
function Frame() {
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  const [open, setOpen] = React.useState({ cita: false, tema: false, cajon: false });
  const set = (key: keyof typeof open) => (next: boolean) => setOpen((prev) => ({ ...prev, [key]: next }));
  return (
    <ShellSidePanelSlotProvider value={host}>
      <button onClick={() => set("cita")(true)}>abrir cita</button>
      <button onClick={() => set("tema")(true)}>abrir tema</button>
      <SidePanelShell open={open.cita} onOpenChange={set("cita")} title="Crear cita">
        <input aria-label="Nota" />
        <button onClick={() => set("cajon")(true)}>abrir cajón</button>
      </SidePanelShell>
      <SidePanelShell open={open.tema} onOpenChange={set("tema")} title="Personalización">x</SidePanelShell>
      <DrawerShell open={open.cajon} onOpenChange={set("cajon")} title="Elegir cliente">x</DrawerShell>
      <div ref={setHost} data-testid="host" />
    </ShellSidePanelSlotProvider>
  );
}

const openColumns = () => document.querySelectorAll("[data-side-panel-open]").length;

describe("un solo panel abierto", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no vuelve a tomar el foco cuando la página se repinta", () => {
    wideWindow();
    const { rerender } = render(<Frame />);
    fireEvent.click(screen.getByText("abrir cita"));
    const outside = screen.getByText("abrir tema");
    outside.focus();
    rerender(<Frame />);
    expect(outside).toHaveFocus();
  });

  it("closes the panel that was open when another one opens", () => {
    wideWindow();
    render(<Frame />);
    fireEvent.click(screen.getByText("abrir cita"));
    expect(screen.getByRole("complementary", { name: "Crear cita" })).toBeInTheDocument();
    fireEvent.click(screen.getByText("abrir tema"));
    expect(screen.queryByRole("complementary", { name: "Crear cita" })).toBeNull();
    expect(screen.getByRole("complementary", { name: "Personalización" })).toBeInTheDocument();
    expect(openColumns()).toBe(1);
  });

  it("hides the panel under a drawer and brings it back with what was typed", () => {
    wideWindow();
    render(<Frame />);
    fireEvent.click(screen.getByText("abrir cita"));
    fireEvent.change(screen.getByLabelText("Nota"), { target: { value: "Llega tarde" } });
    fireEvent.click(screen.getByText("abrir cajón"));
    expect(screen.getByText("Elegir cliente")).toBeInTheDocument();
    expect(openColumns()).toBe(0);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(openColumns()).toBe(1);
    expect(screen.getByLabelText("Nota")).toHaveValue("Llega tarde");
  });

  it("reports the older one as covered only while the newer one is open", () => {
    const first = renderHook(() => useExclusivePanel(true, "over", () => {}));
    const second = renderHook(({ open }) => useExclusivePanel(open, "over", () => {}), { initialProps: { open: true } });
    expect(first.result.current.covered).toBe(true);
    expect(second.result.current.covered).toBe(false);
    act(() => second.rerender({ open: false }));
    expect(first.result.current.covered).toBe(false);
  });

  it("keeps the panels of a documentation frame out of the app's registry", () => {
    const outside = renderHook(() => useExclusivePanel(true, "over", () => {}));
    const closeOutside = vi.fn();
    const app = renderHook(() => useExclusivePanel(true, "over", closeOutside));
    const framed = renderHook(() => useExclusivePanel(true, "beside", () => {}), { wrapper: PanelScope });
    expect(closeOutside).not.toHaveBeenCalled();
    expect(app.result.current.covered).toBe(false);
    expect(framed.result.current.covered).toBe(false);
    expect(outside.result.current.covered).toBe(true);
  });
});
