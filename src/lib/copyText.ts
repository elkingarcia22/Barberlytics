/** Copia al portapapeles; `false` si el navegador no deja (sin permiso o sin HTTPS). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
