import { expect, test, type Page } from "@playwright/test";

import { OWNER, signIn } from "./session";

interface DayAnswer {
  appointments: { barberId: string }[];
  blocks: object[];
}

/** El bloqueo se añade a la respuesta, no al servidor: las demás pruebas corren a la vez sobre la misma agenda. */
async function openWithBlock(page: Page, startTime: string, endTime: string) {
  await signIn(page, OWNER);
  await page.route("**/api/calendar/day?*", async (route) => {
    const response = await route.fetch();
    const day = (await response.json()) as DayAnswer;
    const barbers = [...new Set(day.appointments.map(({ barberId }) => barberId))];
    const blocks = barbers.map((barberId) => ({ id: `fuera-${barberId}`, branchId: "ma", barberId, category: "personal", repeat: "none", startDate: "2026-01-01", endDate: "2099-01-01", startTime, endTime, description: null }));
    await route.fulfill({ response, json: { ...day, blocks: [...day.blocks, ...blocks] } });
  });
  await page.goto("/agenda");
  const next = page.getByRole("button", { name: "Día siguiente" });
  await next.click({ timeout: 30_000 });
  const block = page.getByRole("button", { name: new RegExp(`${startTime.replace(/^0/, "")}.*a\\. m\\. a `) }).first();
  // El día siguiente puede ser domingo, sin nadie trabajando.
  await expect(async () => {
    if (!(await block.count())) await next.click();
    await expect(block).toBeAttached({ timeout: 3000 });
  }).toPass({ timeout: 30_000 });
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  return (await block.boundingBox())!;
}

test("un bloqueo antes de abrir amplía la agenda y sale en su hora", async ({ page }, info) => {
  const box = await openWithBlock(page, "05:30", "06:30");
  await page.screenshot({ path: info.outputPath("bloqueo.png") });
  const hour = async (name: RegExp) => (await page.getByText(name).first().boundingBox())!;
  const [six, seven] = [await hour(/^6(:00)? a\. m\./), await hour(/^7(:00)? a\. m\./)];
  const perHour = seven.y - six.y;
  expect(perHour).toBeGreaterThan(0);
  // De las 5:30 a las 6:30: una hora de alto, con las 6 en la mitad. La tarjeta deja 2 de aire.
  expect(Math.abs(box.height - perHour)).toBeLessThan(5);
  expect(Math.abs(box.y + box.height / 2 - (six.y + six.height / 2))).toBeLessThan(10);
});
