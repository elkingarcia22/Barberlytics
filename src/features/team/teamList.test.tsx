import * as React from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { appEs } from "@/app/i18n/es";
import { AccessProvider, buildAccess } from "@/features/access";
import { db } from "@/mocks/db";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { LevelsPage } from "./LevelsPage";
import { TeamHomePage } from "./TeamHomePage";
import { TEAM_MEMBERS } from "./teamHome";
import { NO_LEVEL, countByLevel, nextTeamSort, sortTeam, teamListRows, type TeamListRow, type TeamSortContext } from "./teamList";
import type { TeamMember, TeamRole } from "./types";

/* jsdom no tiene canvas: el lienzo de ECharts se sustituye por un hueco. */
vi.mock("@/components/charts/EChart", () => ({
  EChart: ({ height }: { height?: number | string }) => <div data-testid="echart" style={{ height }} />,
}));

const TOKEN = "mock-acc_admin-test";
/** La portada calcula 90 días de agenda real: con la suite entera cargada tarda. */
const HOME_TIMEOUT = 8_000;
/** Cargar la portada, abrir menús y confirmar: más que los 5 s de una prueba normal. */
const SCREEN_TEST_TIMEOUT = 40_000;

const row = (name: string, patch: Partial<TeamListRow> = {}): TeamListRow => ({ ...TEAM_MEMBERS[0], id: name, name, status: "active", role: "barbero-comision", phone: "", level: null, account: null, ...patch });
const CONTEXT: TeamSortContext = { levels: [{ id: "junior", name: "Junior" }, { id: "master", name: "Master" }], branchName: (id) => id };
const names = (rows: readonly TeamListRow[]) => rows.map((item) => item.name);

describe("el orden de la lista de equipo", () => {
  test("sin columna elegida: activos, invitados e inactivos, por nombre y sin partir por tildes", () => {
    const rows = [row("Zoe"), row("Ana", { status: "inactive" }), row("Álvaro"), row("Beto", { status: "invited" }), row("alberto")];
    expect(names(sortTeam(rows, null, CONTEXT))).toEqual(["alberto", "Álvaro", "Zoe", "Beto", "Ana"]);
  });

  test("lo que no aplica queda al final en los dos sentidos", () => {
    const rows = [row("Sin agenda", { occupancy: null }), row("Poca", { occupancy: 20 }), row("Mucha", { occupancy: 90 })];
    expect(names(sortTeam(rows, { key: "agenda", dir: "desc" }, CONTEXT))).toEqual(["Mucha", "Poca", "Sin agenda"]);
    expect(names(sortTeam(rows, { key: "agenda", dir: "asc" }, CONTEXT))).toEqual(["Poca", "Mucha", "Sin agenda"]);
  });

  test("el nivel ordena como están los niveles, no por letra, y sin nivel va al final", () => {
    const rows = [row("A", { level: NO_LEVEL }), row("B", { level: "master" }), row("C", { level: "junior" })];
    expect(names(sortTeam(rows, { key: "level", dir: "asc" }, CONTEXT))).toEqual(["C", "B", "A"]);
  });

  test("el primer clic usa la dirección natural y el segundo la invierte", () => {
    expect(nextTeamSort(null, "person")).toEqual({ key: "person", dir: "asc" });
    expect(nextTeamSort(null, "services")).toEqual({ key: "services", dir: "desc" });
    expect(nextTeamSort({ key: "services", dir: "desc" }, "services")).toEqual({ key: "services", dir: "asc" });
  });
});

test("cada fila toma de su ficha el nivel, el celular y la cuenta; sin ficha no falla", () => {
  const renter = TEAM_MEMBERS.find((item) => item.role === "barbero-renta")!;
  const owner = TEAM_MEMBERS.find((item) => item.role === "owner")!;
  const members = [
    { id: renter.id, role: renter.role, isAlsoBarber: false, phone: "+57300", levelId: null, payments: { accountNumber: "•••• 8901" } },
    { id: owner.id, role: owner.role, isAlsoBarber: false, phone: "+57301", levelId: null, payments: null },
  ] as unknown as TeamMember[];
  const rows = teamListRows([renter, owner], members);
  expect(rows[0]).toMatchObject({ phone: "+57300", level: NO_LEVEL, account: "•••• 8901" });
  expect(rows[1]).toMatchObject({ level: null, account: null });
  expect(countByLevel(rows)).toEqual(new Map([[NO_LEVEL, 1]]));
  expect(teamListRows([renter], [])[0]).toMatchObject({ phone: "", level: null, account: "" });
});

function renderAs(role: TeamRole, ui: React.ReactElement) {
  db.sessions.set(TOKEN, "acc_admin");
  return renderWithProviders(<AccessProvider value={buildAccess({ role })}>{ui}</AccessProvider>, { token: TOKEN });
}

