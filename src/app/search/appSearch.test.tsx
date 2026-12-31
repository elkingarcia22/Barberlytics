import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "@/mocks/db";
import { ROLE_HOME, buildAccess, type Access } from "@/features/access";
import type { UpcomingAppointments } from "@/features/customers2/api";
import type { BookResponse } from "@/features/customers2/types";
import type { ProductsCatalog } from "@/features/products/types";
import type { ServicesCatalog } from "@/features/services/types";
import { buildSettingsGroups } from "@/features/settings/settingsCatalog";
import type { MembersResponse, TeamRole } from "@/features/team/types";
import type { HelpSearchDoc } from "@/lib/help/types";
import { es as systemEs } from "@/i18n";
import { appEs } from "../i18n";
import { buildAppNavigation } from "../navigation";
import { createAppSearch, isQuestion } from "./appSearch";
import { customerDocs, productDocs, screenDocs, serviceDocs, settingDocs, teamDocs, type SearchContext } from "./appSearchDocs";

const OWNER_TOKEN = "mock-acc_admin-test";
const MESSAGES: Readonly<Record<string, string>> = { ...systemEs, ...appEs };
const t: SearchContext["t"] = (key, params) => Object.entries(params ?? {}).reduce((text, [name, value]) => text.replace(`{${name}}`, String(value)), MESSAGES[key] ?? key);

const helpDoc = (id: string, title: string, text: string): HelpSearchDoc => ({ id, title, description: "", section: "s", sectionTitle: "Guías", keywords: [], headings: [], roles: ["todos"], status: "published", text });
const HELP: readonly HelpSearchDoc[] = [
  ...Array.from({ length: 12 }, (_, index) => helpDoc(`cal-${index}`, `Usar el calendario, parte ${index}`, "Cómo se usa el calendario.")),
  helpDoc("cita", "Agendar una cita", "Cómo agendar una cita para Andrés en el calendario."),
];

function signIn(): void {
  db.reset();
  db.sessions.set(OWNER_TOKEN, "acc_admin");
}

const load = async <T,>(path: string): Promise<T> => (await fetch(`http://localhost/api${path}`, { headers: { authorization: `Bearer ${OWNER_TOKEN}` } })).json() as Promise<T>;

async function searchAs(access: Access) {
  const go = vi.fn();
  const context: SearchContext = { t, access, go, branchName: () => "Centro", formatMoney: (value) => `$${value}`, formatWhen: (iso) => iso.slice(0, 10) };
  const [customers, team, services, products] = await Promise.all([
    load<BookResponse>("/customers-v2"),
    load<MembersResponse>("/team/members?branchId=ma"),
    load<ServicesCatalog>("/services?branchId=ma"),
    load<ProductsCatalog>("/products?branchId=ma"),
  ]);
  const docs = [
    ...screenDocs(buildAppNavigation(t as (key: string) => string, access), context, "/ayuda"),
    ...customerDocs(customers.items, context),
    ...teamDocs(team.items, context),
    ...serviceDocs(services, context),
    ...productDocs(products, context),
    ...settingDocs(buildSettingsGroups(t as (key: string) => string, access), context, () => undefined),
  ];
  const engine = createAppSearch({
    docs,
    help: { docs: HELP, role: "todos", toHit: (doc) => ({ id: `help-${doc.id}`, title: doc.title, onSelect: () => undefined }) },
    labels: { screens: "Pantallas", customers: "Clientes", team: "Equipo", services: "Servicios", products: "Productos", appointments: "Citas", settings: "Configuración", help: "Ayuda" },
  });
  const groupIds = (query: string) => engine.search(query).groups.map((group) => group.id);
  const titles = (query: string, group: string) => engine.search(query).groups.find((item) => item.id === group)?.hits.map((hit) => hit.title) ?? [];
  const first = (query: string) => engine.search(query).groups[0]?.hits[0]?.title;
  return { engine, go, groupIds, titles, first, data: { customers, team, services, products } };
}

const as = (role: TeamRole, previewing = false) => searchAs(buildAccess({ role, previewing }));

