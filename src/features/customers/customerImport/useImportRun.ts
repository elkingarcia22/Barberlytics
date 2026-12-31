import { useChunkRun, type ChunkRun } from "@/lib/import/useChunkRun";
import { importChunk, startImport, useRefreshImports, type CustomerImport } from "../importApi";

/** La carga de una importación de clientes, por tandas (`useChunkRun`). */
export function useImportRun(initial: CustomerImport): ChunkRun<CustomerImport> {
  const refresh = useRefreshImports();
  return useChunkRun(initial, { start: startImport, chunk: importChunk, onSettled: () => refresh(true) });
}
