import { describe, expect, it } from "vitest";
import { bestPassage, createTextIndex, type TextDoc } from "./textSearch";
import { editDistance, stem, wordsOf } from "./textStem";

const DOCS: TextDoc[] = [
  { id: "button", title: "Button", keywords: "accion", body: "Dispara una acción." },
  { id: "button-size", title: "Tamaños", context: "Button", body: "44 puntos en iPhone y 48 en Android." },
  { id: "swipe", title: "Deslizar una fila", body: "Muestra las acciones de la fila." },
  { id: "dialog", title: "Dialog", body: "Una ventana centrada." },
  { id: "tabs", title: "ThemaTabs", body: "Cambia de vista." },
];
const index = createTextIndex(DOCS, [["boton", "button"], ["modal", "dialog", "ventana emergente"]]);
const first = (text: string) => index.search({ text }).hits[0]?.doc.id;

describe("raíces", () => {
  it.each([["deslizar", "deslizamiento"], ["boton", "botones"], ["vibra", "vibracion"], ["color", "colores"]])("%s y %s son la misma", (a, b) => expect(stem(a)).toBe(stem(b)));
  it("parte los nombres del código y guarda el entero", () => expect(wordsOf("ThemaTabs")).toEqual(["thema", "tabs", "thematabs"]));
  it("dos letras cambiadas de sitio es un error", () => expect(editDistance("btoon", "boton", 2)).toBe(1));
});

describe("buscar", () => {
  it("encuentra por sinónimo, por frase y sin tildes", () => {
    expect(first("botón")).toBe("button");
    expect(first("modal")).toBe("dialog");
    expect(first("ventana emergente")).toBe("dialog");
  });
  it("encuentra la conjugación y la palabra a medias", () => {
    expect(first("deslizando filas")).toBe("swipe");
    expect(first("desl")).toBe("swipe");
  });
  it("corrige lo mal escrito y dice qué buscó", () => {
    const result = index.search({ text: "delsizar" });
    expect(result.hits[0].doc.id).toBe("swipe");
    expect(result.corrected).toBe("deslizar");
  });
  it("junta el contexto con el título: «tamaños del botón»", () => expect(first("tamaños del botón")).toBe("button-size"));
  it("lo que no está, no sale", () => expect(index.search({ text: "helicóptero" }).hits).toEqual([]));
  it("quien llama puede subir unos resultados", () => {
    expect(index.search({ text: "acciones", boost: (doc) => (doc.id === "button" ? 5 : 1) }).hits[0].doc.id).toBe("button");
  });
});

it("la mejor frase es la que responde", () => {
  const { terms } = index.search({ text: "android" });
  expect(bestPassage(["Hola.", "48 en Android."], terms)).toBe("48 en Android.");
});
