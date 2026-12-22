import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { isApiError } from "@/lib/api";

/** Pinta en su campo los errores `fields` del servidor. Devuelve si había alguno. */
export function applyServerFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): boolean {
  const fields = isApiError(error) ? error.fieldErrors : undefined;
  if (!fields) return false;
  for (const [name, messages] of Object.entries(fields)) {
    setError(name as Path<T>, { type: "server", message: messages[0] });
  }
  return true;
}

export { attemptsLeftFrom, isLockedError, retryAfterFrom } from "./authFailure";
