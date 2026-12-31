import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import * as ScreenCapture from "expo-screen-capture";
import { captureScreen } from "react-native-view-shot";

import { toast } from "~/vaho/feedback/toast";
import { Button } from "~/vaho/primitives";
import { renderVaho } from "~/test/render";

import { FeedbackCampaign, FeedbackDialog, FeedbackProvider, readFeedback, useFeedbackEntry } from ".";

jest.mock("~/vaho/feedback/toast", () => ({ toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn() }) }));

// El control es del sistema y en Jest no hay sistema.
jest.mock("~/vaho/selection/SegmentedControl", () => ({ SegmentedControl: () => null }));

const HIDDEN = { includeHiddenElements: true };
const CAPTURE = { id: "captura", name: "Captura.jpg", size: 0, type: "image/jpeg", uri: "file:///c.jpg" };
const comment = () => screen.getByPlaceholderText(/costó/);
const send = () => fireEvent.press(screen.getByText("Enviar"));

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

test("manda lo escrito con la captura y cierra", async () => {
  const onSubmit = jest.fn(() => Promise.resolve());
  await renderVaho(<FeedbackDialog context="Agenda" capture={CAPTURE} onSubmit={onSubmit} />);
  expect(screen.getByLabelText("Captura de la pantalla Agenda")).toBeTruthy();
  await fireEvent.changeText(comment(), "No encuentro el botón");
  await send();
  expect(onSubmit).toHaveBeenCalledWith({ type: "improvement", section: "", comment: "No encuentro el botón", attachments: [CAPTURE], includePage: true, canContact: false });
  expect(router.back).toHaveBeenCalledTimes(1);
});

test("la captura quitada no se envía", async () => {
  const onSubmit = jest.fn(() => Promise.resolve());
  await renderVaho(<FeedbackDialog capture={CAPTURE} onSubmit={onSubmit} />);
  await fireEvent.press(screen.getByLabelText("Quitar la captura"));
  await fireEvent.changeText(comment(), "Todo bien por aquí");
  await send();
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ attachments: [], includePage: false }));
});

test("muy corto lo dice; si falla conserva el texto y dice por qué", async () => {
  const onSubmit = jest.fn(() => Promise.reject(new Error("El servidor no responde.")));
  await renderVaho(<FeedbackDialog onSubmit={onSubmit} />);
  await send();
  expect(screen.getByText("Escribe al menos 5 caracteres.", HIDDEN)).toBeTruthy();
  await fireEvent.changeText(comment(), "No encuentro el botón");
  await send();
  expect(await screen.findByText("El servidor no responde.", HIDDEN)).toBeTruthy();
  expect(comment().props.value).toBe("No encuentro el botón");
  expect(router.back).not.toHaveBeenCalled();
});

test("sin conexión dice que queda guardado", async () => {
  await renderVaho(<FeedbackDialog onSubmit={() => Promise.resolve("queued" as const)} />);
  await fireEvent.changeText(comment(), "No encuentro el botón");
  await send();
  expect(toast.success).toHaveBeenCalledWith("Comentario guardado", expect.anything());
});

test("si todavía no hay a dónde enviarlo, dice que se guarda y no promete que alguien lo lee", async () => {
  const onSubmit = jest.fn().mockRejectedValueOnce(new Error("disk full")).mockResolvedValue("queued");
  await renderVaho(<FeedbackDialog canSend={false} onSubmit={onSubmit} />);
  expect(screen.queryByText("Enviar")).toBeNull();
  expect(screen.queryByText("Lo lee el equipo de producto.")).toBeNull();
  await fireEvent.changeText(comment(), "No encuentro el botón");
  await fireEvent.press(screen.getByText("Guardar"));
  expect(await screen.findByText(/No se pudo guardar/, HIDDEN)).toBeTruthy();
  await fireEvent.press(screen.getByText("Guardar"));
  expect(toast.success).toHaveBeenCalledWith("Comentario guardado en este teléfono", { description: "Todavía no se puede enviar. Queda guardado hasta entonces." });
});

const Entry = ({ capture }: { capture?: boolean }) => {
  const open = useFeedbackEntry();
  return <Button onPress={() => void open({ capture })}>Abrir</Button>;
};
const inProvider = (children: React.ReactNode) => (
  <FeedbackProvider sections={[]} context="Agenda" onSubmit={() => Promise.resolve()}>
    {children}
  </FeedbackProvider>
);

test("la captura se toma antes de abrir la hoja", async () => {
  await renderVaho(inProvider(<Entry />));
  await fireEvent.press(screen.getByText("Abrir"));
  const [[{ params }]] = jest.mocked(router.push).mock.calls as unknown as [[{ params: { id: string } }]];
  expect(readFeedback(params.id)).toMatchObject({ context: "Agenda", capture: { uri: "file:///tmp/captura.jpg" } });
  expect(jest.mocked(captureScreen).mock.invocationCallOrder[0]).toBeLessThan(jest.mocked(router.push).mock.invocationCallOrder[0]);
});

test("tras una captura del teléfono ofrece contar algo, una vez al día", async () => {
  await renderVaho(inProvider(null));
  const [[listener]] = jest.mocked(ScreenCapture.addScreenshotListener).mock.calls;
  await act(async () => listener());
  await act(async () => listener());
  expect(toast).toHaveBeenCalledTimes(1);
});

test("la campaña espera las visitas, y cerrada no vuelve", async () => {
  const campaign = <FeedbackCampaign campaign={{ id: "agenda", name: "la nueva agenda" }} context="Agenda" offerAfter={{ visits: 2 }} />;
  const first = await renderVaho(inProvider(campaign));
  expect(screen.queryByText(/Cómo te va/)).toBeNull();
  await first.unmount();
  const second = await renderVaho(inProvider(campaign));
  await fireEvent.press(await screen.findByLabelText("No por ahora"));
  expect(screen.queryByText(/Cómo te va/)).toBeNull();
  await second.unmount();
  await renderVaho(inProvider(campaign));
  expect(screen.queryByText(/Cómo te va/)).toBeNull();
});
