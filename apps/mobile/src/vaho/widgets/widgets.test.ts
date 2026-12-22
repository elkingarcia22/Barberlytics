import { agendaAt, agendaTimeline, signedOutAgenda, type AgendaVisit } from "./agendaModel";
import { visitNotice, visitProps } from "./visitModel";

const at = (hours: number, minutes = 0, day = 22) => new Date(2026, 11, day, hours, minutes);
const visit = (id: string, startsAt: Date, clientName: string): AgendaVisit => ({ id, startsAt, endsAt: startsAt, clientName, service: "Corte" });
const source = { branchName: "Centro", accent: "#000", visits: [visit("2", at(11, 30), "Camilo Restrepo"), visit("1", at(10), "Andrés Gómez"), visit("3", at(9, 0, 23), "Hernán Moreno")] };

test("la próxima es la primera de hoy que no ha empezado, solo con el nombre de pila", () => {
  expect(agendaAt(source, at(9))).toMatchObject({ next: { time: "10:00", client: "Andrés" }, summary: "Y 1 más hoy" });
  expect(agendaAt(source, at(10))).toMatchObject({ next: { client: "Camilo" }, summary: "Es la última de hoy" });
  expect(agendaAt(source, at(12))).toMatchObject({ next: undefined, summary: "No te quedan citas hoy" });
  expect(agendaAt({ ...source, visits: [] }, at(12)).summary).toBe("Hoy no tienes citas");
});

test("el día avanza solo al empezar cada cita y a medianoche pasa al siguiente", () => {
  const timeline = agendaTimeline(source, at(9));
  expect(timeline.map(({ date }) => date)).toEqual([at(9), at(10), at(11, 30), at(0, 0, 23)]);
  expect(timeline.map(({ props }) => props.next?.client)).toEqual(["Andrés", "Camilo", undefined, "Hernán"]);
  expect(timeline.every(({ props }) => props.updatedAt === "9:00")).toBe(true);
});

test("sin sesión no queda el nombre de nadie", () => {
  expect(signedOutAgenda("#000").next).toBeUndefined();
});

test("la cita en curso lleva números, no fechas, y dice la que sigue", () => {
  const live = { id: "1", clientName: "Andrés Gómez", service: "Corte", startsAt: at(10), endsAt: at(10, 45), next: { startsAt: at(11, 30), clientName: "Camilo Restrepo" } };
  const props = visitProps(live, "#000");
  expect(JSON.parse(JSON.stringify(props))).toEqual(props);
  expect(props.next).toBe("Camilo a las 11:30");
  expect(visitNotice(live)).toEqual({ title: "Andrés, hasta las 10:45", body: "Corte. Sigue Camilo a las 11:30." });
  expect(visitNotice(live, true).title).toBe("Andrés: listo para cobrar");
});
