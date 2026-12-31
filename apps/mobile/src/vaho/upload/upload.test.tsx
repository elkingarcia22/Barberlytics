import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as DocumentPicker from "expo-document-picker";
import { ImageManipulator } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as React from "react";
import { AccessibilityInfo, Alert } from "react-native";

import { renderVaho } from "~/test/render";

import { CameraCapture, FileUpload, UploadProgress, type CapturedShot, type FileItem, type FileUploadProps } from ".";
import { cropImage } from "./ImageCropper";
import { pickerTypes } from "./pickFiles";

const photo = (fileName: string, fileSize = 1000) => ({ uri: `file:///${fileName}`, fileName, fileSize, mimeType: "image/jpeg", type: "image", width: 1, height: 1 });
const library = (...assets: object[]) => jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({ canceled: false, assets } as never);

function Harness(props: Partial<FileUploadProps>) {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return <FileUpload label="Elegir fotos" {...props} files={files} onFilesChange={setFiles} />;
}

beforeEach(() => jest.clearAllMocks());

test("elegir suma archivos, quitar los saca y cancelar no dice nada", async () => {
  await renderVaho(<Harness multiple maxFiles={2} />);
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  expect(screen.queryByRole("alert")).toBeNull();
  library(photo("uno.jpg"));
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  expect(await screen.findByText("uno.jpg")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Quitar uno.jpg"));
  expect(screen.queryByText("uno.jpg")).toBeNull();
});

test("con más de las que caben lo dice y no pierde las que había", async () => {
  await renderVaho(<Harness multiple maxFiles={2} />);
  library(photo("uno.jpg"));
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  await screen.findByText("uno.jpg");
  library(photo("dos.jpg"), photo("tres.jpg"));
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  expect(await screen.findByText(/Máximo 2 archivos/)).toBeTruthy();
  expect(screen.getByText("uno.jpg")).toBeTruthy();
});

test("lo que se quita mientras se procesa otra foto no vuelve", async () => {
  await renderVaho(<Harness multiple maxFiles={2} />);
  library(photo("uno.jpg"), photo("dos.jpg"));
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  await fireEvent.press(await screen.findByLabelText("Quitar uno.jpg"));
  let finish: (result: unknown) => void = () => undefined;
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockReturnValueOnce(new Promise((resolve) => (finish = resolve)) as never);
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  await fireEvent.press(screen.getByLabelText("Quitar dos.jpg"));
  await act(async () => finish({ canceled: false, assets: [photo("tres.jpg")] }));
  expect(await screen.findByText("tres.jpg")).toBeTruthy();
  expect(screen.queryByText("dos.jpg")).toBeNull();
});

test("recortar mide la foto de verdad: en Android la pantalla la carga reducida", async () => {
  const cut = { crop: jest.fn(), renderAsync: jest.fn(() => Promise.resolve({ saveAsync: () => Promise.resolve({ uri: "file:///corte.jpg" }) })) };
  cut.crop.mockReturnValue(cut);
  const full = { width: 4000, height: 3000 };
  jest.mocked(ImageManipulator.manipulate).mockReturnValueOnce({ renderAsync: () => Promise.resolve(full) } as never).mockReturnValueOnce(cut as never);
  await expect(cropImage("file:///foto.jpg", { area: { x: 100, y: 0, width: 300, height: 300 }, photo: { width: 400, height: 300 }, rotation: 0, zoom: 1 })).resolves.toBe("file:///corte.jpg");
  expect(cut.crop).toHaveBeenCalledWith({ originX: 1000, originY: 0, width: 3000, height: 3000 });
});

test("una foto pesada se reduce sola; un archivo que no es, se rechaza", async () => {
  const saveAsync = jest.fn(() => Promise.resolve({ uri: "file:///chica.jpg" }));
  const context = { resize: jest.fn(), renderAsync: jest.fn(() => Promise.resolve({ saveAsync })) };
  context.resize.mockReturnValue(context);
  jest.mocked(ImageManipulator.manipulate).mockReturnValue(context as never);
  const view = await renderVaho(<Harness maxSizeMB={1} />);
  library(photo("grande.HEIC", 9_000_000));
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  expect(await screen.findByText("grande.jpg")).toBeTruthy();
  expect(context.resize).toHaveBeenCalledTimes(1);

  await view.unmount();
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///a.exe", name: "a.exe", size: 5, mimeType: "application/x", lastModified: 0 }] } as never);
  await renderVaho(<Harness accept={[".csv"]} />);
  await fireEvent.press(screen.getByLabelText("Elegir fotos"));
  expect(await screen.findByText(/no está permitido/)).toBeTruthy();
});

test("los tipos del selector salen de las extensiones, y lo desconocido abre todo", () => {
  expect(pickerTypes([".csv", ".pdf"])).toEqual(expect.arrayContaining(["text/csv", "application/pdf"]));
  expect(pickerTypes([".csv", ".xyz"])).toEqual(["*/*"]);
  expect(pickerTypes([])).toEqual(["*/*"]);
});

test("con la cámara negada para siempre se ofrecen los ajustes", async () => {
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValueOnce({ granted: false, canAskAgain: false } as never);
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  await renderVaho(<CameraCapture value={[]} onCapture={jest.fn()} />);
  await fireEvent.press(screen.getByLabelText("Tomar foto: Foto"));
  await waitFor(() => expect(alert).toHaveBeenCalled());
  expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
});

test("las tomas salen en su orden aunque se hagan en otro", async () => {
  const shots = [{ id: "front", label: "Frente" }, { id: "back", label: "Atrás" }];
  const onCapture = jest.fn<void, [readonly CapturedShot[]]>();
  function Camera() {
    const [value, setValue] = React.useState<readonly CapturedShot[]>([{ ...shots[1], file: { id: "x", name: "x.jpg", size: 1, type: "image/jpeg", uri: "file:///x.jpg" } }]);
    return (
      <CameraCapture
        shots={shots}
        value={value}
        onCapture={(next) => {
          setValue(next);
          onCapture(next);
        }}
      />
    );
  }
  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValueOnce({ canceled: false, assets: [photo("f.jpg")] } as never);
  await renderVaho(<Camera />);
  await fireEvent.press(screen.getByLabelText("Tomar foto: Frente"));
  await screen.findByLabelText("Frente, foto tomada");
  expect(onCapture.mock.lastCall?.[0].map((shot) => shot.id)).toEqual(["front", "back"]);
});

test("la subida anuncia el final, no los pasos", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
  const view = await renderVaho(<UploadProgress value={10} label="Foto" />);
  await act(() => view.rerender(<UploadProgress value={90} label="Foto" />));
  expect(announce).not.toHaveBeenCalled();
  await view.rerender(<UploadProgress value={90} label="Foto" status="error" error="Se cortó." onRetry={jest.fn()} />);
  expect(announce).toHaveBeenCalledWith("Foto: Se cortó.");
  expect(screen.getByText("Intentar de nuevo")).toBeTruthy();
});
