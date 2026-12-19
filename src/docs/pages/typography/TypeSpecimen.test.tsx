import { beforeEach, expect, test } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FONT_OPTIONS, ThemeProvider, TypographySelect } from "@/themes";
import { TypeSpecimen } from "./TypeSpecimen";

beforeEach(() => localStorage.clear());

async function setup() {
  const user = userEvent.setup();
  render(
    <ThemeProvider>
      <TypographySelect />
      <TypeSpecimen />
    </ThemeProvider>
  );
  await user.click(screen.getByRole("button", { name: "Ver todas las letras" }));
  return user;
}

test("Personalización ofrece todas las letras de la página Tipografía", async () => {
  const user = await setup();
  const families = screen.getAllByRole("button").map((button) => button.textContent);
  FONT_OPTIONS.forEach((font) => expect(families).toContain(font.name));

  await user.click(screen.getByRole("combobox", { name: "Tipografía" }));
  const list = within(screen.getByRole("listbox"));
  FONT_OPTIONS.forEach((font) => expect(list.getByRole("option", { name: font.name })).toBeInTheDocument());
});

test("lo elegido en Personalización queda «En uso» en el espécimen", async () => {
  const user = await setup();
  await user.click(screen.getByRole("combobox", { name: "Tipografía" }));
  await user.click(screen.getByRole("option", { name: "IBM Plex Sans" }));

  expect(screen.getByRole("button", { name: /^IBM Plex Sans.*En uso/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
});

test("probar una pareja en el espécimen no cambia la app", async () => {
  const user = await setup();
  await user.click(screen.getByRole("button", { name: /^Boutique/ }));

  expect(screen.getByRole("button", { name: /^Boutique/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("combobox", { name: "Tipografía" })).toHaveTextContent("La del tema");
});
