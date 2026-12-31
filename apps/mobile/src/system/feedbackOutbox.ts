import { Directory, File, Paths } from "expo-file-system";
import * as React from "react";
import { Platform } from "react-native";

import { createOfflineQueue, type OfflineQueue } from "~/vaho/device/offlineQueue";
import type { FeedbackValues } from "~/vaho/feedback-loop/feedbackStore";
import type { FileItem } from "~/vaho/upload/fileItem";

/**
 * Los comentarios que esperan en el teléfono. Todavía no hay a dónde mandarlos, así que se guardan y la app lo dice.
 * Cada persona tiene los suyos: quien entre después en el mismo teléfono no los ve ni los envía.
 */
export interface SavedFeedback {
  values: FeedbackValues;
  context?: string;
}

/** Quien los envía. Mientras sea `null`, nada sale. Los adjuntos se leen con `keptFile`. */
const send: null | Parameters<typeof createOfflineQueue<SavedFeedback>>[1] = null;
export const canSendFeedback = send !== null;

const FOLDER = "comentarios";
const outboxes = new Map<string, OfflineQueue<SavedFeedback>>();

export function feedbackOutbox(userId: string): OfflineQueue<SavedFeedback> {
  const known = outboxes.get(userId);
  if (known) return known;
  const outbox = createOfflineQueue<SavedFeedback>(`comentarios.${userId}`, send);
  outboxes.set(userId, outbox);
  return outbox;
}

/** Cuántos comentarios suyos esperan en el teléfono. */
export function useSavedFeedback(userId: string): number {
  const { subscribe, count } = feedbackOutbox(userId).pending;
  return React.useSyncExternalStore(subscribe, count, count);
}

const newName = (file: FileItem) => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${/\.\w+$/.exec(file.name)?.[0] ?? ""}`;

/**
 * La captura y las fotos llegan en una carpeta temporal que el sistema vacía: se copian a la de la app. Se guarda solo
 * el nombre, porque en iOS la dirección completa cambia con cada actualización.
 */
async function keepFile(file: FileItem): Promise<FileItem> {
  if (!file.uri || Platform.OS === "web") return file;
  const folder = new Directory(Paths.document, FOLDER);
  folder.create({ intermediates: true, idempotent: true });
  const name = newName(file);
  await new File(file.uri).copy(new File(folder, name));
  return { ...file, uri: name };
}

/** El adjunto guardado, para enviarlo. */
export const keptFile = (file: FileItem): File => new File(Paths.document, FOLDER, file.uri ?? "");

/** Guarda el comentario con sus adjuntos. Si algo no cabe o no se puede copiar, falla y la hoja conserva lo escrito. */
export async function saveFeedback(userId: string, values: FeedbackValues, context?: string): Promise<"sent" | "queued"> {
  const attachments = await Promise.all(values.attachments.map(keepFile));
  return feedbackOutbox(userId).submit({ values: { ...values, attachments }, context });
}
