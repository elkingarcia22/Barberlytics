import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { MultiSelect } from "./MultiSelect";

const OPTIONS = [
  { value: "barba", label: "barba" },
  { value: "vip", label: "vip" },
];

function Harness({ creatable = true }: { creatable?: boolean }) {
  const [value, setValue] = React.useState<string[]>([]);
  return (
    <MultiSelect
      options={OPTIONS}
      value={value}
      onValueChange={setValue}
      onCreate={creatable ? (text) => text.trim().toLowerCase() || null : undefined}
      ariaLabel="Etiquetas"
      searchPlaceholder="Buscar"
    />
  );
}

describe("MultiSelect", () => {
  test("elige una opción y la muestra como chip", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<Harness />);
    // Act
    await user.click(screen.getByRole("combobox", { name: "Etiquetas" }));
    await user.click(screen.getByRole("option", { name: /vip/ }));
    // Assert
    expect(screen.getByRole("combobox", { name: "Etiquetas" })).toHaveTextContent("vip");
  });

  test("con onCreate deja crear lo que se escribió y no lo ofrece si ya existe", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("combobox", { name: "Etiquetas" }));
    // Act: lo que ya existe no se ofrece para crear
    await user.type(screen.getByLabelText("Buscar"), "Barba");
    expect(screen.queryByTestId("multi-select-create")).not.toBeInTheDocument();
    // Act: una nueva, con Enter
    await user.clear(screen.getByLabelText("Buscar"));
    await user.type(screen.getByLabelText("Buscar"), "Cera Mate{Enter}");
    // Assert
    expect(screen.getByRole("combobox", { name: "Etiquetas" })).toHaveTextContent("cera mate");
  });

  test("sin onCreate no ofrece crear", async () => {
    const user = userEvent.setup();
    render(<Harness creatable={false} />);
    await user.click(screen.getByRole("combobox", { name: "Etiquetas" }));
    await user.type(screen.getByLabelText("Buscar"), "nueva");
    expect(screen.queryByTestId("multi-select-create")).not.toBeInTheDocument();
    expect(screen.getByText("No se encontraron resultados.")).toBeInTheDocument();
  });
});
