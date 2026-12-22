import { router } from "expo-router";
import * as React from "react";
import { Platform, Share } from "react-native";

import { toast } from "~/vaho/feedback";

export interface MediaItem {
  id: string;
  src: string;
  /** Qué se ve en la foto: «Corte degradado bajo». */
  alt: string;
  title?: string;
  /** «3 dic · Andrés Gómez». */
  meta?: string;
}

/** El visor es una ruta: por la URL solo va una clave y las fotos quedan aquí hasta cerrarlo. */
export interface MediaRequest {
  items: readonly MediaItem[];
  index: number;
}

const requests = new Map<string, MediaRequest>();
let counter = 0;

/** Abre el visor a pantalla completa en esa foto. */
export function openMedia(items: readonly MediaItem[], index = 0): void {
  const id = String(++counter);
  requests.set(id, { items, index });
  router.push({ pathname: "/visor/[id]", params: { id } });
}

export function useMediaRequest(id: string | undefined): MediaRequest | undefined {
  React.useEffect(
    () => () => {
      if (id) requests.delete(id);
    },
    [id],
  );
  return id ? requests.get(id) : undefined;
}

/** La hoja de compartir del sistema. Cerrarla sin elegir no es un error. */
export async function shareUrl(url: string, title: string): Promise<void> {
  try {
    // iOS comparte la dirección como archivo o enlace; Android solo conoce el texto.
    await Share.share(Platform.OS === "ios" ? { url } : { title, message: url });
  } catch {
    toast.error("No se pudo compartir");
  }
}
