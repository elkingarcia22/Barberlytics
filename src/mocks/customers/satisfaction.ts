import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import { serviceName } from "../booking/logic";
import type { MockRecovery } from "../booking/state";
import type { MockClient } from "../calendar/seed";
import { sampleDataOn } from "../sampleData";
import { forbidden, isBarber, isManager, sessionOf } from "../session";
import { memberName } from "../team/seed";
import { bookClients, ledgerOf, rowOf } from "./book";
import { profileOf } from "./handlers";
import { hashOf, ticketOf } from "./seed";
import type { LedgerVisit } from "./visitLedger";
import { DEFAULT_SURVEY_SETTINGS, surveySettingsSchema, type SurveySettings } from "@/features/customers2/satisfaction/satisfactionTypes";
import { clientRowsOf } from "@/features/customers2/satisfaction/clientSatisfaction";
import type { BookConditionKind, BookExperience, BookStage } from "@/features/customers2/types";
import { mockLatency } from "../latency";

/**
 * Clientes › Satisfacción (docs/API_CONTRACT.md, «Clientes › Satisfacción»): la encuesta que le llega a cada
 * cliente después de su visita —estrellas, si nos recomendaría y un comentario— y lo que hizo la barbería con las
 * malas. La encuesta y la invitación a dejar la reseña pública salen a todos por igual: no se le pregunta antes
 * a nadie si está contento (reglas de Google y de la FTC).
 *
 * Las respuestas reales son las reseñas que dejaron los clientes desde «Mis citas» (`db.booking.reviews`). Mientras
 * no haya ninguna, la demo muestra respuestas de ejemplo sacadas de las visitas de cada cliente, marcadas `sample`
 * y nunca junto a las reales (igual que las reseñas de los barberos, ver booking/reviews.ts).
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const WINDOW_DAYS = 180;
/** Una mala de hace más de esto ya la atendió alguien en la demo. */
const HANDLED_AFTER_DAYS = 21;

type Tone = "good" | "bad";
type Theme = "result" | "treatment" | "punctuality" | "wait" | "price" | "cleanliness" | "ambience";
interface ThemeMention {
  id: Theme;
  tone: Tone;
}

/** Lo que escriben, por tema y tono: de aquí salen los comentarios de ejemplo. */
const COMMENTS: Readonly<Record<Tone, Partial<Record<Theme, readonly string[]>>>> = {
  good: {
    result: ["El fade quedó limpio, exacto a lo que pedí.", "La barba quedó perfecta, muy buen perfilado.", "Me explicó qué corte me favorecía y acertó."],
    treatment: ["Muy amable y atento todo el tiempo.", "Paciente con mi hijo, lo dejó feliz.", "Se nota que le gusta lo que hace."],
    punctuality: ["Me atendieron a la hora exacta.", "Puntual, entré y salí en lo que dijeron."],
    ambience: ["Buen ambiente, buena música y café.", "El lugar es muy agradable."],
    cleanliness: ["Todo muy limpio y ordenado."],
    price: ["Buen precio para la calidad."],
  },
  bad: {
    wait: ["Esperé casi 30 minutos aunque tenía cita.", "Llegué a tiempo y me hicieron esperar.", "Demoraron mucho en atenderme."],
    result: ["El degradado quedó disparejo atrás.", "Me cortaron más de lo que pedí.", "La barba quedó torcida."],
    treatment: ["Estaba con el celular mientras me cortaba.", "No me preguntó cómo lo quería."],
    price: ["Me cobraron más de lo que decía la reserva.", "Un poco caro para lo que es."],
    cleanliness: ["La silla tenía pelo de otro cliente."],
    punctuality: ["Me cambiaron la hora sin avisar."],
  },
};

/** Las palabras con que el servidor reconoce un tema en un comentario real. */
const THEME_WORDS: Readonly<Record<Theme, RegExp>> = {
  wait: /esper|demor|tard/i,
  punctuality: /puntual|a tiempo|a la hora|hora exacta/i,
  result: /corte|fade|degrad|barba|perfil|qued/i,
  treatment: /amable|atent|trato|pacien|grosero|celular/i,
  price: /precio|caro|cobr|barato/i,
  cleanliness: /limpi|sucio|pelo de otro/i,
  ambience: /ambiente|m[uú]sica|lugar|caf[eé]/i,
};
const BAD_WORDS = /no |mal|esper|demor|tard|disparej|torcid|caro|sucio|cobraron más|grosero|celular|más de lo que/i;

