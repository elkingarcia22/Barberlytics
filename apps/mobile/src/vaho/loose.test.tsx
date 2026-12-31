import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { renderVaho } from "~/test/render";
import { AIButton } from "~/vaho/ai";
import { StatusBadge } from "~/vaho/data-display";
import { SkeletonTabbedDrawer } from "~/vaho/feedback";
import { Field, Input } from "~/vaho/forms";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { EmptyGalleryState } from "~/vaho/media";
import { PickerField } from "~/vaho/panel";
import { BarberlyticsLogo } from "~/vaho/primitives";
import { SelectionScreen, type SelectionRequest } from "~/vaho/selection";

/** Las piezas sueltas de las olas B y C. */
describe("AIButton", () => {
  it("mientras genera lo dice y no se puede tocar otra vez", async () => {
    const onPress = jest.fn();
    const view = await renderVaho(<AIButton onPress={onPress}>Redactar</AIButton>);
    await fireEvent.press(screen.getByLabelText("Redactar"));
    await view.rerender(
      <AIButton loading onPress={onPress}>
        Redactar
      </AIButton>,
    );
    await fireEvent.press(screen.getByText("Generando…"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("StatusBadge en vivo", () => {
  it("cambia de estado dentro de una región viva", async () => {
    const vocabulary = { a: { label: "Enviando", variant: "info" }, b: { label: "Enviado", variant: "positive" } } as const;
    const view = await renderVaho(<StatusBadge vocabulary={vocabulary} status="a" live busy />);
    expect(screen.getByText("Enviando")).toBeTruthy();
    await view.rerender(<StatusBadge vocabulary={vocabulary} status="b" live />);
    expect(screen.getByText("Enviado")).toBeTruthy();
  });
});

describe("lo que se ve mientras no hay datos", () => {
  it("la silueta dice «Cargando» una sola vez", async () => {
    await renderVaho(<SkeletonTabbedDrawer body="form" rows={3} />);
    expect(screen.getAllByLabelText("Cargando")).toHaveLength(1);
  });
  it("la galería vacía ofrece la cámara, y sin conexión no", async () => {
    const onTakePhoto = jest.fn();
    const view = await renderVaho(<EmptyGalleryState onTakePhoto={onTakePhoto} />);
    await fireEvent.press(screen.getByText("Tomar una foto"));
    expect(onTakePhoto).toHaveBeenCalled();
    await view.rerender(<EmptyGalleryState onTakePhoto={onTakePhoto} offline />);
    expect(screen.queryByText("Tomar una foto")).toBeNull();
    expect(screen.getByText("Sin conexión")).toBeTruthy();
  });
});

describe("dibujos", () => {
  it("con nombre se leen", async () => {
    await renderVaho(
      <>
        <GlassIcon name="star" label="Favoritos" />
        <BarberlyticsLogo />
      </>,
    );
    expect(screen.getByLabelText("Favoritos")).toBeTruthy();
    expect(screen.getByLabelText("Barberlytics")).toBeTruthy();
  });
});

describe("Input con complementos", () => {
  it("dice la unidad con el nombre del campo", async () => {
    await renderVaho(
      <Field label="Duración">
        <Input suffix="min" value="30" onChangeText={jest.fn()} />
      </Field>,
    );
    expect(screen.getByLabelText("Duración, en min")).toBeTruthy();
  });
});

describe("PickerField", () => {
  const list = { title: "Barbero", options: [{ value: "e", label: "Emilio" }], value: null, onValueChange: jest.fn() };

  beforeEach(() => jest.clearAllMocks());

  it("abre la pantalla de selección; bloqueado, no", async () => {
    const view = await renderVaho(<PickerField field={{ eyebrow: "Barbero", value: "", placeholder: "Elige el barbero" }} list={list} />);
    await fireEvent.press(screen.getByText("Elige el barbero"));
    expect(router.push).toHaveBeenCalledTimes(1);
    await view.rerender(<PickerField field={{ eyebrow: "Barbero", value: "Emilio", locked: true, lockedHint: "La cita ya se cobró" }} list={list} />);
    await fireEvent.press(screen.getByText("Emilio"));
    expect(router.push).toHaveBeenCalledTimes(1);
  });

  it("al elegir vuelve y abre el campo que sigue", async () => {
    const next = jest.fn();
    const request: SelectionRequest = { title: "Barbero", mode: "single", options: [{ value: "e", label: "Emilio" }], value: null, onValueChange: jest.fn(), next };
    await renderVaho(<SelectionScreen request={request} />);
    await fireEvent.press(screen.getByText("Emilio"));
    expect(router.back).toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });

  it("en la múltiple, el pie suma lo elegido", async () => {
    const request: SelectionRequest = { title: "Servicios", mode: "multiple", options: [{ value: "c", label: "Corte" }, { value: "b", label: "Barba" }], value: ["c"], onValueChange: jest.fn(), summary: (ids) => ({ label: `${ids.length} servicios` }) };
    await renderVaho(<SelectionScreen request={request} />);
    await fireEvent.press(screen.getByText("Barba"));
    expect(screen.getByText("2 servicios")).toBeTruthy();
  });
});
