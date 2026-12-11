import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";

const OWNER = "mock-acc_admin-campaign-results";
const call = (path: string) => fetch(`http://localhost/api${path}`, { headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });

interface Listed {
  id: string;
  phase: string;
  windowDay: number;
  recipients: number;
  results: { sent: number; failed: number; scheduled: number; replied: number; bookedClients: number; paidClients: number; revenue: number };
}

describe("resultados de las campañas", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("la primera vez trae cuatro de demostración: dos terminadas, una midiendo y una programada", async () => {
    // Act
    const items: Listed[] = (await (await call("/campaigns")).json()).items;
    // Assert
    expect(items.map((item) => item.phase).sort()).toEqual(["finished", "finished", "running", "scheduled"]);
    const running = items.find((item) => item.phase === "running");
    expect(running?.windowDay).toBeGreaterThan(0);
    expect(running?.windowDay).toBeLessThanOrEqual(14);
  });

  test("el embudo baja: les llegó ≥ reservaron ≥ vinieron y pagaron; la programada aún no manda nada", async () => {
    // Act
    const items: Listed[] = (await (await call("/campaigns")).json()).items;
    // Assert
    for (const item of items.filter((campaign) => campaign.phase !== "scheduled")) {
      expect(item.results.sent + item.results.failed).toBe(item.recipients);
      expect(item.results.bookedClients).toBeLessThanOrEqual(item.results.sent);
      expect(item.results.paidClients).toBeLessThanOrEqual(item.results.bookedClients);
    }
    const scheduled = items.find((item) => item.phase === "scheduled");
    expect(scheduled?.results).toMatchObject({ sent: 0, replied: 0, bookedClients: 0, scheduled: scheduled?.recipients });
    expect(items.some((item) => item.results.bookedClients > 0 && item.results.revenue > 0)).toBe(true);
  });

  test("el detalle cuenta a cada persona y las reservas día por día cuadran con el total", async () => {
    // Arrange
    const items: Listed[] = (await (await call("/campaigns")).json()).items;
    const finished = items.find((item) => item.phase === "finished" && item.results.bookedClients > 0);
    // Act
    const detail = await (await call(`/campaigns/${finished?.id}`)).json();
    // Assert
    expect(detail.people).toHaveLength(finished?.recipients ?? -1);
    expect(detail.days).toHaveLength(14);
    expect(detail.days.reduce((sum: number, day: { booked: number }) => sum + day.booked, 0)).toBe(finished?.results.bookedClients);
    expect(detail.outcomes).toBeUndefined();
  });

  test("una campaña que no existe da 404", async () => {
    // Act
    const response = await call("/campaigns/cmp_no_existe");
    // Assert
    expect(response.status).toBe(404);
  });

  test("«de más» son los que reservaron sin que les tocara volver; lo que funcionó suma a todos los que les llegó", async () => {
    // Arrange
    const items: Listed[] = (await (await call("/campaigns")).json()).items;
    const launched = items.filter((item) => item.phase === "running" || item.phase === "finished");
    // Act
    const details = await Promise.all(launched.map(async (item) => (await call(`/campaigns/${item.id}`)).json()));
    const insights = await (await call("/campaigns/insights")).json();
    // Assert
    for (const detail of details) {
      const extra = detail.people.filter((person: { bookedAt: string | null; due: boolean }) => person.bookedAt !== null && !person.due).length;
      expect(detail.results.extraClients).toBe(extra);
      expect(detail.results.extraClients).toBeLessThanOrEqual(detail.results.bookedClients);
    }
    const delivered = launched.reduce((sum, item) => sum + item.results.sent, 0);
    expect(insights.rhythm.due.delivered + insights.rhythm.notDue.delivered).toBe(delivered);
    expect(insights.coupon.with.delivered + insights.coupon.without.delivered).toBe(delivered);
    expect(insights.byStage.reduce((sum: number, row: { delivered: number }) => sum + row.delivered, 0)).toBe(delivered);
  });
});
