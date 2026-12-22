import { NATIVE_IMPLEMENTATIONS } from "@/docs/mobile/nativeImplementations";

import { DEMOS } from "./index";

// La ficha de la doc enseña esta demo en su pestaña «Móvil»: sin ella, la pieza no se vería.
test("cada pieza construida tiene su demo", () => {
  expect(Object.keys(NATIVE_IMPLEMENTATIONS).filter((id) => !DEMOS[id])).toEqual([]);
});
