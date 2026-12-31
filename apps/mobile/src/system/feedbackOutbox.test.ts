import AsyncStorage from "@react-native-async-storage/async-storage";

import type { FeedbackValues } from "~/vaho/feedback-loop/feedbackStore";

import { keptFile, saveFeedback } from "./feedbackOutbox";

const VALUES: FeedbackValues = { type: "bug", section: "", comment: "No abre la caja", attachments: [], includePage: true, canContact: false };
const CAPTURE = { id: "captura", name: "Captura de Caja.jpg", size: 0, type: "image/jpeg", uri: "file:///tmp/c.jpg" };
const savedOf = async (userId: string) => JSON.parse((await AsyncStorage.getItem(`vaho.queue.comentarios.${userId}`)) ?? "[]");

beforeEach(() => AsyncStorage.clear());

test("el comentario queda en el teléfono, con la captura copiada fuera de la carpeta temporal", async () => {
  await expect(saveFeedback("u-1", { ...VALUES, attachments: [CAPTURE] }, "Caja")).resolves.toBe("queued");
  const [{ value }] = await savedOf("u-1");
  expect(value).toMatchObject({ context: "Caja", values: { comment: "No abre la caja" } });
  // Solo el nombre: la carpeta de la app cambia de dirección con cada actualización de iOS.
  const [file] = value.values.attachments;
  expect(file.uri).toMatch(/^[\w-]+\.jpg$/);
  expect(keptFile(file).uri).toBe(`file:///documentos/comentarios/${file.uri}`);
});

test("cada persona tiene los suyos", async () => {
  await saveFeedback("u-2", VALUES);
  await saveFeedback("u-3", { ...VALUES, comment: "Otra cosa" });
  expect(await savedOf("u-2")).toHaveLength(1);
  expect((await savedOf("u-3"))[0].value.values.comment).toBe("Otra cosa");
});
