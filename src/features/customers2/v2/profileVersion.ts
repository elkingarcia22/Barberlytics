import { useSearchParams } from "react-router";

/**
 * Qué ficha se ve: la actual o la nueva (v2), que conviven mientras se prueba la segunda. Va en la URL (`?ficha=nueva`)
 * para poder compartirla, y se recuerda en el navegador para que al pasar de cliente no vuelva a la actual.
 */
export type ProfileVersion = "actual" | "nueva";
export const VERSION_PARAM = "ficha";
const STORAGE_KEY = "thema.clientes2.ficha.v1";

const isVersion = (value: string | null): value is ProfileVersion => value === "actual" || value === "nueva";

function stored(): ProfileVersion | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isVersion(value) ? value : null;
  } catch {
    return null;
  }
}

export function useProfileVersion(): [ProfileVersion, (next: ProfileVersion) => void] {
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get(VERSION_PARAM);
  const version: ProfileVersion = isVersion(fromUrl) ? fromUrl : (stored() ?? "actual");
  const setVersion = (next: ProfileVersion) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Sin almacenamiento (ventana privada): basta con la URL.
    }
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        updated.set(VERSION_PARAM, next);
        return updated;
      },
      { replace: true }
    );
  };
  return [version, setVersion];
}

/** Las pestañas de cada ficha, en la URL (`?pestana=`). */
export const TABS_BY_VERSION = {
  actual: ["resumen", "visitas", "cortes", "fidelidad", "mensajes"],
  nueva: ["resumen", "recorrido", "visitas", "notas", "fidelidad", "contacto"],
} as const satisfies Record<ProfileVersion, readonly string[]>;

export type ProfileTab = (typeof TABS_BY_VERSION)[ProfileVersion][number];
