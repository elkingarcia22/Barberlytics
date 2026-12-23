import { Platform } from "react-native";
import type * as ViewShot from "react-native-view-shot";

import { tolerant } from "~/vaho/device/tolerant";
import type { FileItem } from "~/vaho/upload/fileItem";

const load = tolerant<typeof ViewShot>(() => require("react-native-view-shot"));

/** Una foto de la pantalla tal como está ahora: hay que tomarla antes de abrir la hoja, que la taparía. */
export async function captureScreen(context?: string): Promise<FileItem | null> {
  const module = Platform.OS === "web" ? null : load();
  if (!module) return null;
  const title = `Captura de ${context ?? "la pantalla"}`;
  try {
    const uri = await module.captureScreen({ format: "jpg", quality: 0.7, result: "tmpfile" });
    return { id: "captura", uri: uri.startsWith("file:") ? uri : `file://${uri}`, name: `${title}.jpg`, type: "image/jpeg", size: 0 };
  } catch {
    return null; // Sin captura se puede comentar igual.
  }
}
