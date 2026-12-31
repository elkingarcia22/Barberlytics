import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { ProductCategoriesDrawer } from "@/features/products/ProductCategoriesDrawer";
import { useProductsQuery } from "@/features/products/queries";
import { CategoriesDrawer } from "@/features/services/CategoriesDrawer";
import { useServicesQuery } from "@/features/services/queries";

const OWNER = "mock-acc_admin-test";
const put = (path: string, body: unknown, method = "PUT") =>
  fetch(`http://localhost:3000/api${path}`, { method, headers: { authorization: `Bearer ${OWNER}`, "content-type": "application/json" }, body: JSON.stringify(body) });
const categoryOf = (id: string) => db.products.items.find((item) => item.id === id)?.categoryId;

function Products({ canEdit }: { canEdit?: boolean }) {
  const { data } = useProductsQuery("ma");
  return data ? <ProductCategoriesDrawer open onOpenChange={() => undefined} categories={data.categories} items={data.items} canEdit={canEdit} /> : null;
}
function Services() {
  const { data } = useServicesQuery("ma");
  return data ? <CategoriesDrawer open onOpenChange={() => undefined} categories={data.categories} items={data.items} /> : null;
}
const render = (page: React.ReactElement) =>
  renderWithProviders(
    <Routes>
      <Route path="/" element={page} />
      <Route path="/productos/:id" element={<p>Ficha del producto</p>} />
      <Route path="/servicios/:id" element={<p>Ficha del servicio</p>} />
    </Routes>,
    { route: "/", token: OWNER }
  );

beforeEach(() => {
  db.reset();
  db.sessions.set(OWNER, "acc_admin");
});

describe("categorías de servicios", () => {
  test("se buscan por nombre o descripción, y cada una enseña lo que contiene con enlace a su ficha", async () => {
    render(<Services />);
    const user = userEvent.setup();
    const search = await screen.findByTestId("categories-search");
    await user.type(search, "zzz");
    expect(screen.getByText("Nada coincide con «zzz».")).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "afeitado");
    const list = screen.getByTestId("categories-list");
    expect(within(list).queryByText("Sin categoría")).toBeNull();
    await user.click(within(list).getByText("Barba"));

    const inside = db.services.items.filter((item) => item.categoryId === "cat_barba");
    const contents = await screen.findByTestId("category-contents");
    for (const item of inside) expect(within(contents).getByText(item.name)).toBeInTheDocument();
    // Mover varios a la vez es solo de productos.
    expect(screen.queryByTestId("category-pick")).toBeNull();
    await user.click(within(contents).getByText(inside[0].name));
    expect(await screen.findByText("Ficha del servicio")).toBeInTheDocument();
  });
});

describe("categorías de productos", () => {
  test("se agregan y se quitan varios a la vez, y lo marcado se conserva al buscar", async () => {
    render(<Products />);
    const user = userEvent.setup();
    await user.click(within(await screen.findByTestId("categories-list")).getByText("Barba"));
    await user.click(await screen.findByTestId("category-pick"));
    expect(screen.getByTestId("category-pick-submit")).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Cera mate" })).toHaveTextContent("Ahora en Styling");
    await user.click(screen.getByRole("checkbox", { name: "Aceite de barba" }));
    await user.type(screen.getByTestId("category-pick-search"), "cera");
    await user.click(screen.getByRole("checkbox", { name: "Cera mate" }));
    await user.click(screen.getByTestId("category-pick-submit"));

    const contents = await screen.findByTestId("category-contents");
    await waitFor(() => expect(within(contents).getByText("Cera mate")).toBeInTheDocument());
    expect(within(contents).queryByText("Aceite de barba")).toBeNull();
    expect(categoryOf("prd_cera")).toBe("pcat_barba");
    expect(categoryOf("prd_aceite")).toBe("pcat_none");
  });

  test("sin permiso de editar o en «Sin categoría» solo se consulta", async () => {
    render(<Products canEdit={false} />);
    const user = userEvent.setup();
    await user.click(within(await screen.findByTestId("categories-list")).getByText("Barba"));
    expect(await screen.findByTestId("category-contents")).toBeInTheDocument();
    expect(screen.queryByTestId("category-pick")).toBeNull();
  });

  test("quitar un producto que está en otra categoría no lo mueve", async () => {
    expect((await put("/product-categories/pcat_barba/products", { add: [], remove: ["prd_cera"] })).status).toBe(204);
    expect(categoryOf("prd_cera")).toBe("pcat_styling");
    expect((await put("/product-categories/pcat_x/products", { add: [], remove: [] })).status).toBe(404);
  });

  test("la foto se guarda, se conserva al editar el nombre y una que no es imagen se rechaza", async () => {
    render(<Products />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Editar Barba" }));
    expect(within(screen.getByTestId("category-form-photo")).getByRole("button", { name: "Quitar foto" })).toBeInTheDocument();
    await user.type(screen.getByTestId("category-form-name"), " y bigote");
    await user.click(screen.getByTestId("category-form-submit"));
    await waitFor(() => expect(db.products.categories.find((item) => item.id === "pcat_barba")).toMatchObject({ name: "Barba y bigote", imageUrl: expect.stringContaining("http") }));
    expect((await put("/product-categories/pcat_barba", { name: "Barba", imageUrl: "nada" }, "PATCH")).status).toBe(422);
  });
});