/** Qué tan seguido sale cada tema: el corte y el trato es de lo que más se habla; la limpieza o el ambiente, poco. */
const WEIGHTED: Readonly<Record<Tone, readonly Theme[]>> = {
  good: ["result", "result", "result", "result", "treatment", "treatment", "treatment", "punctuality", "punctuality", "ambience", "cleanliness", "price"],
  bad: ["wait", "wait", "wait", "wait", "result", "result", "result", "treatment", "treatment", "price", "price", "cleanliness", "punctuality"],
};

const pick = <T>(list: readonly T[], seed: number): T => list[seed % list.length];

/** El tema que menciona un comentario real y en qué tono, por sus palabras. */
export function themesOfComment(comment: string, rating: number): ThemeMention[] {
  if (comment.trim() === "") return [];
  return (Object.keys(THEME_WORDS) as Theme[]).filter((id) => THEME_WORDS[id].test(comment)).map((id) => ({ id, tone: rating <= 3 || BAD_WORDS.test(comment) ? "bad" : "good" }));
}

/** Pide atención según lo que dice la configuración: pocas estrellas o, si se pregunta, una recomendación de 0 a 6. */
const isLow = (rating: number, nps: number | null): boolean => {
  const settings = surveySettings();
  return rating <= settings.lowRating || (settings.askNps && nps !== null && nps <= 6);
};

export const surveySettings = (): SurveySettings => db.booking.surveySettings ?? DEFAULT_SURVEY_SETTINGS;

function ratingOfSeed(seed: number): number {
  const roll = seed % 100;
  if (roll < 60) return 5;
  if (roll < 82) return 4;
  if (roll < 90) return 3;
  return roll < 96 ? 2 : 1;
}

/**
 * Las estrellas de una visita según el carácter del cliente con la barbería (siempre el mismo para él): casi todos
 * contentos; unos van a mejor y otros a peor a lo largo del plazo, y unos pocos son de altibajos. Así cada cliente
 * tiene un historial con sentido y se le puede ver la tendencia.
 */
function ratingForVisit(clientId: string, visitId: string, at: number, since: number, now: number): number {
  const kind = hashOf(clientId, 401) % 100;
  const noise = hashOf(visitId, 227);
  if (kind < 66) return ratingOfSeed(noise);
  const progress = Math.min(1, Math.max(0, (at - since) / Math.max(1, now - since)));
  const [start, end, spread] = kind < 79 ? [2.2, 4.8, 1.2] : kind < 91 ? [4.9, 2.2, 1.2] : [3.4, 3.4, 3.2];
  const jitter = ((noise % 100) / 100 - 0.5) * spread;
  return Math.min(5, Math.max(1, Math.round(start + (end - start) * progress + jitter)));
}

/** La recomendación de 0 a 10, cerca de sus estrellas. */
function npsOfSeed(rating: number, seed: number): number {
  const ranges: Readonly<Record<number, readonly [number, number]>> = { 5: [8, 10], 4: [7, 9], 3: [4, 7], 2: [2, 5], 1: [0, 3] };
  const [min, max] = ranges[rating];
  const value = min + (seed % (max - min + 1));
  // Casi todos los de cinco estrellas recomiendan.
  return rating === 5 && seed % 10 > 1 ? Math.max(9, value) : value;
}

