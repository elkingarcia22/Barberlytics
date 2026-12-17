import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { RouteSkeleton } from "./RouteSkeleton";
import { isFullWidthRoute } from "./routeWidth";
import { saveBootSnapshot } from "./bootSnapshot";

/** Se espera a que los bloques hayan entrado (`--skeleton-delay` + su fundido) antes de la foto. */
const SNAPSHOT_AFTER_MS = 500;

/**
 * El marco de la app mientras todavía no existe (el arranque, la comprobación de la sesión): el menú
 * abierto —como lo monta el `AdminShell` antes de recogerse solo—, la cabecera y la columna de
 * contenido con el mismo margen y el mismo ancho, y dentro la silueta de la pantalla que se va a abrir.
 * Así lo primero que se ve ya tiene la forma de lo que llega, en vez de un fondo liso.
 */

/** Anchos de los nombres del menú, para que no parezca una rejilla. */
const NAV_WIDTHS = ["w-20", "w-24", "w-16", "w-24", "w-14", "w-20", "w-24", "w-16", "w-14", "w-24"] as const;

function SidebarSkeleton() {
  return (
    <aside aria-hidden className="hidden w-60 shrink-0 flex-col gap-4 border-r border-border/60 bg-surface p-3 pt-4 lg:flex">
      <div className="flex items-center gap-2.5 px-1">
        <Skeleton className="size-9 rounded-xl" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-14" />
        </div>
      </div>
      <Skeleton className="h-9 w-full rounded-xl" />
      <div className="flex flex-col gap-1">
        {NAV_WIDTHS.map((width, index) => (
          <div key={index} className="flex h-9 items-center gap-3 px-2">
            <Skeleton className="size-4 rounded" />
            <Skeleton className={cn("h-3", width)} />
          </div>
        ))}
      </div>
      <Skeleton className="mt-auto h-9 w-full rounded-lg" />
    </aside>
  );
}

function HeaderSkeleton() {
  return (
    <header aria-hidden className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 px-4 sm:px-6">
      <Skeleton className="size-8 rounded-lg lg:hidden" />
      <Skeleton className="hidden h-9 w-72 rounded-lg md:block" />
      <div className="ml-auto flex items-center gap-2">
        <Skeleton className="hidden h-8 w-28 rounded-full sm:block" />
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>
    </header>
  );
}

export function AppShellSkeleton({ pathname, label }: { pathname: string; label?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  // La foto para la próxima carga: `public/boot-skeleton.js` la dibuja antes de que llegue el JavaScript.
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (ref.current) saveBootSnapshot(ref.current, pathname);
    }, SNAPSHOT_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  return (
    <div ref={ref} className="flex h-dvh overflow-hidden bg-background">
      <SidebarSkeleton />
      <div className="page-atmosphere flex min-w-0 flex-1 flex-col">
        <HeaderSkeleton />
        <div className="min-h-0 flex-1 overflow-hidden px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className={cn("mx-auto w-full", isFullWidthRoute(pathname) ? "max-w-full" : "max-w-normal")}>
            <RouteSkeleton pathname={pathname} label={label} />
          </div>
        </div>
      </div>
    </div>
  );
}
