import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { ClientsEntryRedirect } from "./ClientsEntryRedirect";

function Where() {
  const { pathname, search } = useLocation();
  return <p>{`${pathname}${search}`}</p>;
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/clientes" element={<ClientsEntryRedirect />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

describe("ClientsEntryRedirect", () => {
  it("entrar a Clientes abre Seguimiento", () => {
    renderAt("/clientes");
    expect(screen.getByText("/clientes/seguimiento")).toBeInTheDocument();
  });

  it("un enlace viejo con filtros o con un cliente abierto sigue llegando a la Lista", () => {
    renderAt("/clientes?condicion=lost&ver=cli_029");
    expect(screen.getByText("/clientes/lista?condicion=lost&ver=cli_029")).toBeInTheDocument();
  });
});
