import { cn } from "./utils";

describe("cn", () => {
  it("la última gana también con los espacios del tema", () => {
    expect(cn("gap-stack p-card", "gap-0 p-0")).toBe("gap-0 p-0");
    expect(cn("p-4", "p-page")).toBe("p-page");
  });
  it("un lado suelto no borra el relleno entero", () => {
    expect(cn("p-card", "py-0")).toBe("p-card py-0");
  });
});
