import { delay, http, HttpResponse } from "msw";
import { mockLatency } from "../latency";
import { consentCountryOf } from "@/features/legal/consent";
import { sessionOf, unauthorized } from "../session";
import { branchCountry } from "../settings/branchRules";

/**
 * Las listas que se eligen al llenar la ficha: las habilidades, y los bancos y
 * documentos del país de la sucursal (docs/API_CONTRACT.md, «Equipo»).
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);

export const SKILLS: readonly { name: string; nameEn: string }[] = [
  { name: "Corte clásico", nameEn: "Classic cut" },
  { name: "Corte niño", nameEn: "Kids' cut" },
  { name: "Fade", nameEn: "Fade" },
  { name: "Diseño", nameEn: "Hair design" },
  { name: "Barba", nameEn: "Beard" },
  { name: "Barba a navaja", nameEn: "Straight razor shave" },
  { name: "Color", nameEn: "Color" },
  { name: "Tratamientos", nameEn: "Treatments" },
];

/** Donde aún no hay lista (México y otros), la respuesta va vacía y el banco se escribe. */
const BANKS: Readonly<Record<string, readonly string[]>> = {
  US: ["Bank of America", "Capital One", "Chase", "Citibank", "Citizens Bank", "PNC Bank", "TD Bank", "Truist", "U.S. Bank", "Wells Fargo"],
  CO: ["Banco Agrario", "Banco Caja Social", "Banco de Bogotá", "Banco de Occidente", "Banco Popular", "Bancolombia", "BBVA Colombia", "Davivienda", "Nequi", "Scotiabank Colpatria"],
};

const COLOMBIAN_DOCUMENTS: readonly { code: string; name: string }[] = [
  { code: "CC", name: "Cédula de ciudadanía" },
  { code: "CE", name: "Cédula de extranjería" },
  { code: "NIT", name: "NIT" },
  { code: "PA", name: "Pasaporte" },
];

export const bankOptionHandlers = [
  http.get(`${BASE}/team/skills`, async ({ request }) => {
    await delay(LATENCY_MS);
    return sessionOf(request) ? HttpResponse.json({ items: SKILLS }) : unauthorized();
  }),

  http.get(`${BASE}/team/bank-options`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!sessionOf(request)) return unauthorized();
    const country = consentCountryOf(branchCountry(new URL(request.url).searchParams.get("branchId") ?? "ma"));
    return HttpResponse.json({ country, banks: BANKS[country] ?? [], documentTypes: country === "CO" ? COLOMBIAN_DOCUMENTS : [] });
  }),
];
