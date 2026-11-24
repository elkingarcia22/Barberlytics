import { describe, expect, test } from "vitest";
import { Route, Routes, useLocation } from "react-router";
import { renderWithProviders, screen } from "@/test/render";
import { FormerClients2Redirect } from "./FormerClients2Redirect";

function Where() {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{`${pathname}${search}`}</output>;
}

describe("FormerClients2Redirect", () => {
  test.each([
    ["/clientes-2", "/clientes"],
    ["/clientes-2/seguimiento?motivo=late", "/clientes/seguimiento?motivo=late"],
    ["/clientes-2/cli_029?ficha=nueva&pestana=recorrido", "/clientes/cli_029?ficha=nueva&pestana=recorrido"],
  ])("%s lleva a %s con sus filtros", async (from, to) => {
    // Arrange / Act
    renderWithProviders(
      <Routes>
        <Route path="/clientes-2/*" element={<FormerClients2Redirect />} />
        <Route path="/clientes/*" element={<Where />} />
      </Routes>,
      { route: from }
    );
    // Assert
    expect(await screen.findByTestId("where")).toHaveTextContent(to);
  });
});
