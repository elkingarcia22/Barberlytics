import { router, useNavigation, type Href } from "expo-router";
import * as React from "react";

/**
 * Una hoja viva: una ruta cuyo contenido pinta la pantalla que la abre, con su estado. Aquí queda ese
 * contenido con una clave que va en la URL, y se avisa a la hoja cada vez que cambia. La usan los
 * filtros y el detalle de una cifra.
 */
interface LiveStore<T> {
  entries: Map<string, T>;
  listeners: Set<() => void>;
}

export interface LiveSheet<T> {
  /** En la pantalla: deja el contenido al día y devuelve la función que abre la hoja. Vale tal cual en un `onPress`. */
  useSheet: (entry: T) => () => void;
  /** Lo mismo, pero se abre en un punto: lo que se le pase va a la URL (`{ topic: "vip" }`). */
  useSheetAt: (entry: T) => (params: Record<string, string>) => void;
  /** En la hoja: lo que hay que pintar, o `undefined` si la pantalla ya no está. */
  useEntry: (id: string | undefined) => T | undefined;
}

let counter = 0;

function nextId(name: string): string {
  counter += 1;
  return `${name}${counter}`;
}

export function createLiveSheet<T>(name: string, pathname: string): LiveSheet<T> {
  // Un solo almacén por app, colgado de `globalThis`: el módulo puede cargarse dos veces (la ruta va en
  // su propio trozo y Fast Refresh lo recarga), y con dos copias la hoja leía una y la pantalla escribía
  // en la otra.
  const holder = globalThis as typeof globalThis & { __vahoLiveSheets?: Record<string, LiveStore<unknown>> };
  const stores = (holder.__vahoLiveSheets ??= {});
  const store = (stores[name] ??= { entries: new Map(), listeners: new Set() }) as LiveStore<T>;

  const subscribe = (listener: () => void) => {
    store.listeners.add(listener);
    return () => {
      store.listeners.delete(listener);
    };
  };

  function useSheetAt(entry: T): (params: Record<string, string>) => void {
    const [id] = React.useState(() => nextId(name));
    const navigation = useNavigation();
    // La pila congela la pantalla de abajo mientras la hoja está encima, y su contenido es el de esta
    // pantalla: sin congelar, cada cambio en la hoja vuelve a pintar las dos.
    React.useLayoutEffect(() => {
      navigation.setOptions({ freezeOnBlur: false });
    }, [navigation]);
    // Cada render de la pantalla deja el contenido al día en la hoja abierta.
    React.useEffect(() => {
      store.entries.set(id, entry);
      store.listeners.forEach((notify) => notify());
    });
    React.useEffect(() => () => void store.entries.delete(id), [id]);
    return (params) => router.push({ pathname, params: { ...params, id } } as Href);
  }

  function useSheet(entry: T): () => void {
    const openAt = useSheetAt(entry);
    return () => openAt({});
  }

  // La foto es la entrada misma: cada cambio trae un objeto nuevo. Leerla aparte del hook no sirve: el
  // React Compiler (encendido en Expo 58) recuerda `entries.get(id)` mientras `id` no cambie.
  function useEntry(id: string | undefined): T | undefined {
    const read = React.useCallback(() => (id ? store.entries.get(id) : undefined), [id]);
    return React.useSyncExternalStore(subscribe, read, read);
  }

  return { useSheet, useSheetAt, useEntry };
}
