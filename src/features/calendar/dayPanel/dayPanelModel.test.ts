import { describe, expect, it } from "vitest";
import type { Absence } from "@/features/team/absenceTypes";
import { absencesOn, arrangeClients, clientsOf } from "./dayPanelModel";
import type { Appointment } from "../types";

const at = (id: string, clientId: string, start: string, status: Appointment["status"] = "scheduled") => ({ id, clientId, start, status }) as Appointment;

describe("clientsOf", () => {
  it("cuenta a cada cliente una vez, con su primera cita del día", () => {
    const clients = clientsOf([at("b", "c1", "2026-10-19T15:00"), at("a", "c1", "2026-10-19T09:00"), at("c", "c2", "2026-10-19T10:00")]);
    expect(clients.map((item) => [item.clientId, item.first.id, item.count])).toEqual([
      ["c1", "a", 2],
      ["c2", "c", 1],
    ]);
  });

  it("deja fuera las canceladas y las de quien no vino", () => {
    expect(clientsOf([at("a", "c1", "2026-10-19T09:00", "cancelled"), at("b", "c2", "2026-10-19T10:00", "no_show")])).toEqual([]);
  });
});

describe("arrangeClients", () => {
  const clients = [{ client: { name: "Zoe", type: "vip" } }, { client: { name: "álvaro", type: "new" } }, { client: { name: "Bruno", type: "vip" } }] as const;
  const names = (type: Parameters<typeof arrangeClients>[1], order: Parameters<typeof arrangeClients>[2]) => arrangeClients(clients, type, order).map((item) => item.client.name);

  it("por llegada deja el orden que traía", () => expect(names("all", "arrival")).toEqual(["Zoe", "álvaro", "Bruno"]));
  it("ordena por nombre en los dos sentidos, sin que la tilde ni la minúscula lo cambien", () => {
    expect(names("all", "az")).toEqual(["álvaro", "Bruno", "Zoe"]);
    expect(names("all", "za")).toEqual(["Zoe", "Bruno", "álvaro"]);
  });
  it("deja solo un tipo de cliente", () => expect(names("vip", "az")).toEqual(["Bruno", "Zoe"]));
});

describe("absencesOn", () => {
  const off = (id: string, memberId: string, startDate: string, endDate: string, status: Absence["status"] = "approved") => ({ id, memberId, startDate, endDate, status }) as Absence;
  const all = [off("a", "m1", "2026-12-20", "2026-12-24"), off("b", "m2", "2026-12-24", "2026-12-24", "pending"), off("c", "m2", "2026-12-24", "2026-12-24", "rejected"), off("d", "m1", "2026-12-25", "2026-12-26")];

  it("cuenta las de ese día, también las que esperan respuesta, y no las rechazadas", () => {
    expect(absencesOn(all, "2026-12-24", null).map(({ id }) => id)).toEqual(["a", "b"]);
  });

  it("a un barbero no le enseña las de sus compañeros", () => {
    expect(absencesOn(all, "2026-12-24", "m2").map(({ id }) => id)).toEqual(["b"]);
  });
});
