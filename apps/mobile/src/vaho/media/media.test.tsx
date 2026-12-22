import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { renderVaho } from "~/test/render";
import { Text } from "~/vaho/typography";
import { fileFacts, FilePreview } from "~/vaho/upload";

import { Carousel } from "./Carousel";
import { ImageGrid } from "./ImageGrid";
import { PreviewCard } from "./PreviewCard";

const ITEMS = [
  { id: "a", src: "https://example.com/a.jpg", alt: "Corte bajo" },
  { id: "b", src: "https://example.com/b.jpg", alt: "Barba" },
];

describe("fotos y archivos", () => {
  beforeEach(() => jest.clearAllMocks());

  test("PreviewCard sin nada que hacer al tocarla no se anuncia como botón", async () => {
    const view = await renderVaho(<PreviewCard title="Corte y barba" meta="45 min" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText("Corte y barba, 45 min")).toBeTruthy();
    await view.rerender(<PreviewCard title="Corte y barba" meta="45 min" onPress={() => undefined} />);
    expect(screen.getByRole("button", { name: "Corte y barba, 45 min" })).toBeTruthy();
  });

  test("tocar una foto abre el visor", async () => {
    await renderVaho(<ImageGrid items={ITEMS} />);
    await fireEvent.press(screen.getByLabelText("Barba. Foto 2 de 2"));
    expect(router.push).toHaveBeenCalledWith(expect.objectContaining({ pathname: "/visor/[id]" }));
  });

  test("mantener pulsada una la marca, y después cada toque marca", async () => {
    const onSelectionChange = jest.fn();
    const view = await renderVaho(<ImageGrid items={ITEMS} selectedIds={[]} onSelectionChange={onSelectionChange} />);
    await fireEvent(screen.getByLabelText("Corte bajo. Foto 1 de 2"), "longPress");
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a"]);
    await view.rerender(<ImageGrid items={ITEMS} selectedIds={["a"]} onSelectionChange={onSelectionChange} />);
    await fireEvent.press(screen.getByLabelText("Barba. Foto 2 de 2"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(router.push).not.toHaveBeenCalled();
  });

  test("el carrusel se ajusta con el lector y no pasa del final", async () => {
    const onIndexChange = jest.fn();
    await renderVaho(
      <Carousel itemLabel="Foto" index={1} onIndexChange={onIndexChange}>
        <Text>Uno</Text>
        <Text>Dos</Text>
      </Carousel>,
    );
    const dots = screen.getByLabelText("Foto 2 de 2");
    await fireEvent(dots, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(onIndexChange).not.toHaveBeenCalled();
    await fireEvent(dots, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
    expect(onIndexChange).toHaveBeenCalledWith(0);
  });

  test("el peso va con coma y un archivo que falló ofrece reintentar", async () => {
    const file = { id: "1", name: "contrato.pdf", size: 2_457_600, type: "application/pdf" };
    expect(fileFacts(file).detail).toBe("2,34 MB · PDF");
    const onRetry = jest.fn();
    await renderVaho(<FilePreview file={{ ...file, status: "error", error: "Sin conexión" }} onRetry={onRetry} />);
    expect(screen.getByText("Sin conexión")).toBeTruthy();
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    expect(onRetry).toHaveBeenCalled();
  });
});
