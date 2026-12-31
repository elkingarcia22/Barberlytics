import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFoldToFit } from "./useFoldToFit";

/** Una fila con dos cosas que se quitan por orden: 100 fijos, 60 y 40. */
function Row() {
  const { ref, folded } = useFoldToFit(2);
  return (
    <div ref={ref} data-testid="row" data-folded={folded}>
      <i data-w="100" />
      {folded < 1 && <i data-w="60" />}
      {folded < 2 && <i data-w="40" />}
    </div>
  );
}

let room = 0;
let notify: () => void = () => undefined;
const resize = (width: number) =>
  act(() => {
    room = width;
    notify();
  });
const folded = () => screen.getByTestId("row").dataset.folded;

describe("useFoldToFit", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => room);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return Number(this.dataset.w ?? 0);
    });
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      }
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("pliega solo lo que hace falta para que quepa", () => {
    room = 150;
    render(<Row />);
    expect(folded()).toBe("1");
  });

  it("al faltar sitio pliega más y al volver se despliega entera", () => {
    room = 300;
    render(<Row />);
    expect(folded()).toBe("0");
    resize(110);
    expect(folded()).toBe("2");
    resize(145);
    expect(folded()).toBe("1");
    resize(300);
    expect(folded()).toBe("0");
  });

  it("sin sitio ni plegada del todo, se queda en el último paso", () => {
    room = 50;
    render(<Row />);
    expect(folded()).toBe("2");
  });
});
