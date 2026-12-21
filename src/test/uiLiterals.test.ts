import ts from "typescript";
import { describe, expect, test } from "vitest";
import { isProse, uiLiterals } from "../../scripts/lib/ui-literals.mjs";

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