function sampleThemes(rating: number, seed: number): { themes: ThemeMention[]; comment: string } {
  if (seed % 100 >= 68) return { themes: [], comment: "" };
  const tone: Tone = rating <= 3 ? "bad" : "good";
  const first = pick(WEIGHTED[tone], seed >>> 4);
  const mentions: ThemeMention[] = [{ id: first, tone }];
  const sentences = [pick(COMMENTS[tone][first] ?? [], seed >>> 7)];
  // Algunos de cuatro estrellas cuentan también lo que no les gustó; algunos de tres, lo que sí.
  const mixed = rating === 4 ? seed % 5 === 0 : rating === 3 ? seed % 3 === 0 : false;
  if (mixed) {
    const otherTone: Tone = tone === "good" ? "bad" : "good";
    const otherPool = (Object.keys(COMMENTS[otherTone]) as Theme[]).filter((id) => id !== first);
    const second = pick(otherPool, seed >>> 9);
    mentions.push({ id: second, tone: otherTone });
    sentences.push(pick(COMMENTS[otherTone][second] ?? [], seed >>> 11));
  }
  return { themes: mentions, comment: sentences.join(" ") };
}

const recoveries = (): Record<string, MockRecovery> => db.booking.recoveries ?? {};

/** Lo que se hizo con una mala: lo guardado o, en la demo, lo que ya se habría hecho según lo vieja que es. */
function recoveryOf(id: string, low: boolean, answeredAt: number, now: Date, seed: number, sample: boolean): MockRecovery | null {
  if (!low) return null;
  const saved = recoveries()[id];
  if (saved) return saved;
  if (!sample) return { status: "open", note: null, by: null, at: null };
  const age = (now.getTime() - answeredAt) / DAY_MS;
  const handledAt = new Date(answeredAt + (4 + (seed % 20)) * HOUR_MS).toISOString();
  if (age > HANDLED_AFTER_DAYS) return seed % 5 < 3 ? { status: "resolved", note: "Lo llamamos y volvió con una cortesía.", by: "Carolina Vargas", at: handledAt } : { status: "contacted", note: "Le escribimos por WhatsApp.", by: "Lucía Bernal", at: handledAt };
  return seed % 10 < 8 ? { status: "open", note: null, by: null, at: null } : { status: "contacted", note: "Le escribimos por WhatsApp.", by: "Lucía Bernal", at: handledAt };
}

const barberNameOf = (id: string | null): string => {
  const member = db.team.members.find((item) => item.id === id);
  return member ? memberName(member) : "—";
};

interface Response {
  /** Su etapa y ritmo de hoy; solo los pone el informe (`withClientState`). */
  client?: { stage: BookStage; condition: BookConditionKind | null } | null;
  id: string;
  clientId: string;
  clientName: string;
  avatarUrl: string | null;
  phone: string;
  visitAt: string;
  answeredAt: string;
  barberId: string | null;
  barberName: string;
  branchId: string;
  service: string;
  total: number;
  rating: number;
  nps: number | null;
  comment: string;
  themes: ThemeMention[];
  channel: "whatsapp" | "email" | "booking";
  publicReview: boolean;
  recovery: MockRecovery | null;
  sample?: boolean;
}

interface Sent {
  at: string;
  branchId: string;
}

const CHANNELS = ["whatsapp", "whatsapp", "whatsapp", "whatsapp", "whatsapp", "whatsapp", "whatsapp", "email", "email", "booking"] as const;

/** Las de ejemplo: una por visita cobrada en el plazo, para los que contestaron la encuesta. */
function sampleOf(client: MockClient, visits: readonly LedgerVisit[], now: Date, since: number): { items: Response[]; sent: Sent[] } {
  const items: Response[] = [];
  const sent: Sent[] = [];
  for (const visit of visits) {
    const at = Date.parse(visit.start);
    if (visit.imported || visit.status !== "completed" || at < since || at > now.getTime()) continue;
    const seed = hashOf(visit.id, 211);
    if (!client.phone || seed % 100 >= 92) continue;
    const sentAt = at + 2 * HOUR_MS;
    if (sentAt > now.getTime()) continue;
    const branchId = visit.branchId ?? profileOf(client).branchId;
    sent.push({ at: new Date(sentAt).toISOString(), branchId });
    if (hashOf(visit.id, 223) % 100 >= 44) continue;
    const answeredAt = Math.min(now.getTime() - HOUR_MS, sentAt + (1 + (seed % 30)) * HOUR_MS);
    const rating = ratingForVisit(client.id, visit.id, at, since, now.getTime());
    const channel = pick(CHANNELS, hashOf(visit.id, 229));
    const nps = channel === "booking" ? null : npsOfSeed(rating, hashOf(visit.id, 233));
    const { themes, comment } = sampleThemes(rating, hashOf(visit.id, 239));
    const id = `sat_${visit.id}`;
    const publicRoll = hashOf(visit.id, 241) % 100;
    items.push({
      id,
      clientId: client.id,
      clientName: client.name,
      avatarUrl: client.avatarUrl ?? null,
      phone: client.phone,
      visitAt: visit.start,
      answeredAt: new Date(answeredAt).toISOString(),
      barberId: visit.barberId,
      barberName: barberNameOf(visit.barberId),
      branchId,
      service: visit.service,
      total: visit.total,
      rating,
      nps,
      comment,
      themes,
      channel,
      publicReview: rating >= 4 ? publicRoll < 38 : publicRoll < 5,
      recovery: recoveryOf(id, isLow(rating, nps), answeredAt, now, seed, true),
      sample: true,
    });
  }
  return { items, sent };
}

