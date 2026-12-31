import { describe, expect, test } from "vitest";
import { phoneCountryOf, prefillFromSearch } from "./newCustomerPrefill";
import { isValidCustomerPhone } from "./phoneRule";

describe("celular del cliente", () => {
  test.each([
    ["+573001234567", true],
    ["+57300123456", false],
    ["+16175550100", true],
    ["+1617555010", false],
    ["+584121234567", true],
    ["+58412123456", false],
    // En los demás países basta con 8 dígitos.
    ["+50688881234", true],
    ["8888123", false],
  ])("%s → %s", (phone, valid) => expect(isValidCustomerPhone(phone)).toBe(valid));

  test("el país sale de la sucursal, venga su código o su nombre", () => {
    expect(phoneCountryOf("Colombia")).toBe("CO");
    expect(phoneCountryOf("MX")).toBe("MX");
    expect(phoneCountryOf(null)).toBe("US");
  });
});

describe("crear con lo que se buscó", () => {
  test("siete cifras o más van al celular, con el prefijo de la sucursal", () => {
    expect(prefillFromSearch("617 555-0199", "US")).toEqual({ phone: "+16175550199" });
    expect(prefillFromSearch("5550199", "US")).toEqual({ phone: "+15550199" });
    expect(prefillFromSearch("573001234567", "CO")).toEqual({ phone: "+573001234567" });
    expect(prefillFromSearch("+58 412 123 4567", "US")).toEqual({ phone: "+584121234567" });
  });

  test("menos cifras no se adivinan; un nombre y un correo van a su campo", () => {
    expect(prefillFromSearch("555019", "US")).toEqual({});
    expect(prefillFromSearch("Pedro Peña Gil", "US")).toEqual({ firstName: "Pedro", lastName: "Peña Gil" });
    expect(prefillFromSearch("pedro@correo.com", "US")).toEqual({ email: "pedro@correo.com" });
    expect(prefillFromSearch("  ", "US")).toEqual({});
  });
});
