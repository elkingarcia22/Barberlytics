import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { appointmentsOn } from "../calendar/handlers";
import { dateKey, type MockAppointment, type MockClient } from "../calendar/seed";
import type { MockTeamMember } from "../team/seed";
import { payrollOf } from "./compute";

const DAY_MS = 86_400_000;
const dayAgo = (days: number) => dateKey(new Date(Date.now() - days * DAY_MS));

/** Un cobro de la agenda copiado para otro cliente y otro barbero, en un día ya abierto (así la agenda lo cuenta). */
function paidVisit(id: string, daysAgo: number, clientId: string, barberId: string): MockAppointment {
  // El día con cobro más cercano hacia atrás (el domingo la barbería de la demo cierra): así no se cruza el orden de las visitas.
  const sample = [0, 1, 2, 3]
    .map((shift) => daysAgo + shift)
    .map((back) => appointmentsOn("ma", dayAgo(back)).find((item) => item.status === "paid" && item.payment !== null))
    .find((item) => item !== undefined);
  if (!sample) throw new Error(`No hay un cobro de muestra cerca de hace ${daysAgo} días`);
  const visit: MockAppointment = { ...sample, id, clientId, barberId, requestedBarberId: barberId, walkIn: false };
  db.calendar.appointments.push(visit);
  return visit;
}

describe("nómina: cliente nuevo para el barbero", () => {
  let barber: MockTeamMember;
  let other: MockTeamMember;

  beforeEach(() => {
    db.reset();
    const commission = db.team.members.filter((member) => member.role === "barbero-comision" && member.compensation?.type === "commission" && (member.branchIds ?? []).includes("ma"));
    [barber, other] = commission;
    // Un cliente que ya vino dos veces con otro barbero y ahora viene con este.
    const client: MockClient = { ...db.calendar.clients[1], id: "cli_ntb", name: "Nuevo Para Ti", type: "retained" };
    db.calendar.clients.push(client);
    paidVisit("apt_ntb_1", 40, client.id, other.id);
    paidVisit("apt_ntb_2", 20, client.id, other.id);
  });

  test("sin porcentaje propio, la visita cuenta como recurrente: la nómina no cambia", () => {
    // Arrange
    const visit = paidVisit("apt_ntb_3", 5, "cli_ntb", barber.id);
    const member = { ...barber, compensation: { ...barber.compensation!, newToBarber: null } };
    // Act
    const row = payrollOf(member, [visit], 1, "ma", []);
    // Assert
    expect(row.lines.find((line) => line.appointmentId === visit.id)?.rule).toBe("recurring");
  });

  test("con su porcentaje, la primera visita con él paga como «nuevo para el barbero»", () => {
    // Arrange
    const visit = paidVisit("apt_ntb_3", 5, "cli_ntb", barber.id);
    const member = { ...barber, compensation: { ...barber.compensation!, newToBarber: 60 } };
    // Act
    const line = payrollOf(member, [visit], 1, "ma", []).lines.find((item) => item.appointmentId === visit.id);
    // Assert
    expect(line?.rule).toBe("newToBarber");
    expect(line?.rate).toBe(60);
  });

  test("a la tercera visita con él ya es recurrente", () => {
    // Arrange
    paidVisit("apt_ntb_3", 12, "cli_ntb", barber.id);
    paidVisit("apt_ntb_4", 8, "cli_ntb", barber.id);
    const visit = paidVisit("apt_ntb_5", 3, "cli_ntb", barber.id);
    const member = { ...barber, compensation: { ...barber.compensation!, newToBarber: 60 } };
    // Act
    const line = payrollOf(member, [visit], 1, "ma", []).lines.find((item) => item.appointmentId === visit.id);
    // Assert
    expect(line?.rule).toBe("recurring");
  });
});
