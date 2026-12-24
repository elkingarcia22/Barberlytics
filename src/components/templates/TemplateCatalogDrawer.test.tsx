import * as React from "react";
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Briefcase } from "@/icons/glyphs/Briefcase";
import { GraduationCap } from "@/icons/glyphs/GraduationCap";
import { UsersRound } from "@/icons/glyphs/UsersRound";
import { Wallet } from "@/icons/glyphs/Wallet";
import { TemplateCatalogDrawer } from "./TemplateCatalogDrawer";
import type { TemplateDefinition, TemplateGroup } from "./templateTypes";

const BIENVENIDA: TemplateDefinition = {
  id: "bienvenida",
  label: "Bienvenida",
  name: "Bienvenida del cliente nuevo",
  description: "Los primeros treinta días de quien llega.",
  meta: "4 elementos · Mes",
  icon: GraduationCap,
  tone: "brand",
  featured: true,
  pitch: "La más corta, y la que enseña cómo funciona una plantilla.",
  items: [
    { label: "Agendar la segunda visita", weight: 40, hint: "Antes de que salga de la barbería." },
    { label: "Pedir su reseña", weight: 20 },
  ],
};

const ENCUESTA: TemplateDefinition = {
  id: "encuesta",
  label: "Encuesta",
  name: "Encuesta después de la cita",
  description: "Puntualidad, corte y atención por barbero.",
  meta: "3 elementos · Semestre",
  icon: UsersRound,
  tone: "positive",
  items: [{ label: "Subir la puntualidad", weight: 50 }],
};

const FINANZAS: TemplateDefinition = {
  id: "finanzas",
  label: "Finanzas",
  name: "Cuentas del mes",
  description: "Margen, caja y control del gasto.",
  meta: "3 elementos · Semestre",
  icon: Wallet,
  tone: "warning",
  items: [{ label: "Subir el margen bruto", weight: 40 }],
};

const GROUPS: readonly TemplateGroup[] = [
  { id: "personas", label: "Personas", description: "La gente.", icon: UsersRound, templates: [BIENVENIDA, ENCUESTA] },
  { id: "negocio", label: "Negocio", description: "Lo que se vende.", icon: Briefcase, templates: [FINANZAS] },
];

/** El panel controlado desde fuera, como lo monta una pantalla real. */
function Host({
  initialTemplateId = null,
  onUseTemplate = () => {},
  groups = GROUPS,
}: {
  initialTemplateId?: string | null;
  onUseTemplate?: (template: TemplateDefinition) => void;
  groups?: readonly TemplateGroup[];
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <TemplateCatalogDrawer
      open={open}
      onOpenChange={setOpen}
      groups={groups}
      initialTemplateId={initialTemplateId}
      onUseTemplate={onUseTemplate}
    />
  );
}

