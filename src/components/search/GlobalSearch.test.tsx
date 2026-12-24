import { describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, screen } from "@/test/render";
import { GlobalSearch } from "./GlobalSearch";

const OBJECTS = [
  { id: "servicio", title: "Corte clásico", meta: ["servicio", "45 min", "12 citas"], onSelect: vi.fn() },
  { id: "cita", title: "Andrés Gómez", meta: ["cita", "Corte clásico"], onSelect: vi.fn() },
];

const NAVIGATE = [
  { id: "seguimiento", path: ["Clientes", "Seguimiento"], onSelect: vi.fn() },
  { id: "productos", path: ["Catálogo", "Productos"], onSelect: vi.fn() },
];

function open() {
  return userEvent.click(screen.getByRole("button", { name: /Buscar o preguntar/i }));
}

function renderSearch(props: Partial<React.ComponentProps<typeof GlobalSearch>> = {}) {
  return renderWithProviders(<GlobalSearch objects={OBJECTS} navigate={NAVIGATE} {...props} />);
}

describe("GlobalSearch", () => {
  test("el disparador abre el diálogo con todo el índice y su recuento", async () => {
    renderSearch();
    await open();
    expect(screen.getByPlaceholderText("Buscar o preguntar")).toBeTruthy();
    expect(screen.getByText("4 resultados")).toBeTruthy();
    // El nombre accesible de una fila incluye su contexto y su acción (los
    // separadores «·» y «›» son decorativos), y es lo que la distingue:
    // "Corte clásico" es a la vez el título del servicio y el contexto
    // de la cita.
    expect(screen.getByRole("option", { name: /Corte clásico, servicio/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /Andrés Gómez, cita/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /Clientes, Seguimiento/ })).toBeTruthy();
  });

  test("filtra por título, por contexto y sin tildes", async () => {
    renderSearch();
    await open();
    const input = screen.getByPlaceholderText("Buscar o preguntar");

    await userEvent.type(input, "cita");
    expect(screen.getByRole("option", { name: /Andrés Gómez/ })).toBeTruthy();
    // "12 citas" es contexto del servicio, así que también entra.
    expect(screen.getByRole("option", { name: /Corte clásico, servicio/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Clientes/ })).toBeNull();

    await userEvent.clear(input);
    await userEvent.type(input, "catalogo");
    expect(screen.getByRole("option", { name: /Catálogo, Productos/ })).toBeTruthy();
    expect(screen.getByText("1 resultado")).toBeTruthy();
  });

  test("las pestañas acotan el alcance, y el tabulador las recorre", async () => {
    renderSearch();
    await open();

    await userEvent.click(screen.getByRole("tab", { name: "Objetos" }));
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(screen.queryByRole("option", { name: /Clientes/ })).toBeNull();
    expect(screen.getByText("2 resultados")).toBeTruthy();

    // Desde "Objetos", un tabulador lleva a la siguiente pestaña disponible.
    await userEvent.tab();
    expect(screen.getByRole("tab", { name: "Todo" })).toHaveAttribute("aria-selected", "true");
  });

  test("elegir un objeto lo abre y cierra el diálogo", async () => {
    const onSelect = vi.fn();
    renderSearch({ objects: [{ id: "uno", title: "Corte clásico", onSelect }], navigate: [] });
    await open();
    await userEvent.click(screen.getByRole("option", { name: /Corte clásico/ }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByPlaceholderText("Buscar o preguntar")).toBeNull();
  });

  test("sin `onAsk` no hay pestaña ni fila de preguntas", async () => {
    renderSearch();
    await open();
    await userEvent.type(screen.getByPlaceholderText("Buscar o preguntar"), "lo que sea");
    expect(screen.queryByRole("tab", { name: "Preguntar" })).toBeNull();
    expect(screen.queryByText(/Preguntar al agente/i)).toBeNull();
  });

  test("con `onAsk`, la pregunta aparece al escribir y se envía tal cual", async () => {
    const onAsk = vi.fn();
    renderSearch({ onAsk, askHint: "responde en el panel lateral" });
    await open();
    expect(screen.queryByText(/Preguntar al agente/i)).toBeNull();

    await userEvent.type(screen.getByPlaceholderText("Buscar o preguntar"), "¿cuántas citas hay?");
    expect(screen.getByText(/Preguntar al agente/i)).toBeTruthy();
    expect(screen.getByText("responde en el panel lateral")).toBeTruthy();

    await userEvent.click(screen.getByRole("option", { name: /Preguntar al agente: ¿cuántas citas hay\?/ }));
    expect(onAsk).toHaveBeenCalledWith("¿cuántas citas hay?");
  });

  test("las palabras clave encuentran sin mostrarse", async () => {
    renderSearch({
      objects: [{ id: "b", title: "Button", meta: ["Primitivos"], keywords: ["cva", "radix-slot"], onSelect: vi.fn() }],
      navigate: [],
    });
    await open();
    await userEvent.type(screen.getByPlaceholderText("Buscar o preguntar"), "radix");
    expect(screen.getByRole("option", { name: /Button/ })).toBeTruthy();
    // La palabra clave no se pinta: la fila sigue diciendo solo su contexto.
    expect(screen.queryByText("radix-slot")).toBeNull();
  });

  test("muestra el alcance y olvida la búsqueda al cerrar", async () => {
    renderSearch({ scope: "Barbería El Poste" });
    await open();
    expect(screen.getByText("Barbería El Poste")).toBeTruthy();

    await userEvent.type(screen.getByPlaceholderText("Buscar o preguntar"), "andres");
    await userEvent.keyboard("{Escape}");
    await open();
    expect(screen.getByPlaceholderText("Buscar o preguntar")).toHaveValue("");
    expect(screen.getByText("4 resultados")).toBeTruthy();
  });

  test("⌘K abre y cierra sin tocar el disparador", async () => {
    renderSearch();
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByPlaceholderText("Buscar o preguntar")).toBeTruthy();
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(screen.queryByPlaceholderText("Buscar o preguntar")).toBeNull();
  });

  describe("antes de escribir, con contexto", () => {
    const run = vi.fn();
    const ACTIONS = [
      { id: "nueva", label: "Nueva cita", onSelect: run },
      { id: "cierre", label: "Cerrar caja", blockedReason: "Hay citas sin cobrar", onSelect: vi.fn() },
    ];

    test("ofrece las acciones de la pantalla y la pregunta sugerida en vez del índice", async () => {
      const onAsk = vi.fn();
      renderSearch({ actions: ACTIONS, contextLabel: "Calendario", onAsk, askSuggestions: ["¿Qué huecos tengo hoy?"] });
      await open();
      expect(screen.getByText("Acciones rápidas · Calendario")).toBeTruthy();
      expect(screen.queryByRole("tab", { name: "Todo" })).toBeNull();
      expect(screen.queryByRole("option", { name: /Clientes, Seguimiento/ })).toBeNull();
      expect(screen.getByRole("option", { name: "Cerrar caja, Hay citas sin cobrar" })).toHaveAttribute("aria-disabled", "true");

      await userEvent.click(screen.getByRole("option", { name: "Preguntar al agente: ¿Qué huecos tengo hoy?" }));
      expect(onAsk).toHaveBeenCalledWith("¿Qué huecos tengo hoy?");
    });

    test("elegir una acción la ejecuta y cierra", async () => {
      renderSearch({ actions: ACTIONS });
      await open();
      await userEvent.click(screen.getByRole("option", { name: "Nueva cita" }));
      expect(run).toHaveBeenCalledOnce();
      expect(screen.queryByPlaceholderText("Buscar o preguntar")).toBeNull();
    });

    test("al escribir vuelven los resultados, con las acciones que coinciden", async () => {
      renderSearch({ actions: ACTIONS });
      await open();
      await userEvent.type(screen.getByPlaceholderText("Buscar o preguntar"), "cita");
      expect(screen.getByRole("option", { name: "Nueva cita" })).toBeTruthy();
      expect(screen.queryByRole("option", { name: /Cerrar caja/ })).toBeNull();
      expect(screen.getByRole("tab", { name: "Acciones" })).toBeTruthy();
    });

    test("recuerda lo último que se abrió y lo ofrece la próxima vez", async () => {
      renderSearch();
      await open();
      await userEvent.click(screen.getByRole("option", { name: /Andrés Gómez, cita/ }));
      await open();
      expect(screen.getByText("Últimas búsquedas")).toBeTruthy();
      expect(screen.getAllByRole("option")).toHaveLength(1);
      expect(screen.getByRole("option", { name: /Andrés Gómez, cita/ })).toBeTruthy();
    });

    test("con `recentsKey` nulo no recuerda nada", async () => {
      renderSearch({ recentsKey: null });
      await open();
      await userEvent.click(screen.getByRole("option", { name: /Andrés Gómez, cita/ }));
      await open();
      expect(screen.getByText("4 resultados")).toBeTruthy();
    });
  });
});

