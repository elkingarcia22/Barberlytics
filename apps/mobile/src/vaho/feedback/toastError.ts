import { describeError } from "@/lib/api/errors";

import { toast } from "./toast";

/** El aviso de que una acción falló, con el título y la explicación del error. El mismo que en la web. */
export function toastError(error: unknown): void {
  const { title, description } = describeError(error);
  toast.error(title, { description });
}