describe("TemplateCatalogDrawer", () => {
  test("abierto, muestra los estantes con sus plantillas y la destacada arriba", () => {
    render(<Host />);

    expect(screen.getByRole("heading", { name: "Personas" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Negocio" })).toBeTruthy();
    expect(screen.getByLabelText("Recomendada: Bienvenida del cliente nuevo")).toBeTruthy();
    expect(screen.getByText("La más corta, y la que enseña cómo funciona una plantilla.")).toBeTruthy();
  });

  test("cerrado, no monta nada", () => {
    render(
      <TemplateCatalogDrawer open={false} onOpenChange={() => {}} groups={GROUPS} onUseTemplate={() => {}} />
    );

    expect(screen.queryByLabelText("Buscar plantilla")).toBeNull();
  });

  test("la búsqueda filtra por nombre sin exigir la tilde y aparta la destacada", async () => {
    render(<Host />);

    await userEvent.type(screen.getByLabelText("Buscar plantilla"), "puntualidad");

    expect(screen.getByRole("heading", { name: "Personas" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Negocio" })).toBeNull();
    expect(screen.queryByLabelText("Recomendada: Bienvenida del cliente nuevo")).toBeNull();
  });

  test("la búsqueda también encuentra por el contenido de la plantilla", async () => {
    render(<Host />);

    await userEvent.type(screen.getByLabelText("Buscar plantilla"), "margen");

    expect(screen.getByRole("heading", { name: "Negocio" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Personas" })).toBeNull();
  });

  test("sin resultados, ofrece volver a todo el catálogo", async () => {
    render(<Host />);

    await userEvent.type(screen.getByLabelText("Buscar plantilla"), "zzz");
    expect(screen.getByText(/No encontramos plantillas/)).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Ver todas las plantillas" }));
    expect(screen.getByRole("heading", { name: "Personas" })).toBeTruthy();
  });

  test("abrir una plantilla lleva a su ficha con sus líneas y su peso", async () => {
    render(<Host />);

    await userEvent.click(screen.getByRole("button", { name: /Encuesta después de la cita/ }));

    expect(screen.getByRole("heading", { name: "Encuesta después de la cita" })).toBeTruthy();
    expect(screen.getByText("Subir la puntualidad")).toBeTruthy();
    expect(screen.getByText("Puntualidad, corte y atención por barbero.")).toBeTruthy();
  });

  test("la ficha muestra el detalle de cada línea cuando lo trae", async () => {
    render(<Host initialTemplateId="bienvenida" />);

    expect(screen.getByText("Antes de que salga de la barbería.")).toBeTruthy();
  });

  test("desde la ficha se vuelve a la galería", async () => {
    render(<Host initialTemplateId="encuesta" />);

    expect(screen.queryByRole("heading", { name: "Personas" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Todas las plantillas" }));
    expect(screen.getByRole("heading", { name: "Personas" })).toBeTruthy();
  });

  test("abre directamente en la ficha que señala initialTemplateId", () => {
    render(<Host initialTemplateId="finanzas" />);

    expect(screen.getByRole("heading", { name: "Cuentas del mes" })).toBeTruthy();
  });

  test("«Usar plantilla» entrega la plantilla abierta a quien monta el panel", async () => {
    const onUseTemplate = vi.fn();
    render(<Host initialTemplateId="encuesta" onUseTemplate={onUseTemplate} />);

    await userEvent.click(screen.getByRole("button", { name: "Usar plantilla" }));

    expect(onUseTemplate).toHaveBeenCalledTimes(1);
    expect(onUseTemplate.mock.calls[0][0].id).toBe("encuesta");
  });

  test("la destacada se puede usar sin pasar por su ficha", async () => {
    const onUseTemplate = vi.fn();
    render(<Host onUseTemplate={onUseTemplate} />);

    await userEvent.click(screen.getByRole("button", { name: "Usar plantilla" }));

    expect(onUseTemplate.mock.calls[0][0].id).toBe("bienvenida");
  });

  test("la ficha ofrece otras plantillas y saltar a una cambia de ficha", async () => {
    render(<Host initialTemplateId="bienvenida" />);

    expect(screen.getByRole("heading", { name: "Otras que te pueden servir" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: /Encuesta después de la cita/ }));
    expect(screen.getByRole("heading", { name: "Encuesta después de la cita" })).toBeTruthy();
  });

  test("la vista de lista cambia las fichas sin perder las plantillas", async () => {
    render(<Host />);

    await userEvent.click(screen.getByRole("radio", { name: "Lista" }));

    expect(screen.getByRole("radio", { name: "Lista" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("button", { name: /Encuesta después de la cita/ })).toBeTruthy();
  });

  test("con un solo estante, la galería no dibuja su cabecera", () => {
    render(<Host groups={[{ id: "todas", label: "Todas las plantillas", templates: [BIENVENIDA, ENCUESTA] }]} />);

    expect(screen.queryByRole("heading", { name: "Todas las plantillas" })).toBeNull();
    expect(screen.getByRole("button", { name: /Encuesta después de la cita/ })).toBeTruthy();
  });
});
