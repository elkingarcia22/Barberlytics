import { router } from "expo-router";

import { backSettled, goBack } from "./goBack";

const back = router.back as jest.Mock;

beforeEach(() => {
  jest.useFakeTimers();
  back.mockClear();
  backSettled();
});
afterEach(() => jest.useRealTimers());

test("dos toques seguidos salen de una sola pantalla", () => {
  goBack();
  goBack();
  expect(back).toHaveBeenCalledTimes(1);
});

test("con la pantalla ya cambiada, el siguiente «atrás» es de la nueva", () => {
  goBack();
  backSettled();
  goBack();
  expect(back).toHaveBeenCalledTimes(2);
});

test("si la salida se frenó, un rato después se puede volver a pedir", () => {
  goBack();
  jest.advanceTimersByTime(700);
  goBack();
  expect(back).toHaveBeenCalledTimes(2);
});