/** Las reales: las reseñas que dejaron los clientes de una cita suya. */
function realOf(now: Date, since: number): { items: Response[]; sent: Sent[] } {
  const items = (db.booking.reviews ?? []).flatMap((review): Response[] => {
    if (review.sample || !review.clientId || !review.appointmentId || Date.parse(review.createdAt) < since) return [];
    const client = db.calendar.clients.find((item) => item.id === review.clientId);
    const appointment = db.calendar.appointments.find((item) => item.id === review.appointmentId);
    if (!client || !appointment) return [];
    const id = `sat_${review.id}`;
    return [
      {
        id,
        clientId: client.id,
        clientName: client.name,
        avatarUrl: client.avatarUrl ?? null,
        phone: client.phone,
        visitAt: appointment.start,
        answeredAt: review.createdAt,
        barberId: review.barberId,
        barberName: barberNameOf(review.barberId),
        branchId: appointment.branchId,
        service: appointment.serviceIds[0] ? serviceName(appointment.serviceIds[0]) : "—",
        total: ticketOf(client),
        rating: review.rating,
        nps: null,
        comment: review.comment,
        themes: themesOfComment(review.comment, review.rating),
        channel: "booking",
        publicReview: false,
        recovery: recoveryOf(id, isLow(review.rating, null), Date.parse(review.createdAt), now, 0, false),
      },
    ];
  });
  const sent = (db.booking.outbox ?? []).flatMap((item): Sent[] => {
    if (item.kind !== "reviewRequest" || item.status === "cancelled" || Date.parse(item.sendAt) < since || Date.parse(item.sendAt) > now.getTime()) return [];
    const appointment = db.calendar.appointments.find((candidate) => candidate.id === item.appointmentId);
    return appointment ? [{ at: item.sendAt, branchId: appointment.branchId }] : [];
  });
  return { items, sent };
}

/** Todo el plazo: las reales si hay alguna; si no, en la demo, las de ejemplo. */
export function satisfactionReport(now = new Date()): { sample: boolean; items: Response[]; sent: Sent[] } {
  const since = now.getTime() - WINDOW_DAYS * DAY_MS;
  const real = realOf(now, since);
  if (real.items.length > 0 || !sampleDataOn()) return { sample: false, items: sortNewest(real.items), sent: real.sent };
  const parts = bookClients().map((client) => sampleOf(client, ledgerOf(client, now), now, since));
  return { sample: true, items: sortNewest(parts.flatMap((part) => part.items)), sent: parts.flatMap((part) => part.sent) };
}

/**
 * Cómo vive sus visitas cada cliente, para la lista de Clientes: la misma cuenta que Satisfacción (ponderado,
 * tendencia) y cuántas malas siguen sin resolver. `barberId`: solo lo que dijeron de ese barbero.
 */
export function experienceIndex(now: Date, barberId: string | null): Map<string, BookExperience> {
  const items = satisfactionReport(now).items.filter((item) => barberId === null || item.barberId === barberId);
  return new Map(
    clientRowsOf(items, now).map((row) => [
      row.clientId,
      { weighted: row.weighted, trend: row.trend, count: row.count, unresolved: row.responses.filter((item) => item.recovery !== null && item.recovery.status !== "resolved").length },
    ]),
  );
}

