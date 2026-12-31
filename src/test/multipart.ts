import { vi } from "vitest";
import { File as NodeFile } from "node:buffer";

/**
 * jsdom trae sus propios `FormData` y `File`, que el `fetch` de Node no sabe mandar. Con esto, subir un archivo en una
 * prueba viaja como en el navegador. Se deshace con `vi.unstubAllGlobals()`.
 */
export async function useNativeMultipart(): Promise<void> {
  const native = await new Response(new URLSearchParams()).formData();
  vi.stubGlobal("FormData", native.constructor);
  vi.stubGlobal("File", NodeFile);
}

export const uploadFile = (name: string, data: string | ArrayBuffer | Uint8Array): File => new NodeFile([typeof data === "string" ? data : new Uint8Array(data)], name) as unknown as File;
