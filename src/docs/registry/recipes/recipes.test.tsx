import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import type { DocRecipe } from "../types";
import { ALL_ENTRIES } from "../index";
import { confirmDialogRecipe, switchRecipe } from "./actionRecipes";
import { fieldRecipe, formDrawerRecipe, timePickerRecipe } from "./formRecipes";
import { dataListRecipe, sortableRecipe } from "./listRecipes";

const WAIT = { timeout: 4000 };
const show = (recipe: DocRecipe) => {
  renderWithProviders(<>{recipe.render()}</>);
  return userEvent.setup();
};
const makeItFail = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("switch", { name: "Que falle" }));

describe("recetas «Con datos reales»", () => {
  it("toda receta se pinta, con su código y en qué fijarse", () => {
    const recipes = ALL_ENTRIES.flatMap((entry) => entry.recipes ?? []);
    expect(recipes.length).toBeGreaterThanOrEqual(10);

    for (const recipe of recipes) {
      const { unmount } = renderWithProviders(<>{recipe.render()}</>);
      expect(screen.getByRole("switch", { name: "Que falle" })).toBeInTheDocument();
      expect(recipe.code).toContain("useMutation");
      expect(recipe.points.length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("el formulario valida antes de enviar y pinta en su campo el error del servidor", async () => {
    const user = show(fieldRecipe);
    await user.click(screen.getByRole("button", { name: "Crear cliente" }));
    expect(await screen.findByText("Escribe el nombre.")).toBeInTheDocument();

    await makeItFail(user);
    await user.type(screen.getByLabelText(/Nombre/), "Julián");
    await user.type(screen.getByLabelText(/Correo/), "julian@correo.co");
    await user.click(screen.getByRole("button", { name: "Crear cliente" }));

    expect(await screen.findByText("Ese correo ya es de otro cliente.", {}, WAIT)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre/)).toHaveValue("Julián");
  });

  it("el horario no deja cerrar antes de abrir", async () => {
    const user = show(timePickerRecipe);
    await user.click(screen.getByRole("button", { name: "Guardar horario" }));
    expect(await screen.findByText("Tiene que cerrar después de abrir.")).toBeInTheDocument();
  });

  it("si la nota no se guarda, el cajón sigue abierto con lo escrito", async () => {
    const user = show(formDrawerRecipe);
    await makeItFail(user);
    await user.click(screen.getByRole("button", { name: "Agregar nota" }));
    await user.type(await screen.findByRole("textbox"), "Al 2");
    const submit = screen.getByRole("button", { name: "Guardar nota" });
    await user.click(submit);

    await waitFor(() => expect(submit).toBeDisabled());
    await waitFor(() => expect(submit).toBeEnabled(), WAIT);
    expect(screen.getByRole("textbox")).toHaveValue("Al 2");
  });

  it("el interruptor cambia al instante y vuelve si falla", async () => {
    const user = show(switchRecipe);
    await makeItFail(user);
    const reminders = screen.getByRole("switch", { name: "Recordatorios por mensaje" });
    await user.click(reminders);

    expect(reminders).not.toBeChecked();
    await waitFor(() => expect(reminders).toBeChecked(), WAIT);
  });

  it("el diálogo se cierra solo cuando se eliminó", async () => {
    const user = show(confirmDialogRecipe);
    await user.click(screen.getByRole("button", { name: "Eliminar cupón" }));
    await user.click(await screen.findByRole("button", { name: "Eliminar" }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(), WAIT);
  });

  it("la lista vuelve al orden anterior si no se guardó", async () => {
    const user = show(sortableRecipe);
    await makeItFail(user);
    const order = () => screen.getAllByRole("listitem").map((item) => item.textContent);
    const before = order();

    await user.tab();
    await user.keyboard(" {ArrowDown} ");
    await waitFor(() => expect(order()).not.toEqual(before));
    await waitFor(() => expect(order()).toEqual(before), WAIT);
  });

  it("la fila archivada vuelve si falla", async () => {
    const user = show(dataListRecipe);
    await makeItFail(user);
    // Con una sola acción, la fila enseña el botón y no el menú «⋮».
    await user.click(screen.getAllByRole("button", { name: "Archivar" })[0]!);

    await waitFor(() => expect(screen.queryByText("BARBA20")).not.toBeInTheDocument());
    expect(await screen.findByText("BARBA20", {}, WAIT)).toBeInTheDocument();
  });
});
