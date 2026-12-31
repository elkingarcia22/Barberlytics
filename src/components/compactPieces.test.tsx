import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MetricRow } from "@/components/blocks/MetricRow";
import { SelectableCard } from "@/components/selection/SelectableCard";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { ImageGrid } from "@/components/media";
import { UploadZone } from "@/components/upload";
import { PageHeader } from "@/components/utility";

/** Lo que cambia bajo 1024 px en piezas de datos, fotos y archivos (docs/movil/auditoria/datos.md). */
beforeEach(() => {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches: query.includes("max-width"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(), onchange: null }) as unknown as MediaQueryList,
  );
});
afterEach(() => vi.restoreAllMocks());

test("UploadZone no pide arrastrar donde se toca, aunque la pantalla pase su texto de escritorio", () => {
  const { rerender } = render(<UploadZone value={[]} idleText="Arrastra la factura o haz clic" />);
  expect(screen.queryByText("Arrastra la factura o haz clic")).toBeNull();
  rerender(<UploadZone value={[]} idleText="Arrastra la factura o haz clic" tapText="Toca para elegir la factura" />);
  expect(screen.getByText("Toca para elegir la factura")).toBeInTheDocument();
});

test("Timeline a dos lados pasa a uno solo", () => {
  render(
    <Timeline align="alternate">
      <TimelineItem title="Reservó" time="12 mar" />
    </Timeline>,
  );
  expect(screen.getByRole("listitem")).toHaveClass("flex");
});

test("la marca de elegir se ve sin puntero en una foto sin elegir", () => {
  const { container } = render(<ImageGrid selectable items={[{ id: "a", title: "Fade bajo" }]} />);
  expect(container.querySelector(".rounded-full.border-2")).toHaveClass("pointer-coarse:opacity-100");
});

test("la descripción de la página solo se corta en escritorio", () => {
  render(<PageHeader title="Clientes" description="Quién viene y quién dejó de venir" />);
  expect(screen.getByText("Quién viene y quién dejó de venir")).toHaveClass("lg:line-clamp-1");
});

test("MetricRow va de dos en dos: con tres cifras, la primera a lo ancho y el anillo solo en ella", () => {
  const ring = <svg data-testid="anillo" />;
  render(<MetricRow label="Hoy" items={["Citas", "Ingresos", "Nuevos"].map((label) => ({ label, value: 9, chart: ring, "data-testid": label }))} />);
  expect(screen.getByRole("region", { name: "Hoy" })).toHaveClass("grid-cols-2");
  expect(screen.getByTestId("Citas")).toHaveClass("max-lg:col-span-2");
  expect(screen.getByTestId("Ingresos")).not.toHaveClass("max-lg:col-span-2");
  const [wide, half] = screen.getAllByTestId("anillo");
  expect(wide.parentElement).not.toHaveClass("max-lg:hidden");
  expect(half.parentElement).toHaveClass("max-lg:hidden");
});

test("lo que se elige enseña su marca vacía sin puntero", () => {
  const { container } = render(<SelectableCard option={{ value: "corte", label: "Corte clásico" }} mode="multiple" />);
  expect(container.querySelector(".absolute")).toHaveClass("pointer-coarse:opacity-100", "max-lg:opacity-100");
});
