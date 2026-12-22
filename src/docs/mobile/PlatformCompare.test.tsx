import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { PlatformCompare, type PlatformAspect } from "./PlatformCompare";
import { PlatformDiff } from "./PlatformView";
import { ALL_ENTRIES } from "../registry";
import { diffGroups } from "./diffGroups";

function Demo() {
  const [on, setOn] = React.useState(false);
  return (
    <>
      <input id="demo" type="checkbox" checked={on} onChange={() => setOn(!on)} />
      <label htmlFor="demo">Avisar</label>
    </>
  );
}

const aspect = (id: string, wide?: boolean): PlatformAspect => ({ id, label: id, wide, web: { node: <Demo />, note: "En la web." }, app: { node: <Demo />, note: "En la app." } });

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

  it("una pieza ancha va una encima de la otra", async () => {
    const { container } = render(<PlatformCompare aspects={[aspect("chica"), aspect("tabla", true)]} />);
    expect(container.querySelector("[data-layout]")).toHaveAttribute("data-layout", "side");
    await userEvent.click(screen.getByRole("radio", { name: "tabla" }));
    expect(container.querySelector("[data-layout]")).toHaveAttribute("data-layout", "stacked");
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
