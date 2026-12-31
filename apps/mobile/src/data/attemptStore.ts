import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AttemptStore } from "@/lib/api/attempts";

const KEY = "vaho.attempts";

/**
 * Las claves de los cobros sin respuesta, en el teléfono: si el sistema cierra la app a mitad de uno, al
 * volver se repite la misma clave y el servidor no lo guarda dos veces. No lleva datos del cliente ni de la
 * venta: solo la dirección, la clave y la hora.
 */
export const attemptStore: AttemptStore = {
  read: () => AsyncStorage.getItem(KEY),
  write: (value) => AsyncStorage.setItem(KEY, value),
};
