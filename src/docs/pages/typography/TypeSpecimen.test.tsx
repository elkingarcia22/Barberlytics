import { beforeEach, expect, test } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FontPairingPicker, ThemeProvider } from "@/themes";
import { TypeSpecimen } from "./TypeSpecimen";

beforeEach(() => localStorage.clear());

test("el espécimen ofrece y marca lo mismo que Personalización", async () => {
  render(
    <ThemeProvider>
      <FontPairingPicker />
      <section aria-label="Espécimen">
        <TypeSpecimen />
      </section>
    </ThemeProvider>
  );
  const specimen = within(screen.getByRole("region", { name: "Espécimen" }));

  for (const radio of screen.getAllByRole("radio")) {
    expect(specimen.getByRole("button", { name: new RegExp(`^${radio.getAttribute("aria-label")}`) })).toBeInTheDocument();
  }

  await userEvent.click(screen.getByRole("radio", { name: "Urbana" }));
  expect(specimen.getByRole("button", { name: /^Urbana.*En uso/ })).toHaveAttribute("aria-pressed", "true");
  expect(specimen.getAllByRole("button", { pressed: true })).toHaveLength(1);
});

test("probar una pareja en el espécimen no cambia la app", async () => {
  render(
    <ThemeProvider>
      <FontPairingPicker />
      <TypeSpecimen />
    </ThemeProvider>
  );

  await userEvent.click(screen.getByRole("button", { name: /^Boutique/ }));

  expect(screen.getByRole("button", { name: /^Boutique/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("radio", { name: "La del tema" })).toBeChecked();
});
