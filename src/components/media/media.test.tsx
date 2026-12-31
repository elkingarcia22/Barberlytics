import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Gallery, ImageGrid, MediaPreview, PreviewCard, ThemaCarousel } from "@/components/media";
import type { MediaItem } from "@/components/media/mediaTypes";

const FADE: MediaItem = { id: "fade", title: "Degradado", src: "/fade.jpg", alt: "Degradado bajo visto de lado", metadata: "1,2 MB" };
const LOGO: MediaItem = { id: "logo", title: "Logo", kind: "document" };

describe("Gallery", () => {
  test("cada foto lleva su texto alternativo; sin fotos, lo dice", () => {
    const { rerender } = render(<Gallery title="Trabajos" items={[FADE, LOGO]} />);
    expect(screen.getByRole("img", { name: "Degradado bajo visto de lado" })).toHaveAttribute("src", "/fade.jpg");
    expect(screen.getByText("Trabajos")).toBeInTheDocument();
    rerender(<Gallery items={[]} />);
    expect(screen.getByText("Sin elementos multimedia")).toBeInTheDocument();
    rerender(<Gallery items={[]} emptyState={<p>Sube la primera</p>} />);
    expect(screen.getByText("Sube la primera")).toBeInTheDocument();
  });
});

describe("ImageGrid", () => {
  test("se elige con el ratón y con el teclado", async () => {
    const onSelect = vi.fn();
    render(<ImageGrid items={[FADE, LOGO]} selectable selectedIds={["logo"]} onSelect={onSelect} />);
    expect(screen.getByRole("checkbox", { name: "Logo" })).toBeChecked();
    await userEvent.click(screen.getByRole("checkbox", { name: "Degradado" }));
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{Enter}");
    expect(onSelect.mock.calls).toEqual([["fade"], ["fade"], ["fade"]]);
  });

  test("lo deshabilitado no se elige ni recibe el foco", async () => {
    const onSelect = vi.fn();
    render(<ImageGrid items={[{ ...FADE, disabled: true }]} selectable onSelect={onSelect} />);
    const item = screen.getByRole("checkbox", { name: "Degradado" });
    await userEvent.click(item);
    await userEvent.tab();
    expect(item).not.toHaveFocus();
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(onSelect).not.toHaveBeenCalled();
  });
});

test("PreviewCard: usar una acción no elige la tarjeta", async () => {
  const onSelect = vi.fn();
  const onDownload = vi.fn();
  render(<PreviewCard item={FADE} onSelect={onSelect} actions={<button type="button" onClick={onDownload}>Descargar</button>} />);
  await userEvent.click(screen.getByRole("button", { name: "Descargar" }));
  expect(onDownload).toHaveBeenCalledOnce();
  expect(onSelect).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("checkbox", { name: "Degradado" }));
  expect(onSelect).toHaveBeenCalledWith("fade");
});

test("MediaPreview: la foto, el archivo sin vista previa o nada elegido", () => {
  const { rerender } = render(<MediaPreview item={FADE} title="Antes y después" />);
  expect(screen.getByRole("heading", { name: "Antes y después" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Degradado bajo visto de lado" })).toBeInTheDocument();
  rerender(<MediaPreview item={LOGO} />);
  expect(screen.getByText("Sin vista previa disponible")).toBeInTheDocument();
  rerender(<MediaPreview />);
  expect(screen.getByText("No hay elemento seleccionado")).toBeInTheDocument();
});

test("ThemaCarousel: se anuncia con su nombre y cada diapositiva es un grupo", () => {
  // jsdom no lo trae y el carrusel lo usa para medir.
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  render(
    <ThemaCarousel ariaLabel="Trabajos recientes">
      <p>Uno</p>
      <p>Dos</p>
    </ThemaCarousel>,
  );
  expect(screen.getByRole("region", { name: "Trabajos recientes" })).toBeInTheDocument();
  expect(screen.getAllByRole("group")).toHaveLength(2);
  vi.unstubAllGlobals();
});