describe("la búsqueda de la aplicación", () => {
  beforeEach(signIn);

  test("la pantalla sale antes que los artículos, y de la ayuda solo asoman tres", async () => {
    const { engine, first } = await as("owner");
    expect(first("calendario")).toBe("Calendario");
    const help = engine.search("calendario").groups.at(-1);
    expect(help?.id).toBe("help");
    expect(help?.maxInAll).toBe(3);
    expect(help?.hits.length).toBeLessThanOrEqual(8);
  });

  test("corrige lo mal escrito y lo dice", async () => {
    const { engine, first } = await as("owner");
    expect(first("calendaro")).toBe("Calendario");
    expect(first("trnasacciones")).toBe("Transacciones");
    expect(engine.search("trnasacciones").corrected).toBe("transacciones");
  });

  test.each([
    ["nomina", "Nómina"],
    ["agenda", "Calendario"],
    ["caja", "Transacciones"],
    ["vacaciones", "Ausencias"],
    ["reseñas", "Satisfacción"],
    ["inventario", "Productos"],
    ["cambiar logo", "Identidad de marca"],
    ["propinas", "Propinas"],
    ["ventas", "Transacciones"],
    ["modo oscuro", "Personalización"],
    ["comisiones", "Comisiones"],
  ])("«%s» lleva a %s", async (query, title) => {
    const { first } = await as("owner");
    expect(first(query)).toBe(title);
  });

  test("encuentra a un cliente por su nombre, su celular y su correo, y lo abre", async () => {
    const { engine, titles, go, data } = await as("owner");
    const client = data.customers.items.find((row) => row.phone && row.email)!;
    expect(titles(client.name, "customers")).toContain(client.name);
    expect(titles(client.phone.replace(/\s/g, ""), "customers")).toContain(client.name);
    expect(titles(client.email, "customers")).toContain(client.name);
    engine.find(`customer-${client.id}`)?.onSelect();
    expect(go).toHaveBeenCalledWith(`/clientes/${client.id}`);
  });

  test("buscando a una persona no se cuelan artículos que la usan de ejemplo", async () => {
    const { groupIds, titles } = await as("owner");
    expect(titles("Andrés", "team").some((name) => name.startsWith("Andrés"))).toBe(true);
    expect(groupIds("Andrés")).not.toContain("help");
  });

  test("«barbero andrés» busca solo en el equipo", async () => {
    const { groupIds } = await as("owner");
    expect(groupIds("barbero andrés")[0]).toBe("team");
    expect(groupIds("barbero andrés")).not.toContain("customers");
  });

  test("encuentra servicios y productos por su nombre", async () => {
    const { titles, data } = await as("owner");
    const [service] = data.services.items;
    const [product] = data.products.items;
    expect(titles(service.name, "services")[0]).toBe(service.name);
    expect(titles(product.name, "products")[0]).toBe(product.name);
  });

  test("una categoría abre su catálogo ya filtrado", async () => {
    const { engine, titles, go, data } = await as("owner");
    const category = data.services.categories.find((item) => data.services.items.some((service) => service.categoryId === item.id))!;
    expect(titles(category.name, "services")).toContain(category.name);
    engine.find(`services-category-${category.id}`)?.onSelect();
    expect(go).toHaveBeenCalledWith(`/servicios?categoria=${category.id}`);
  });

  test("en un cliente se ven sus próximas citas y se le agenda sin abrirlo", async () => {
    const { engine, go, data } = await as("owner");
    const upcoming = await load<UpcomingAppointments>("/customers-v2/upcoming");
    const [first] = upcoming.items;
    const [client] = data.customers.items;
    expect(first.appointments.length).toBeGreaterThan(0);
    const context: SearchContext = { t, access: buildAccess({ role: "owner" }), go, branchName: () => "Centro", formatMoney: String, formatWhen: (iso) => iso.slice(0, 10) };
    const doc = customerDocs(data.customers.items, context, upcoming).find((item) => item.id === `customer-${first.clientId}`);
    expect(doc?.hit.snippet).toContain(first.appointments[0].start.slice(0, 10));
    engine.find(`customer-${client.id}`)?.secondaryAction?.onSelect();
    expect(go).toHaveBeenCalledWith(`/calendario?cliente=${client.id}`);
  });

  test("«barba» no trae a los barberos, y «iva» no esconde los impuestos detrás de Iván", async () => {
    const { groupIds, titles } = await as("owner");
    expect(groupIds("barba")).not.toContain("team");
    expect(titles("barba", "screens")).not.toContain("Equipo");
    expect(titles("iva", "settings")).toContain("Impuestos");
    // «barb» está en el dominio del correo de todos: no es motivo para listar al equipo entero.
    expect(groupIds("barb")).not.toContain("team");
  });

  test("a medio escribir ya aparece", async () => {
    const { titles } = await as("owner");
    expect(titles("transac", "screens")).toEqual(["Transacciones"]);
    expect(titles("horario", "screens")).toContain("Horas de trabajo");
  });

  test("una pregunta se marca como pregunta y pone la ayuda delante", async () => {
    const { engine, groupIds } = await as("owner");
    expect(engine.search("cómo agendar una cita").isQuestion).toBe(true);
    expect(groupIds("cómo agendar una cita")[0]).toBe("help");
    expect(engine.search("nómina").isQuestion).toBe(false);
  });

  test("sin nada que coincida no inventa resultados", async () => {
    const { groupIds } = await as("owner");
    expect(groupIds("xqzwv")).toEqual([]);
    expect(groupIds("   ")).toEqual([]);
  });
});

