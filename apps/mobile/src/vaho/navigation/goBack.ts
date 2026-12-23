import { router } from "expo-router";

import { isEmbedded } from "~/embed/embed";
import { toast } from "~/vaho/feedback/toast";

/** Vuelve atrás. Si se llegó por un enlace o un aviso no hay a dónde volver: va al inicio de quien entró. En una muestra de la doc se queda y lo dice. */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else if (isEmbedded) toast("Vuelve a la pantalla anterior");
  else router.replace("/");
}
