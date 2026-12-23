import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { PlatformCompare, type PlatformAspect } from "./PlatformCompare";
import { PlatformDiff } from "./PlatformView";
import { ALL_ENTRIES } from "../registry";
import { diffGroups } from "./diffGroups";
import { needsFullWidth, WIDE_EXAMPLES, WIDE_PIECES } from "./wideCompare";

function Demo() {
  const [on, setOn] = React.useState(false);
  return (
    <>
      <input id="demo" type="checkbox" checked={on} onChange={() => setOn(!on)} />
      <label htmlFor="demo">Avisar</label>
    </>
  );
}

const aspect = (id: string, wide?: boolean): PlatformAspect => ({ id, label: id, wide, web: <Demo />, app: <Demo /> });

describe("comparador web y app", () => {
  it("la pieza funciona y cada lado va por su cuenta, también desde su etiqueta", async () => {
    render(<PlatformCompare aspects={[aspect("uno")]} />);
    const app = within(screen.getByRole("region", { name: /App/ }));
    const web = within(screen.getByRole("region", { name: "Web" }));
    await userEvent.click(app.getByText("Avisar"));
    await waitFor(() => expect(app.getByRole("checkbox")).toBeChecked());
    expect(web.getByRole("checkbox")).not.toBeChecked();
    await userEvent.click(web.getByRole("checkbox"));
    expect(web.getByRole("checkbox")).toBeChecked();
  });

  it("si la pieza no está en la app, el otro lado se llama «Responsive»", () => {
    render(<PlatformCompare aspects={[aspect("uno")]} other="Responsive" />);
    expect(screen.getByRole("region", { name: "Responsive" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "App" })).not.toBeInTheDocument();
  });

  it("una pieza ancha va una encima de la otra", async () => {
    const { container } = render(<PlatformCompare aspects={[aspect("chica"), aspect("tabla", true)]} />);
    expect(container.querySelector("[data-layout]")).toHaveAttribute("data-layout", "side");
    await userEvent.click(screen.getByRole("radio", { name: "tabla" }));
    expect(container.querySelector("[data-layout]")).toHaveAttribute("data-layout", "stacked");
  });
});

describe("qué se compara a todo el ancho", () => {
  it("un campo, una tarjeta o una gráfica van lado a lado; un tablero o una agenda, no", () => {
    expect(["field", "textarea", "card", "line-chart", "table"].filter((id) => needsFullWidth(id))).toEqual([]);
    expect(needsFullWidth("kanban")).toBe(true);
    expect(needsFullWidth("metric-card")).toBe(false);
    expect(needsFullWidth("metric-card", "pulso")).toBe(true);
  });

  it("cada pieza y cada ejemplo de la lista existe en el catálogo", () => {
    const pieces = new Set(ALL_ENTRIES.map((entry) => entry.id));
    const examples = new Set(ALL_ENTRIES.flatMap((entry) => entry.examples.map((example) => `${entry.id}/${example.id}`)));
    expect([...WIDE_PIECES].filter((id) => !pieces.has(id))).toEqual([]);
    expect([...WIDE_EXAMPLES].filter((id) => !examples.has(id))).toEqual([]);
  });
});

describe("detalle de las diferencias", () => {
  it("llega plegado, se abre por grupos y no enseña la investigación", async () => {
    render(<PlatformDiff id="button" webImport="import x" />);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText(/resuelven otros/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Medidas y uso/ }));
    expect(screen.getByRole("rowheader", { name: "Lector de pantalla" })).toBeVisible();
  });

  it("los tres grupos salen en todas las fichas", () => {
    expect(ALL_ENTRIES.filter((entry) => diffGroups(entry.id, "import x").length !== 3).map((entry) => entry.id)).toEqual([]);
  });
});