describe("cada rol encuentra solo lo que puede ver", () => {
  beforeEach(signIn);

  test("recepción no encuentra nómina, gastos ni lo que administra el dueño", async () => {
    const { titles, data } = await as("recepcion");
    expect(titles("nomina", "screens")).not.toContain("Nómina");
    expect(titles("gastos", "screens")).toEqual([]);
    expect(titles("impuestos", "settings")).toEqual([]);
    expect(titles(data.customers.items[0].name, "customers")).toContain(data.customers.items[0].name);
  });

  test("el barbero no encuentra catálogo, al dueño ni el celular de un colega", async () => {
    const { titles, data } = await as("barbero-comision");
    expect(titles(data.services.items[0].name, "services")).toEqual([]);
    expect(titles(data.products.items[0].name, "products")).toEqual([]);
    expect(titles("Carolina Vargas", "team")).toEqual([]);
    const colleague = data.team.items.find((member) => member.role === "barbero-renta" && member.phone)!;
    expect(titles(colleague.phone, "team")).toEqual([]);
    expect(titles(colleague.firstName, "team")).toContain(`${colleague.firstName} ${colleague.lastName}`);
  });

  test("mirando como barbero solo salen sus clientes, aunque el servidor conteste con todos", async () => {
    const { titles, data } = await as("barbero-comision", true);
    const memberId = "team-04";
    const isTheirs = (row: BookResponse["items"][number]) => row.preferredBarberId === memberId || row.state.relationship.barberId === memberId;
    const names = data.customers.items.map((row) => row.name);
    const unique = (row: BookResponse["items"][number]) => names.filter((name) => name === row.name).length === 1;
    const own = data.customers.items.find((row) => isTheirs(row) && unique(row))!;
    const foreign = data.customers.items.find((row) => !isTheirs(row) && unique(row))!;
    expect(titles(own.name, "customers")).toContain(own.name);
    expect(titles(foreign.name, "customers")).not.toContain(foreign.name);
  });

  test("cada rol encuentra la pantalla en la que aterriza", async () => {
    for (const role of Object.keys(ROLE_HOME) as TeamRole[]) {
      const { engine, go } = await as(role);
      engine.find(role === "owner" || role === "admin" ? "inicio" : "calendario")?.onSelect();
      expect(go).toHaveBeenCalledWith(ROLE_HOME[role]);
    }
  });
});

describe("qué es una pregunta", () => {
  test.each(["¿cuánto vendí ayer?", "cuanto vendi ayer", "quién no vuelve", "how do I add a client"])("«%s» lo es", (query) => expect(isQuestion(query)).toBe(true));
  test.each(["calendario", "corte clásico", "Quintero", "comisiones"])("«%s» no lo es", (query) => expect(isQuestion(query)).toBe(false));
});

describe("las citas en la búsqueda", () => {
  const labels = { screens: "Pantallas", customers: "Clientes", team: "Equipo", services: "Servicios", products: "Productos", appointments: "Citas", settings: "Configuración", help: "Ayuda" };
  const booked = [{ id: "appointment-1", title: "Marcela Ruiz", onSelect: () => undefined }];
  const appointments = vi.fn((query: string) => (/marcela|fade/i.test(query) ? booked : []));
  const engine = createAppSearch({ docs: [{ id: "customer-1", group: "customers", title: "Marcela Ruiz", person: { name: "Marcela Ruiz" }, hit: { id: "customer-1", title: "Marcela Ruiz", onSelect: () => undefined } }], appointments, labels });

  test("van después de la persona, con su propio grupo", () => {
    expect(engine.search("marcela").groups.map((group) => group.id)).toEqual(["customers", "appointments"]);
    expect(engine.search("fade").groups.map((group) => group.id)).toEqual(["appointments"]);
  });

  test("«cita marcela» son solo sus citas", () => {
    expect(engine.search("cita marcela").groups.map((group) => group.id)).toEqual(["appointments"]);
    expect(appointments).toHaveBeenLastCalledWith("marcela");
  });

  test("una pregunta no busca citas", () => {
    expect(engine.search("¿cuántas veces vino marcela?").groups.some((group) => group.id === "appointments")).toBe(false);
  });
});
