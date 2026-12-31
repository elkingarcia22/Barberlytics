import * as React from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PanelSubpage } from "@/components/panel";
import { ActionFooter, ActionMenu, DashboardGrid, DashboardParts, DashboardSection, FilterTiles, FormDrawer, MetricRow, MetricSummary, ModuleShell, PickerField, SettingsDrawer, SettingsIndex, TaskPanel } from ".";

describe("ModuleShell", () => {
  const TABS = [{ id: "a", label: "Lista" }, { id: "b", label: "Métricas" }];

  test("pone título, pestañas y pantalla, y avisa al cambiar", async () => {
    const onTab = vi.fn();
    render(<ModuleShell breadcrumbs={["Clientes"]} title="Clientes" description="Todos" tabs={TABS} tab="a" onTabChange={onTab}>La lista</ModuleShell>);
    expect(screen.getByRole("heading", { name: "Clientes" })).toBeInTheDocument();
    expect(screen.getByText("La lista")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Métricas" }));
    expect(onTab).toHaveBeenCalledWith("b");
  });

  test("sin permiso conserva el título y no monta ni pestañas ni acciones ni pantalla", () => {
    render(<ModuleShell breadcrumbs={["Clientes"]} title="Clientes" tabs={TABS} actions={<button>Crear</button>} forbidden="Solo para quien gestiona">La lista</ModuleShell>);
    expect(screen.getByRole("heading", { name: "Clientes" })).toBeInTheDocument();
    expect(screen.getByText("Solo para quien gestiona")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Crear" })).not.toBeInTheDocument();
    expect(screen.queryByText("La lista")).not.toBeInTheDocument();
  });

  test("con una sola pantalla no hay tira", () => {
    render(<ModuleShell breadcrumbs={["X"]} title="X" tabs={TABS.slice(0, 1)} />);
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });
});

describe("MetricRow", () => {
  test("salta las que no tocan y reparte las columnas entre las que quedan", () => {
    const { container, rerender } = render(<MetricRow label="La barbería" items={[{ label: "Vuelven", value: "62 %" }, false, { label: "Con ritmo", value: "48 %" }]} />);
    expect(screen.getByRole("region", { name: "La barbería" })).toHaveClass("grid-cols-2");
    rerender(<MetricRow label="La barbería" items={[false, null]} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("cargando conserva los títulos", () => {
    render(<MetricRow label="Cifras" loading items={[{ label: "Vuelven" }, { label: "Cobrado" }, { label: "Esperando" }]} />);
    expect(screen.getByText("Cobrado")).toBeInTheDocument();
  });
});

test("DashboardSection nombra su región y la rejilla se anuncia mientras carga", () => {
  render(
    <DashboardSection title="Lo que opinan" description="Últimos 6 meses">
      <DashboardGrid loading testId="grid">
        <p>Silueta</p>
      </DashboardGrid>
    </DashboardSection>
  );
  expect(screen.getByRole("region", { name: "Lo que opinan" })).toBeInTheDocument();
  expect(screen.getByTestId("grid")).toHaveClass("lg:grid-cols-12");
  expect(screen.getByTestId("grid")).toHaveAttribute("aria-busy", "true");
});

describe("FilterTiles", () => {
  const ITEMS = [{ value: "todas", label: "Todas", count: 24 }, { value: "barba", label: "Barba", count: 6 }];

  test("marca la elegida, dice cuántos hay y avisa al tocar otra", async () => {
    const onChange = vi.fn();
    render(<FilterTiles title="Categorías" label="Filtrar por categoría" hint="Todo el catálogo" items={ITEMS} value="todas" onChange={onChange} testId="cat" />);
    expect(screen.getByRole("radiogroup", { name: "Filtrar por categoría" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Todas/ })).toBeChecked();
    expect(screen.getByTestId("cat-hint")).toHaveTextContent("Todo el catálogo");
    await userEvent.click(screen.getByRole("radio", { name: /Barba.*6/ }));
    expect(onChange).toHaveBeenCalledWith("barba");
  });

  test("cargando deja leer los nombres y no ofrece elegir", () => {
    render(<FilterTiles loading title="Estado" label="Filtrar por estado" items={ITEMS} value="todas" onChange={vi.fn()} />);
    expect(screen.getByText("Barba")).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });
});

describe("FormDrawer", () => {
  const base = { open: true, title: "Nueva nota", submitLabel: "Guardar nota" } as const;

  test("en rojo, Enter no envía: hay que tocar el botón", async () => {
    const onSubmit = vi.fn();
    render(<FormDrawer {...base} tone="danger" onClose={vi.fn()} onSubmit={onSubmit}><input aria-label="Motivo" /></FormDrawer>);
    await userEvent.type(screen.getByLabelText("Motivo"), "Error de caja{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Guardar nota" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  test("Enter en un campo envía y cancelar cierra", async () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    render(<FormDrawer {...base} onClose={onClose} onSubmit={onSubmit}><input aria-label="Nota" /></FormDrawer>);
    await userEvent.type(screen.getByLabelText("Nota"), "Hola{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  test("un botón de dentro no envía el formulario", async () => {
    const onSubmit = vi.fn();
    render(<FormDrawer {...base} onClose={vi.fn()} onSubmit={onSubmit}><button>Sugerir</button></FormDrawer>);
    await userEvent.click(screen.getByRole("button", { name: "Sugerir" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("guardando no se envía dos veces ni se cierra a la mitad", async () => {
    const onClose = vi.fn();
    render(<FormDrawer {...base} pending onClose={onClose} onSubmit={vi.fn()}>Campos</FormDrawer>);
    expect(screen.getByRole("button", { name: /Guardar nota/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  test("como modal, la misma interfaz", async () => {
    const onSubmit = vi.fn();
    render(<FormDrawer {...base} as="modal" onClose={vi.fn()} onSubmit={onSubmit}>Campos</FormDrawer>);
    await userEvent.click(screen.getByRole("button", { name: "Guardar nota" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe("SettingsDrawer", () => {
  const labels = { dirty: "Sin guardar", clean: "Todo guardado", discard: "Descartar", save: "Guardar" };
  const props = { open: true, onClose: vi.fn(), title: "Configurar", labels, onSave: vi.fn(), onDiscard: vi.fn(), testId: "cfg" };

  test("sin cambios los dos botones están apagados; con cambios inválidos solo se puede descartar", () => {
    const { rerender } = render(<SettingsDrawer {...props} dirty={false}>Reglas</SettingsDrawer>);
    expect(screen.getByRole("status")).toHaveTextContent("Todo guardado");
    expect(screen.getByTestId("cfg-save")).toBeDisabled();
    expect(screen.getByTestId("cfg-discard")).toBeDisabled();
    rerender(<SettingsDrawer {...props} dirty valid={false}>Reglas</SettingsDrawer>);
    expect(screen.getByRole("status")).toHaveTextContent("Sin guardar");
    expect(screen.getByTestId("cfg-save")).toBeDisabled();
    expect(screen.getByTestId("cfg-discard")).toBeEnabled();
  });

  test("cargando o con error no hay pie que guarde", () => {
    const { rerender } = render(<SettingsDrawer {...props} dirty loading />);
    expect(screen.queryByTestId("cfg-save")).not.toBeInTheDocument();
    rerender(<SettingsDrawer {...props} dirty error="No se pudo cargar" />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar");
    expect(screen.queryByTestId("cfg-save")).not.toBeInTheDocument();
  });

  test("una regla se abre como página, con el pie todavía a mano", async () => {
    const onBack = vi.fn();
    render(<SettingsDrawer {...props} dirty page={{ title: "Cumpleaños", onBack, content: "Su regla" }}>La lista</SettingsDrawer>);
    expect(screen.queryByText("La lista")).not.toBeInTheDocument();
    expect(screen.getByTestId("cfg-save")).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  test("SettingsIndex abre también la apagada", async () => {
    const onOpen = vi.fn();
    render(<SettingsIndex title="Momentos" badge="0 de 1" items={[{ id: "birthday", icon: <svg />, title: "Cumpleaños", summary: "Apagado", off: true }]} onOpen={onOpen} />);
    await userEvent.click(screen.getByText("Cumpleaños"));
    expect(onOpen).toHaveBeenCalledWith("birthday");
  });
});

describe("PickerField", () => {
  const OPTIONS = [{ id: "m", label: "Mateo Ruíz", detail: "Sénior" }, { id: "a", label: "Andrés Gil", detail: "Máster" }];

  function One({ onPick }: { onPick: (id: string) => void }) {
    const [open, setOpen] = React.useState(false);
    return (
      <PickerField
        field={{ eyebrow: "Barbero", value: "Mateo Ruíz" }}
        open={open}
        onOpenChange={setOpen}
        list={{ title: "Elige", options: OPTIONS, value: "m", onPick, search: { placeholder: "Buscar", empty: (query) => `Nadie con «${query}»` } }}
      />
    );
  }

  test("abre su lista debajo, marca la elegida y busca sin tildes", async () => {
    const onPick = vi.fn();
    render(<One onPick={onPick} />);
    const field = screen.getByRole("button", { name: /Barbero/ });
    expect(field).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(field);
    expect(screen.getByRole("radio", { name: "Mateo Ruíz" })).toBeChecked();
    await userEvent.type(screen.getByPlaceholderText("Buscar"), "andres");
    expect(screen.queryByRole("radio", { name: "Mateo Ruíz" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Andrés Gil" }));
    expect(onPick).toHaveBeenCalledWith("a");
    await userEvent.clear(screen.getByPlaceholderText("Buscar"));
    await userEvent.type(screen.getByPlaceholderText("Buscar"), "zzz");
    expect(screen.getByText("Nadie con «zzz»")).toBeInTheDocument();
  });

  test("con candado no abre aunque se pida", () => {
    render(<PickerField field={{ eyebrow: "Barbero", value: "Mateo", locked: true, lockedHint: "Ya ingresó" }} open onOpenChange={vi.fn()} list={{ title: "Elige", options: OPTIONS, value: "m", onPick: vi.fn() }} />);
    expect(screen.getByText("Ya ingresó")).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  test("varias: casillas, lo que suman y el botón que confirma", async () => {
    const onDone = vi.fn();
    render(<PickerField field={{ eyebrow: "Servicios", value: "Corte" }} open onOpenChange={vi.fn()} list={{ multiple: true, title: "Servicios", options: OPTIONS, value: ["m", "a"], onPick: vi.fn(), summary: { label: "2 servicios", value: "US$ 45" }, done: { label: "Listo", onClick: onDone } }} />);
    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(2);
    expect(screen.getByText("US$ 45")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(onDone).toHaveBeenCalledOnce();
  });
});

describe("TaskPanel", () => {
  const props = { open: true, onOpenChange: vi.fn(), title: "Venta sin cita", head: { title: "Hoy, 3:00 p. m.", lead: "Con Mateo" } };

  test("cómo va quedando manda en la cabecera, sin un segundo título en el cuerpo", () => {
    render(<TaskPanel {...props} action={{ label: "Cobrar", onClick: vi.fn() }}>Preguntas</TaskPanel>);
    const line = screen.getByText("Hoy, 3:00 p. m.").closest("[data-slot=panel-head-line]");
    expect(line).toHaveTextContent("Con Mateo");
    expect(line?.closest("header, [data-slot=sheet-header]")).toContainElement(screen.getByRole("heading", { name: "Venta sin cita" }));
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  test("dice lo que va quedando y tiene un solo botón, bloqueado mientras guarda", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<TaskPanel {...props} summary={{ label: "1 servicio", value: "US$ 25" }} action={{ label: "Cobrar", onClick }}>Preguntas</TaskPanel>);
    expect(screen.getByText("US$ 25")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cobrar" }));
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<TaskPanel {...props} action={{ label: "Cobrar", onClick, pending: true }}>Preguntas</TaskPanel>);
    expect(screen.getByRole("button", { name: /Cobrar/ })).toBeDisabled();
  });

  test("una subpágina ocupa el sitio de la tarea", () => {
    render(<TaskPanel {...props} action={{ label: "Cobrar", onClick: vi.fn() }} subpage={<PanelSubpage title="Revisar" onBack={vi.fn()}>Detalle</PanelSubpage>}>Preguntas</TaskPanel>);
    expect(screen.getByText("Detalle")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cobrar" })).not.toBeInTheDocument();
  });
});

describe("ActionFooter", () => {
  const make = (id: string, extra = {}) => ({ id, label: id, onSelect: vi.fn(), ...extra });

  test("la primera es la principal; lo peligroso y lo que no cabe van en el menú", async () => {
    const remove = make("Descartar", { tone: "danger" });
    render(<ActionFooter maxVisible={2} actions={[make("Llamar"), make("Posponer"), remove, make("Reasignar")]} />);
    expect(screen.getByRole("button", { name: "Llamar" })).toHaveAttribute("data-variant", "default");
    expect(screen.getByRole("button", { name: "Posponer" })).toHaveAttribute("data-variant", "outline");
    expect(screen.queryByRole("button", { name: "Descartar" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Más acciones" }));
    expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent?.trim())).toEqual(["Reasignar", "Descartar"]);
    await userEvent.click(screen.getByRole("menuitem", { name: "Descartar" }));
    expect(remove.onSelect).toHaveBeenCalledOnce();
  });

  test("una sola en el menú sale como botón, salvo que se pida el menú", () => {
    const { rerender } = render(<ActionMenu actions={[make("Deshacer")]} />);
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeInTheDocument();
    rerender(<ActionMenu actions={[make("Deshacer")]} single="menu" />);
    expect(screen.queryByRole("button", { name: "Deshacer" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Más acciones" })).toBeInTheDocument();
  });

  test("una acción con variantes pregunta cuál antes de correr", async () => {
    const onSelect = vi.fn();
    render(<ActionFooter actions={[{ id: "snooze", label: "Posponer", options: [{ id: "week", label: "Una semana", onSelect }] }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Posponer" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Una semana" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("Cifras y tableros en pantalla chica", () => {
  const FIGURES = [{ label: "Vuelven", value: "62 %", caption: "de 40" }, false as const, { label: "Cobrado", value: "US$ 900", caption: "este mes" }];
  const PARTS = [
    { id: "a", label: "Opiniones", content: <DashboardSection title="Qué opinan"><p>Estrellas</p></DashboardSection> },
    false as const,
    { id: "b", label: "Campañas", content: <DashboardSection title="Las campañas"><p>Mensajes</p></DashboardSection> },
  ];
  const originalMatchMedia = window.matchMedia;
  const compact = () => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined, addListener: () => undefined, removeListener: () => undefined, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
  };
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  test("en computador el resumen es la fila de tarjetas y el tablero sale entero", () => {
    render(<><MetricSummary label="La clientela" items={FIGURES} /><DashboardParts parts={PARTS} /></>);
    expect(screen.getByText("de 40")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qué opinan" })).toBeInTheDocument();
    expect(screen.getByText("Mensajes")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });

  test("en el teléfono las cifras van en una línea y tocarla abre las tarjetas en una hoja", async () => {
    compact();
    render(<MetricSummary label="La clientela" items={FIGURES} testId="cifras" />);
    expect(screen.queryByText("de 40")).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId("cifras"));
    expect(await screen.findByRole("dialog", { name: "La clientela" })).toHaveTextContent("de 40");
  });

  test("con `phone=\"none\"` las cifras no salen en el teléfono y siguen en computador", () => {
    const { unmount } = render(<MetricSummary phone="none" label="La clientela" items={FIGURES} />);
    expect(screen.getByText("de 40")).toBeInTheDocument();
    unmount();
    compact();
    const { container } = render(<MetricSummary phone="none" label="La clientela" items={FIGURES} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("con cuatro cifras la línea enseña tres y la hoja, todas", async () => {
    compact();
    render(<MetricSummary label="La nómina" items={["Uno", "Dos", "Tres", "Cuatro"].map((label) => ({ label, value: "1" }))} testId="cifras" />);
    expect(screen.queryByText("Cuatro")).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId("cifras"));
    expect(await screen.findByRole("dialog", { name: "La nómina" })).toHaveTextContent("Cuatro");
  });

  test("en el teléfono se ve una parte a la vez, sin repetir su título, y la quitada no deja hueco", async () => {
    compact();
    const { rerender } = render(<DashboardParts parts={PARTS} />);
    expect(screen.getByText("Estrellas")).toBeInTheDocument();
    expect(screen.queryByText("Mensajes")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Qué opinan" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Campañas" }));
    expect(screen.getByRole("region", { name: "Las campañas" })).toHaveTextContent("Mensajes");
    rerender(<DashboardParts parts={[PARTS[0], false]} />);
    expect(screen.getByText("Estrellas")).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });
});