/** Cada respuesta con su cliente de hoy (etapa y ritmo), para cruzar Satisfacción con Clientes. */
function withClientState(items: readonly Response[], now: Date): Response[] {
  const clients = new Map(bookClients().map((client) => [client.id, client]));
  const states = new Map<string, Response["client"]>();
  const stateOf = (clientId: string): Response["client"] => {
    if (states.has(clientId)) return states.get(clientId) ?? null;
    const client = clients.get(clientId);
    const state = client ? rowOf(client, ledgerOf(client, now), now).state : null;
    const value = state ? { stage: state.stage, condition: state.condition?.kind ?? null } : null;
    states.set(clientId, value);
    return value;
  };
  return items.map((item) => ({ ...item, client: stateOf(item.clientId) }));
}

const sortNewest = (items: Response[]): Response[] => [...items].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt));

const STATUSES: ReadonlySet<string> = new Set(["open", "contacted", "resolved"]);
const MAX_NOTE = 500;

export const satisfactionHandlers = [
  http.get(`${BASE}/customers-v2/satisfaction`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    const now = new Date();
    const report = satisfactionReport(now);
    // El barbero ve solo lo que dijeron de él.
    const items = isBarber(session) ? report.items.filter((item) => item.barberId === session.memberId) : report.items;
    return HttpResponse.json({ ...report, items: withClientState(items, now) });
  }),

  // Lo que calificó un cliente, para su ficha: las mismas respuestas del informe, solo las suyas.
  http.get(`${BASE}/customers-v2/:id/satisfaction`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    const id = String(params.id);
    const report = satisfactionReport();
    // El barbero ve solo lo que dijeron de él, como en el informe.
    const items = report.items.filter((item) => item.clientId === id && (!isBarber(session) || item.barberId === session.memberId));
    return HttpResponse.json({ sample: report.sample, items });
  }),

  http.get(`${BASE}/customers-v2/satisfaction/settings`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    if (!isManager(session)) return forbidden("La encuesta la configuran el dueño y el administrador.");
    return HttpResponse.json(surveySettings());
  }),

  http.put(`${BASE}/customers-v2/satisfaction/settings`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    if (!isManager(session)) return forbidden("La encuesta la configuran el dueño y el administrador.");
    const parsed = surveySettingsSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return HttpResponse.json({ code: "validation", message: parsed.error.issues[0]?.message ?? "Revisa la configuración." }, { status: 422 });
    // El enlace de la encuesta tiene que ir en el mensaje: sin él no hay cómo contestar.
    if (!parsed.data.message.includes("{enlace}")) return HttpResponse.json({ code: "validation", message: "El mensaje necesita {enlace} para que puedan contestar." }, { status: 422 });
    db.booking.surveySettings = parsed.data;
    return HttpResponse.json(parsed.data);
  }),

  http.patch(`${BASE}/customers-v2/satisfaction/:id/recovery`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    if (isBarber(session)) return forbidden("Las respuestas malas las atiende el dueño o recepción.");
    const body = (await request.json().catch(() => null)) as { status?: unknown; note?: unknown } | null;
    if (!body || typeof body.status !== "string" || !STATUSES.has(body.status)) return HttpResponse.json({ code: "validation", message: "Estado no válido." }, { status: 422 });
    const note = typeof body.note === "string" ? body.note.trim().slice(0, MAX_NOTE) : "";
    const id = String(params.id);
    const target = satisfactionReport().items.find((item) => item.id === id);
    if (!target || target.recovery === null) return HttpResponse.json({ code: "not_found", message: "Esa respuesta no existe o no pide atención." }, { status: 404 });
    const recovery: MockRecovery = body.status === "open" ? { status: "open", note: null, by: null, at: null } : { status: body.status as MockRecovery["status"], note: note || target.recovery.note, by: session.account.user.name, at: new Date().toISOString() };
    db.booking.recoveries = { ...recoveries(), [id]: recovery };
    return HttpResponse.json({ recovery });
  }),
];
