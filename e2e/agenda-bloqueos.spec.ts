import { expect, test } from "@playwright/test";
import { login } from "./helpers";

/** El próximo miércoles: los domingos la barbería de demo cierra y no hay columnas. */
function nextWednesday(): string {
  const day = new Date();
  day.setDate(day.getDate() + ((10 - day.getDay()) % 7 || 7));
  return [day.getFullYear(), String(day.getMonth() + 1).padStart(2, "0"), String(day.getDate()).padStart(2, "0")].join("-");
}

test("un bloqueo antes de abrir amplía la agenda en su hora; uno de todo el día solo se corta", async ({ page }, info) => {
  let authorization = "";
  page.on("request", (request) => {
    // WhatsApp usa su propio token en la misma página: aquí sirve el de la sesión.
    if (request.url().includes("/api/company/")) authorization = request.headers().authorization ?? authorization;
  });
  // En el servidor de desarrollo, el calendario tarda en abrir la primera vez.
  test.slow();
  await login(page);
  await expect.poll(() => authorization).not.toBe("");
  // Los bloqueos se crean antes de abrir el calendario: así se carga una sola vez.
  const earlyId = await page.evaluate(async (token) => {
    const headers = { authorization: token, "content-type": "application/json" };
    const { barbers } = (await (await fetch("/api/calendar/catalog?branchId=ma", { headers })).json()) as { barbers: { id: string }[] };
    const add = (barberId: string, startTime: string, endTime: string) =>
      fetch("/api/blocks", { method: "POST", headers, body: JSON.stringify({ barberId, category: "personal", repeat: "none", startDate: "2020-01-01", endDate: "2099-01-01", startTime, endTime }) });
    await add(barbers[0].id, "05:30", "06:30");
    await add(barbers[1].id, "00:00", "23:59");
    return barbers[0].id;
  }, authorization);
  await page.goto(`/calendario?fecha=${nextWednesday()}`);
  const column = page.locator(`[data-resource-id="${earlyId}"]`);

  // La agenda empieza a las 5, por el bloqueo de las 5:30; el de todo el día no la lleva a las 12.
  const slots = column.locator(":scope > button");
  await expect(slots.first()).toHaveAttribute("aria-label", /\b5:00/, { timeout: 60_000 });
  await slots.first().scrollIntoViewIfNeeded();
  const block = column.getByText(/5:30/).first();
  await expect(block).toBeVisible();
  await page.screenshot({ path: info.outputPath("agenda.png") });
  const card = await column.locator("[class*='z-base']").filter({ hasText: "5:30" }).first().boundingBox();
  const halfPast = await slots.nth(1).boundingBox();
  expect(Math.abs(card!.y - halfPast!.y)).toBeLessThan(5);
  expect(Math.abs(card!.height - halfPast!.height * 2)).toBeLessThan(8);
});
