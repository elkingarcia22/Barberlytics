import { enUS, es } from "date-fns/locale";
import { expect, test } from "vitest";
import { formatLongDate } from "./formatLongDate";

const DAY = new Date(2026, 8, 15);

test("el «de» solo sale en español", () => {
  expect(formatLongDate(DAY, "EEEE d 'de' MMMM", { locale: es })).toBe("martes 15 de septiembre");
  expect(formatLongDate(DAY, "EEEE d 'de' MMMM", { locale: enUS })).toBe("Tuesday 15 September");
  expect(formatLongDate(DAY, "d 'de' MMMM 'de' yyyy", { locale: enUS })).toBe("15 September 2026");
});
