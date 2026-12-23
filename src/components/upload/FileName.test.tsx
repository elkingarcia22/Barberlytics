import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { FileName } from "./FileName";

test("un nombre largo cede por el medio: el final con la extensión va aparte y no se corta", () => {
  render(<FileName name="nomina-septiembre-cierre.xlsx" />);
  expect(screen.getByText("rre.xlsx")).toHaveClass("shrink-0");
  expect(screen.getByText("nomina-septiembre-cierre.xlsx")).toHaveClass("sr-only");
});

test("un nombre corto va entero", () => {
  const { container } = render(<FileName name="fachada.jpg" />);
  expect(container.querySelectorAll("[aria-hidden]")).toHaveLength(1);
});
