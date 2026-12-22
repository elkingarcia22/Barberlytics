import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Linking, Platform } from "react-native";

import { getFileKind } from "@/components/upload/fileInfo";
import { confirm } from "~/vaho/overlays/confirm";

import type { FileItem } from "./fileItem";

/**
 * Los selectores del sistema. El de Fotos y el de Archivos no piden permiso: solo entregan lo elegido. La
 * cámara lo pide al usarla. Cancelar no es un error: devuelve una lista vacía.
 */
export type CropMode = "square" | "circle";

export interface PickImagesOptions {
  multiple?: boolean;
  limit?: number;
  /** Encuadra antes de entregar. iOS solo recorta en cuadrado; con varias fotos no se recorta. */
  crop?: CropMode;
  video?: boolean;
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function sizeOf(uri: string): Promise<number> {
  try {
    if (Platform.OS === "web") return (await (await fetch(uri)).blob()).size;
    return new File(uri).size ?? 0;
  } catch {
    return 0;
  }
}

async function fromAsset(asset: ImagePicker.ImagePickerAsset): Promise<FileItem> {
  const isVideo = asset.type === "video";
  const type = asset.mimeType ?? (isVideo ? "video/mp4" : "image/jpeg");
  const extension = type.split("/")[1]?.replace("jpeg", "jpg").replace("quicktime", "mov") ?? "jpg";
  return { id: newId(), uri: asset.uri, name: asset.fileName ?? `${isVideo ? "video" : "foto"}.${extension}`, type, size: asset.fileSize ?? (await sizeOf(asset.uri)) };
}

const cropOptions = (crop?: CropMode): ImagePicker.ImagePickerOptions => (crop ? { allowsEditing: true, aspect: [1, 1], shape: crop === "circle" ? "oval" : "rectangle" } : {});

export async function pickImages({ multiple = false, limit, crop, video = false }: PickImagesOptions = {}): Promise<FileItem[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: video ? ["images", "videos"] : ["images"],
    allowsMultipleSelection: multiple && !crop,
    selectionLimit: multiple && !crop ? (limit ?? 0) : 1,
    // El teléfono guarda en HEIC; así llega en un formato que el resto sabe abrir.
    preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
    ...cropOptions(crop),
  });
  return result.canceled ? [] : Promise.all(result.assets.map(fromAsset));
}

/** Abre la cámara. Con el permiso negado para siempre, ofrece los ajustes del teléfono. */
export async function takePhoto({ crop }: { crop?: CropMode } = {}): Promise<FileItem | null> {
  if (Platform.OS !== "web") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      if (permission.canAskAgain) return null;
      const open = await confirm({ title: "La cámara está apagada", message: "Actívala en los ajustes del teléfono para tomar la foto.", confirmLabel: "Abrir ajustes", cancelLabel: "Ahora no" });
      if (open) await Linking.openSettings();
      return null;
    }
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.9, ...cropOptions(crop) });
  return result.canceled ? null : fromAsset(result.assets[0]);
}

const MIME: Readonly<Record<string, readonly string[]>> = {
  ".csv": ["text/csv", "text/comma-separated-values", "application/csv"],
  ".pdf": ["application/pdf"],
  ".xls": ["application/vnd.ms-excel"],
  ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
};

/** Los tipos que entiende el selector. Una extensión sin tipo conocido abre todos: la validación filtra. */
export function pickerTypes(accept: readonly string[]): string[] {
  const types = accept.flatMap((entry) => (entry.startsWith(".") ? (MIME[entry.toLowerCase()] ?? ["*/*"]) : [entry]));
  return types.length === 0 || types.includes("*/*") ? ["*/*"] : [...new Set(types)];
}

export async function pickDocuments({ accept = [], multiple = false }: { accept?: readonly string[]; multiple?: boolean } = {}): Promise<FileItem[]> {
  const result = await DocumentPicker.getDocumentAsync({ type: pickerTypes(accept), multiple, copyToCacheDirectory: true, base64: false });
  if (result.canceled) return [];
  return Promise.all(result.assets.map(async (asset) => ({ id: newId(), uri: asset.uri, name: asset.name, type: asset.mimeType ?? "", size: asset.size ?? (await sizeOf(asset.uri)) })));
}

/** Lados que se prueban, de más a menos detalle, hasta caber en el tope. */
const SHRINK_WIDTHS = [2048, 1600, 1200, 800] as const;
const SHRINK_QUALITY = 0.8;

/** Reduce una foto hasta que quepa. Lo que no es foto, o ya cabe, sale igual. */
export async function shrinkToFit(file: FileItem, maxBytes: number): Promise<FileItem> {
  if (!file.uri || file.size <= maxBytes || getFileKind(file) !== "image") return file;
  let smallest = file;
  for (const width of SHRINK_WIDTHS) {
    const image = await ImageManipulator.manipulate(file.uri).resize({ width }).renderAsync();
    const saved = await image.saveAsync({ compress: SHRINK_QUALITY, format: SaveFormat.JPEG });
    smallest = { ...file, uri: saved.uri, type: "image/jpeg", name: file.name.replace(/\.[^.]+$/, "") + ".jpg", size: await sizeOf(saved.uri) };
    if (smallest.size > 0 && smallest.size <= maxBytes) return smallest;
  }
  return smallest;
}
