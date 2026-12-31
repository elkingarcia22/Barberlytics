import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { SearchableSelect } from "./SearchableSelect";

function Harness({ creatable = true }: { creatable?: boolean }) {
  const [names, setNames] = React.useState(["Johnny B", "Tec Italy"]);
  const [value, setValue] = React.useState("");
  const create = (text: string) => {
    setNames((current) => [...current, text]);
    return text;
  };
  return <SearchableSelect aria-label="Marca" options={names.map((name) => ({ value: name, label: name }))} value={value} onValueChange={setValue} onCreate={creatable ? create : undefined} />;
}

const type = async (text: string) => {
  const user = userEvent.setup();
  await user.click(screen.getByRole("combobox", { name: "Marca" }));
  await user.type(screen.getByPlaceholderText("Buscar…"), text);
  return user;
};

describe("SearchableSelect con onCreate", () => {
  test("lo nuevo se crea con Enter y queda elegido", async () => {
    render(<Harness />);
    const user = await type("Suavecito");
    expect(screen.getByRole("option", { name: "Crear «Suavecito»" })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("combobox", { name: "Marca" })).toHaveTextContent("Suavecito");
  });

  test("con una que coincide, Enter elige la que ya existe", async () => {
    render(<Harness />);
    const user = await type("tec");
    expect(screen.getByTestId("searchable-select-create")).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("combobox", { name: "Marca" })).toHaveTextContent("Tec Italy");
  });

  test("no ofrece crear una que ya está, aunque cambien las mayúsculas", async () => {
    render(<Harness />);
    await type("johnny b");
    expect(screen.queryByTestId("searchable-select-create")).not.toBeInTheDocument();
  });

  test("sin onCreate solo dice que no hay resultados", async () => {
    render(<Harness creatable={false} />);
    await type("Suavecito");
    expect(screen.getByText("No se encontraron resultados.")).toBeInTheDocument();
    expect(screen.queryByTestId("searchable-select-create")).not.toBeInTheDocument();
  });
});
