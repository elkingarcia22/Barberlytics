import { formatFileSize, getFileExtension, getFileKind, type FileKind } from "@/components/upload/fileInfo";
import type { IconName } from "@/icons/iconTypes";
import { openMedia, shareUrl } from "~/vaho/media";

/** Un archivo en el teléfono: su dirección en vez del `File` del navegador. */
export interface FileItem {
  id: string;
  name: string;
  /** En bytes. */
  size: number;
  /** El tipo MIME: `application/pdf`. */
  type: string;
  uri?: string;
  status?: "ready" | "uploading" | "error";
  /** De 0 a 100, mientras sube. */
  progress?: number;
  error?: string;
}

export const FILE_ICON: Record<FileKind, IconName> = { image: "image", pdf: "file", spreadsheet: "chart", document: "file", archive: "layers", audio: "audioWave", video: "video", other: "attach" };

export function fileFacts(file: FileItem): { kind: FileKind; icon: IconName; detail: string } {
  const kind = getFileKind(file);
  const extension = getFileExtension(file.name).toUpperCase();
  // La coma decimal es la de aquí; la cuenta es la misma que en la web.
  const size = formatFileSize(file.size).replace(".", ",").replace("Bytes", "bytes");
  return { kind, icon: FILE_ICON[kind], detail: [size, extension].filter(Boolean).join(" · ") };
}

/** Una foto se ve en el visor; lo demás lo abre el sistema desde la hoja de compartir. */
export function openFile(file: FileItem): void {
  if (!file.uri) return;
  if (getFileKind(file) === "image") openMedia([{ id: file.id, src: file.uri, alt: file.name, title: file.name }]);
  else void shareUrl(file.uri, file.name);
}
