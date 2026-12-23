import { router } from "expo-router";

/** Vuelve atrás. Si se llegó por un enlace o un aviso no hay a dónde volver: va al inicio de quien entró. */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
