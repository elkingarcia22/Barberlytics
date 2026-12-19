import { toast } from "sonner";
import { describeError } from "@/lib/api";

/** El aviso de que una acción falló, con el título y la explicación del error: `onError: toastError`. */
export function toastError(error: unknown): void {
  const { title, description } = describeError(error);
  toast.error(title, { description });
}
