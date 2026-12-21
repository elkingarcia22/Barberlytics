import ts from "typescript";
import { describe, expect, test } from "vitest";
import { guessLocale, isProse, proseStrings, uiLiterals } from "../../scripts/lib/ui-literals.mjs";

const found = (code: string) => uiLiterals(ts, "x.tsx", code).map((item) => (item.prop ? `${item.prop}=${item.text}` : item.text));

describe("texto-suelto", () => {
  test("encuentra el texto escrito en el marcado y en las props de texto", () => {
    expect(found(`const A = () => <Button title="Cerrar" placeholder="Barbería La Esquina">Restablecer logo</Button>;`)).toEqual(["title=Cerrar", "placeholder=Barbería La Esquina", "Restablecer logo"]);
    expect(found(`const A = () => <Dialog applyLabel="Usar este recorte" className="flex gap-2" />;`)).toEqual(["applyLabel=Usar este recorte"]);
  });

  test("deja pasar lo que no es lenguaje", () => {
    expect(found(`const A = () => <><span>CVC</span><Input placeholder="https://" /><Input placeholder="MM/AA" /><Input placeholder="instagram" /><Kbd>Enter</Kbd>{t("x")}</>;`)).toEqual([]);
    expect(isProse("VISA")).toBe(false);
    expect(isProse("@barberia")).toBe(false);
    expect(isProse("Sin asignar")).toBe(true);
  });
});

const prose = (code: string, file = "x.tsx") => proseStrings(ts, file, code).map((item) => (item.button ? `[botón] ${item.text}` : item.text));

describe("proseStrings: todo el texto que alguien lee, para la voz", () => {
  test("lee el JSX, las cadenas de datos y marca lo que va en un botón", () => {
    expect(prose(`const D = [{ label: "Corte clásico", note: "Se cobra al terminar la cita." }];\nconst A = () => <Button>Guardar los cambios</Button>;`)).toEqual(["Corte clásico", "Se cobra al terminar la cita.", "[botón] Guardar los cambios"]);
  });

  test("deja fuera las lecciones, las props técnicas, los imports y lo marcado con voz-ignora", () => {
    const code = [
      `import x from "./algo con espacios";`,
      `const R = { bad: "Solicitud inválida del usuario.", good: "Revisa el celular." };`,
      `const A = () => <div className="flex gap-2" data-testid="una cosa">{t("a.b")}</div>;`,
      `// voz-ignora: ejemplo de lo que no va`,
      `const E = "Elimina el link de la sede";`,
    ].join("\n");
    expect(prose(code)).toEqual(["Revisa el celular."]);
  });

  test("adivina el idioma por sus palabras", () => {
    expect(guessLocale("La cita de Carlos")).toBe("es");
    expect(guessLocale("Save the appointment")).toBe("en");
    expect(guessLocale("Corte Barba")).toBeUndefined();
  });
});
