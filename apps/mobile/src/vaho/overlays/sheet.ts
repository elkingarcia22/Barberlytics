import type { NativeStackNavigationOptions } from "expo-router";
import { Platform } from "react-native";

/**
 * bottom-sheet como ruta: un drawer, un modal o un panel se abre como pantalla de la pila con
 * `presentation: "formSheet"` (ola A, decisión 1). Trae alturas, asa, deslizar para cerrar, atrás de
 * Android y URL. «fit» es lo que mida el contenido.
 */
export type SheetDetent = "fit" | "half" | "full" | number;

const FRACTION: Record<Exclude<SheetDetent, "fit" | number>, number> = { half: 0.5, full: 1 };

export function sheetScreenOptions({
  detents = ["half", "full"],
  initialDetent = 0,
  grabber = true,
}: { detents?: readonly SheetDetent[]; initialDetent?: number; grabber?: boolean } = {}): NativeStackNavigationOptions {
  // Android admite tres alturas como máximo.
  const usable = Platform.OS === "android" ? detents.slice(0, 3) : detents;
  const allowed = usable.includes("fit") ? "fitToContents" : usable.map((detent) => (typeof detent === "number" ? detent : FRACTION[detent as "half" | "full"]));
  return {
    presentation: "formSheet",
    sheetAllowedDetents: allowed,
    sheetInitialDetentIndex: initialDetent,
    sheetGrabberVisible: grabber,
    sheetCornerRadius: 24,
    headerShown: false,
  };
}
