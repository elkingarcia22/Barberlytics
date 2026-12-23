import { originOf, screenContext } from "./screenIdeas";

test("recuerda la pestaña de la que se viene, también desde una pantalla de adentro", () => {
  expect(originOf("/agenda")).toBe("agenda");
  expect(originOf("/clientes/c-12")).toBe("clientes");
});

test("el propio chat y lo que se abre encima no cuentan como origen", () => {
  expect(originOf("/clipper/historial")).toBeUndefined();
  expect(originOf("/cuenta")).toBeUndefined();
});

test("las ideas son de esa pantalla; si no tiene, las generales y sin decir de dónde", () => {
  expect(screenContext("agenda").from).toBe("Agenda");
  expect(screenContext("mas")).toEqual({ ideas: expect.any(Array) });
  expect(screenContext("mas").ideas).not.toBe(screenContext("agenda").ideas);
});
