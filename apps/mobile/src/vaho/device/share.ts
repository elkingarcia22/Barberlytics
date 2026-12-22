import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";

import { toast } from "~/vaho/feedback/toast";

/**
 * share-sheet (ola I, solo móvil): la hoja de compartir del sistema, que sustituye a «Copiar» (ella ya
 * trae copiar). Cerrarla sin elegir no es un error ni avisa de nada. Sin háptico: el sistema pone el suyo.
 */
export type ShareOutcome = "shared" | "dismissed";

export interface ShareRequest {
  /** El texto que va con el enlace: «Reserva conmigo en Centro». */
  message?: string;
  url?: string;
  /** El asunto en correo y el título de la hoja en Android. */
  title?: string;
}

const FAILED = "No se pudo compartir";

async function shareOnWeb({ message, url, title }: ShareRequest, text: string): Promise<ShareOutcome> {
  const { navigator } = globalThis;
  if (typeof navigator?.share === "function") {
    await navigator.share({ title, text: message, url });
    return "shared";
  }
  // Sin Web Share (Chrome en un computador), copiar es lo más parecido.
  await navigator.clipboard.writeText(text);
  toast.success("Copiado");
  return "shared";
}

export async function share(request: ShareRequest): Promise<ShareOutcome> {
  const { message, url, title } = request;
  const text = [message, url].filter(Boolean).join("\n");
  try {
    if (Platform.OS === "web") return await shareOnWeb(request, text);
    // iOS trata la dirección aparte (sale su vista previa); Android solo conoce el texto.
    const content = Platform.OS === "ios" && url ? { url, message, title } : { message: text, title };
    const result = await Share.share(content, { subject: title, dialogTitle: title });
    return result.action === Share.dismissedAction ? "dismissed" : "shared";
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return "dismissed";
    toast.error(FAILED);
    return "dismissed";
  }
}

export interface ShareFileRequest {
  /** Un archivo del teléfono (`file://…`). Uno de internet se descarga antes. */
  uri: string;
  mimeType?: string;
  dialogTitle?: string;
}

/** Comparte un archivo: el recibo, la foto del corte. El sistema no dice si se envió o se cerró. */
export async function shareFile({ uri, mimeType, dialogTitle }: ShareFileRequest): Promise<void> {
  try {
    if (!(await Sharing.isAvailableAsync())) {
      toast.error("Este teléfono no puede compartir archivos");
      return;
    }
    await Sharing.shareAsync(uri, { mimeType, dialogTitle });
  } catch {
    toast.error(FAILED);
  }
}
