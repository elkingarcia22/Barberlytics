import { Linking } from "react-native";

import { toast } from "~/vaho/feedback";

/** Abre en el navegador una página de la web. Sin dirección (`webUrl`), dice dónde está en vez de no hacer nada. */
export async function openWeb(webUrl: string | null, href: string, label: string): Promise<void> {
  if (!webUrl) {
    toast(`${label} se abre desde la computadora, con tu misma cuenta.`);
    return;
  }
  try {
    await Linking.openURL(`${webUrl}${href}`);
  } catch {
    toast.error(`No pudimos abrir ${label}. Ábrelo desde la computadora.`);
  }
}