describe("con un motor propio", () => {
  const onSelect = vi.fn();
  const hit = (id: string, title: string) => ({ id, title, path: ["Botón"], snippet: `Habla de ${title}`, onSelect });
  const engine = {
    examples: ["¿Cuánto mide un botón?"],
    find: () => undefined,
    search: (query: string) => {
      if (query === "nada") return { groups: [] };
      const sizes = Array.from({ length: 7 }, (_, index) => hit(`size-${index}`, `Medida ${index}`));
      return { answer: { title: "Botón · Medidas", text: "44 puntos.", source: hit("size-0", "Medida 0") }, corrected: query === "btoon" ? "boton" : undefined, groups: [{ id: "piezas", label: "Piezas", hits: sizes }, { id: "guias", label: "Guías", hits: [hit("guia", "Una guía")] }] };
    },
  };
  const openEngine = async () => {
    renderWithProviders(<GlobalSearch engine={engine} recentsKey={null} />);
    await userEvent.click(screen.getByRole("button", { name: /Buscar/i }));
    return screen.getByRole("combobox");
  };

  test("una pregunta de muestra se busca al elegirla y la respuesta va primero", async () => {
    await openEngine();
    await userEvent.click(screen.getByRole("option", { name: /Cuánto mide/ }));
    expect(screen.getAllByRole("option")[0]).toHaveAccessibleName(/44 puntos/);
    await userEvent.click(screen.getAllByRole("option")[0]);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  test("«Todo» recorta cada grupo y su pestaña lo enseña entero", async () => {
    await userEvent.type(await openEngine(), "medida");
    expect(screen.queryByRole("option", { name: /Medida 6/ })).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: "Piezas" }));
    expect(screen.getByRole("option", { name: /Medida 6/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Una guía/ })).toBeNull();
  });

  test("dice qué buscó si corrigió, y qué hacer si no hay nada", async () => {
    const input = await openEngine();
    await userEvent.type(input, "btoon");
    expect(screen.getByText("«boton»")).toBeTruthy();
    await userEvent.clear(input);
    await userEvent.type(input, "nada");
    expect(screen.getByText("Nada con «nada».")).toBeTruthy();
  });
});

test("con un motor propio, una respuesta sin lista también se enseña", async () => {
  const source = { id: "a", title: "Foco", onSelect: vi.fn() };
  renderWithProviders(<GlobalSearch engine={{ search: () => ({ answer: { title: "Foco visible", text: "El anillo se ve al tabular.", source }, groups: [] }), find: () => undefined }} />);
  await userEvent.click(screen.getByRole("button"));
  await userEvent.type(screen.getByRole("combobox"), "foco visible");
  expect(await screen.findByText("El anillo se ve al tabular.")).toBeInTheDocument();
  expect(screen.queryByText(/^Nada con/)).not.toBeInTheDocument();
  expect(screen.getByText("1 resultado")).toBeInTheDocument();
});
