import { delay, http, HttpResponse } from "msw";
import { PHONE_COUNTRIES } from "@/components/forms/phoneCountries";
import { mockLatency } from "./latency";
import { sessionOf } from "./session";

/**
 * Países, estados y ciudades para los datos de contacto (docs/API_CONTRACT.md, «Lugares»). El catálogo completo lo
 * tiene el servidor; aquí van los países del producto, los estados de cuatro y las ciudades grandes de algunos
 * estados. De lo que no hay lista se responde vacío y el formulario lo deja escribir.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(150);

const list = (names: string): readonly string[] => names.split("|");

const STATES: Readonly<Record<string, readonly string[]>> = {
  "Estados Unidos": list(
    "Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|Washington, D.C.|West Virginia|Wisconsin|Wyoming"
  ),
  Colombia: list(
    "Amazonas|Antioquia|Arauca|Atlántico|Bogotá, D.C.|Bolívar|Boyacá|Caldas|Caquetá|Casanare|Cauca|Cesar|Chocó|Córdoba|Cundinamarca|Guainía|Guaviare|Huila|La Guajira|Magdalena|Meta|Nariño|Norte de Santander|Putumayo|Quindío|Risaralda|San Andrés y Providencia|Santander|Sucre|Tolima|Valle del Cauca|Vaupés|Vichada"
  ),
  Venezuela: list(
    "Amazonas|Anzoátegui|Apure|Aragua|Barinas|Bolívar|Carabobo|Cojedes|Delta Amacuro|Distrito Capital|Falcón|Guárico|La Guaira|Lara|Mérida|Miranda|Monagas|Nueva Esparta|Portuguesa|Sucre|Táchira|Trujillo|Yaracuy|Zulia"
  ),
  México: list(
    "Aguascalientes|Baja California|Baja California Sur|Campeche|Chiapas|Chihuahua|Ciudad de México|Coahuila|Colima|Durango|Estado de México|Guanajuato|Guerrero|Hidalgo|Jalisco|Michoacán|Morelos|Nayarit|Nuevo León|Oaxaca|Puebla|Querétaro|Quintana Roo|San Luis Potosí|Sinaloa|Sonora|Tabasco|Tamaulipas|Tlaxcala|Veracruz|Yucatán|Zacatecas"
  ),
};

/** Por «país/estado». */
const CITIES: Readonly<Record<string, readonly string[]>> = {
  "Estados Unidos/Massachusetts": list("Boston|Brockton|Brookline|Cambridge|Chelsea|Everett|Fall River|Framingham|Lawrence|Lowell|Lynn|Malden|Medford|New Bedford|Newton|Quincy|Revere|Somerville|Springfield|Waltham|Worcester"),
  "Estados Unidos/North Carolina": list("Asheville|Cary|Charlotte|Concord|Durham|Fayetteville|Gastonia|Greensboro|High Point|Raleigh|Wilmington|Winston-Salem"),
  "Estados Unidos/Rhode Island": list("Central Falls|Cranston|East Providence|Newport|Pawtucket|Providence|Warwick|Woonsocket"),
  "Estados Unidos/Utah": list("Layton|Ogden|Orem|Provo|Salt Lake City|Sandy|St. George|West Jordan|West Valley City"),
  "Estados Unidos/Florida": list("Fort Lauderdale|Hialeah|Jacksonville|Kissimmee|Miami|Orlando|St. Petersburg|Tallahassee|Tampa"),
  "Estados Unidos/New York": list("Albany|Buffalo|New Rochelle|New York|Rochester|Syracuse|Yonkers"),
  "Estados Unidos/Texas": list("Arlington|Austin|Corpus Christi|Dallas|El Paso|Fort Worth|Houston|Laredo|San Antonio"),
  "Colombia/Bogotá, D.C.": list("Bogotá"),
  "Colombia/Antioquia": list("Apartadó|Bello|Envigado|Itagüí|Medellín|Rionegro|Sabaneta"),
  "Colombia/Atlántico": list("Barranquilla|Malambo|Puerto Colombia|Soledad"),
  "Colombia/Cundinamarca": list("Cajicá|Chía|Facatativá|Fusagasugá|Girardot|Soacha|Zipaquirá"),
  "Colombia/Santander": list("Barrancabermeja|Bucaramanga|Floridablanca|Girón|Piedecuesta"),
  "Colombia/Valle del Cauca": list("Buenaventura|Cali|Jamundí|Palmira|Tuluá|Yumbo"),
  "Venezuela/Distrito Capital": list("Caracas"),
  "Venezuela/Zulia": list("Cabimas|Ciudad Ojeda|Maracaibo|San Francisco"),
  "Venezuela/Carabobo": list("Guacara|Naguanagua|Puerto Cabello|San Diego|Valencia"),
  "México/Ciudad de México": list("Ciudad de México"),
  "México/Jalisco": list("Guadalajara|Puerto Vallarta|Tlaquepaque|Tonalá|Zapopan"),
  "México/Nuevo León": list("Apodaca|Guadalupe|Monterrey|San Nicolás de los Garza|San Pedro Garza García"),
};

const COUNTRIES: readonly string[] = [...PHONE_COUNTRIES].map((country) => country.name).sort((a, b) => a.localeCompare(b, "es"));

export const placesHandlers = [
  /* Sin `country`, los países; con él, sus estados; con `state` también, sus ciudades. */
  http.get(`${BASE}/places`, async ({ request }) => {
    await delay(LATENCY_MS);
    if (!sessionOf(request)) return HttpResponse.json({ code: "unauthorized", message: "Tu sesión expiró." }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const state = searchParams.get("state");
    const items = !country ? COUNTRIES : !state ? STATES[country] : CITIES[`${country}/${state}`];
    return HttpResponse.json({ items: items ?? [] });
  }),
];