describe("la lista de equipo en pantalla", { timeout: SCREEN_TEST_TIMEOUT }, () => {
  beforeEach(() => {
    // jsdom no lo trae, y la lista lo usa para cargar más filas al bajar.
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    localStorage.clear();
    db.reset();
  });
  afterEach(() => vi.unstubAllGlobals());

  const personRow = async (name: string) => (await screen.findByRole("link", { name }, { timeout: HOME_TIMEOUT })).closest("tr")!;

  test("el encabezado de nivel filtra y «Limpiar filtros» devuelve a todos", async () => {
    const user = userEvent.setup();
    renderAs("owner", <TeamHomePage />);
    await personRow("Andrés Beltrán");
    const member = db.team.members.find((item) => item.id === "team-04")!;
    const level = db.team.levels.find((item) => item.id === member.levelId)!;
    await user.click(await screen.findByRole("button", { name: "Filtrar por Nivel" }));
    await user.click(await screen.findByRole("menuitemradio", { name: new RegExp(`^${level.name} \\(`) }));
    await waitFor(() => expect(screen.queryByRole("link", { name: "Carolina Vargas" })).toBeNull());
    expect(await personRow("Andrés Beltrán")).toHaveTextContent(level.name);
    await user.click(screen.getByRole("button", { name: "Filtrar por Nivel" }));
    await user.click(await screen.findByRole("menuitem", { name: /^Limpiar filtros/ }));
    expect(await personRow("Carolina Vargas")).toBeInTheDocument();
  });

  test("se desactiva y se vuelve a activar desde la fila, siempre con confirmación", async () => {
    db.team.members = db.team.members.map((item) => (item.id === "team-04" ? { ...item, status: "inactive" } : item));
    const user = userEvent.setup();
    renderAs("owner", <TeamHomePage />);
    // Los inactivos van al final, en la segunda página: se busca.
    await personRow("Carolina Vargas");
    await user.type(screen.getByRole("searchbox", { name: appEs["team.searchPlaceholder"] }), "Andrés Beltrán");
    const target = await personRow("Andrés Beltrán");
    await user.click(within(target).getByRole("button", { name: /Acciones/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Activar" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("¿Activar a Andrés Beltrán?");
    expect(db.team.members.find((item) => item.id === "team-04")?.status).toBe("inactive");
    await user.click(within(dialog).getByRole("button", { name: "Activar" }));
    await waitFor(() => expect(db.team.members.find((item) => item.id === "team-04")?.status).toBe("active"));
  });

  test("la cuenta solo sale con «Barbero en renta» puesto", async () => {
    const user = userEvent.setup();
    renderAs("owner", <TeamHomePage />);
    await personRow("Andrés Beltrán");
    expect(screen.queryByRole("columnheader", { name: /Cuenta/ })).toBeNull();
    await user.click(within(screen.getByRole("radiogroup", { name: appEs["team.rolesAria"] })).getByRole("radio", { name: /enta/ }));
    expect(await screen.findByRole("columnheader", { name: /Cuenta/ })).toBeInTheDocument();
  });

  test("un rol sin nadie ofrece crear a quien puede, y a quien no puede no", async () => {
    db.team.members = db.team.members.filter((item) => item.role !== "barbero-renta");
    const user = userEvent.setup();
    const pickRent = async () => {
      await personRow("Andrés Beltrán");
      await user.click(within(screen.getByRole("radiogroup", { name: appEs["team.rolesAria"] })).getByRole("radio", { name: /enta/ }));
      expect(await screen.findByText(appEs["team.emptyRole"])).toBeInTheDocument();
    };
    const owner = renderAs("owner", <TeamHomePage />);
    await pickRent();
    expect(screen.getByTestId("team-empty-create")).toBeInTheDocument();
    owner.unmount();
    renderAs("barbero-comision", <TeamHomePage />);
    await pickRent();
    expect(screen.queryByTestId("team-empty-create")).toBeNull();
    expect(screen.queryByRole("columnheader", { name: /Celular|Cuenta/ })).toBeNull();
  });
});

describe("buscar y filtrar niveles", () => {
  beforeEach(() => db.reset());

  test("se busca por nombre y, sin resultados, se quitan los filtros", async () => {
    const user = userEvent.setup();
    renderAs("owner", <LevelsPage />);
    const [first, second] = db.team.levels;
    const list = await screen.findByTestId("levels-list");
    expect(within(list).getByText(second.name)).toBeInTheDocument();
    await user.type(screen.getByTestId("levels-search"), first.name);
    await waitFor(() => expect(within(screen.getByTestId("levels-list")).queryByText(second.name)).toBeNull());
    await user.type(screen.getByTestId("levels-search"), "zzz");
    expect(await screen.findByText(appEs["teamLevels.noMatch"])).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: appEs["teamLevels.clearFilters"] }));
    expect(within(await screen.findByTestId("levels-list")).getByText(second.name)).toBeInTheDocument();
  });

  test("con una sucursal salen los niveles que tienen a alguien allí", async () => {
    const [kept, empty] = db.team.levels;
    db.team.members = db.team.members.map((item) => (item.branchIds.includes("ma") ? { ...item, levelId: kept.id } : { ...item, levelId: empty.id }));
    const user = userEvent.setup();
    renderAs("owner", <LevelsPage />);
    await screen.findByTestId("levels-list");
    const branch = screen.getByTestId("levels-branch");
    await user.click(branch);
    const { BRANCHES } = await import("@/features/branches");
    await user.click(await screen.findByRole("option", { name: BRANCHES.find((item) => item.id === "ma")!.name }));
    await waitFor(() => expect(within(screen.getByTestId("levels-list")).queryByText(empty.name)).toBeNull());
    expect(within(screen.getByTestId("levels-list")).getByText(kept.name)).toBeInTheDocument();
  });
});
