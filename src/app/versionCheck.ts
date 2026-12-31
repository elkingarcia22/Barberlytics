import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "./i18n";

const CHECK_EVERY_MS = 10 * 60_000;
const ENTRY = /<script[^>]+type="module"[^>]+src="([^"]+)"/;

/** El archivo de arranque que publica un `index.html`: lleva su huella, así que cambia con cada versión. */
export const entryOf = (html: string): string | null => ENTRY.exec(html)?.[1] ?? null;

async function publishedEntry(): Promise<string | null> {
  try {
    const response = await fetch("/index.html", { cache: "no-store" });
    return response.ok ? entryOf(await response.text()) : null;
  } catch {
    return null; // Sin red se vuelve a mirar después.
  }
}

/**
 * Avisa cuando se publicó una versión nueva: al volver a la pestaña, al recuperar la red y cada 10 minutos. No recarga
 * sola —puede haber algo a medio escribir— y cada versión se avisa una vez. Solo en la app compilada.
 */
export function useNewVersionNotice(enabled: boolean = import.meta.env.PROD): void {
  const t = useAppT();
  React.useEffect(() => {
    if (!enabled) return;
    const running = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.getAttribute("src") ?? null;
    if (!running) return;
    let announced = running;
    const check = async () => {
      if (document.hidden) return;
      const published = await publishedEntry();
      if (!published || published === announced) return;
      announced = published;
      toast.info(t("pages.version.title"), {
        id: "new-version",
        description: t("pages.version.body"),
        duration: Infinity,
        action: { label: t("pages.version.reload"), onClick: () => window.location.reload() },
      });
    };
    const run = () => void check();
    const timer = window.setInterval(run, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("online", run);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("online", run);
    };
  }, [enabled, t]);
}
