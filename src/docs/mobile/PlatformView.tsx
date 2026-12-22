import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { useTheme } from "@/themes/themeContext";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { useDocsPlatform } from "./platformPreference";
import { BUILT_DEMO_MARKER, hasNativeDemo, LIVE_DEMO_URL, nativeDemoSrc, PlatformViewContext, usePlatformView, type PlatformView } from "./platformViewState";

/**
 * Web y móvil en la misma ficha. Un selector en la cabecera cambia todas las secciones a la vez:
 * con «Móvil», cada sección que tiene demo nativa muestra el teléfono con esa parte de la pieza viva.
 * La plataforma elegida arriba en la doc manda; con «Todas», decide el selector de la ficha.
 */
export function PlatformViewProvider({ children }: { children: React.ReactNode }) {
  const platform = useDocsPlatform();
  // Con «Web» o «Móvil» arriba manda esa; con «Todas», la elige el selector de la ficha.
  const [chosen, setView] = React.useState<PlatformView>("web");
  const view: PlatformView = platform === "todas" ? chosen : platform;
  const value = React.useMemo(() => ({ view, setView, fixed: platform !== "todas" }), [view, platform]);
  return <PlatformViewContext.Provider value={value}>{children}</PlatformViewContext.Provider>;
}

const VIEW_OPTIONS = [
  { value: "web", label: "Web" },
  { value: "movil", label: "Móvil" },
];

export function PlatformViewToggle() {
  const { view, setView, fixed } = usePlatformView();
  if (fixed) return null;
  return (
    <SegmentedControl
      size="sm"
      variant="solid"
      ariaLabel="Ver la ficha en"
      options={VIEW_OPTIONS}
      value={view}
      onChange={(next) => setView(next === "movil" ? "movil" : "web")}
    />
  );
}

/* ── El teléfono ───────────────────────────────────────────────────────────────────────── */

type Availability = "checking" | "ready" | "missing";
let availability: Promise<boolean> | undefined;

/** Si la app compilada está servida. Se pregunta una vez por visita. */
function useDemosAvailable(): Availability {
  const [state, setState] = React.useState<Availability>(LIVE_DEMO_URL ? "ready" : "checking");
  React.useEffect(() => {
    if (LIVE_DEMO_URL) return;
    // `metadata.json` solo existe si la app está compilada: un `index.html` lo devuelve también el
    // respaldo de la doc (todo lo que no existe sirve la doc), y daría por buena una app que no está.
    availability ??= fetch(BUILT_DEMO_MARKER, { method: "HEAD" })
      .then((response) => response.ok && (response.headers.get("content-type") ?? "").includes("json"))
      .catch(() => false);
    let alive = true;
    void availability.then((ok) => alive && setState(ok ? "ready" : "missing"));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export interface PhoneDemoProps {
  id: string;
  /** Qué parte de la demo mostrar («tipos», «tamanos», «estados», «en-accion»); sin ella, entera. */
  section?: string;
  /** Alto de la pantalla del teléfono, en px. */
  height?: number;
  title: string;
}

/** Un teléfono con la pieza nativa viva (React Native para web). Sigue el modo y el tema de la doc. */
export function PhoneDemo({ id, section, height = 560, title }: PhoneDemoProps) {
  const { resolvedMode, preset } = useTheme();
  const available = useDemosAvailable();
  const frame = React.useRef<HTMLIFrameElement>(null);
  // La URL se fija al montar: los cambios de tema van por mensaje, sin recargar la app.
  const [src] = React.useState(() => nativeDemoSrc(id, section, resolvedMode, preset.id));

  React.useEffect(() => {
    const target = frame.current?.contentWindow;
    if (!target) return;
    const origin = LIVE_DEMO_URL ? new URL(LIVE_DEMO_URL).origin : window.location.origin;
    target.postMessage({ type: "vaho:theme", modo: resolvedMode, tema: preset.id }, origin);
  }, [resolvedMode, preset.id]);

  return (
    <div className="mx-auto w-[320px] max-w-full rounded-[44px] border border-border/70 bg-text-primary/90 p-2.5 shadow-card">
      <div className="relative overflow-hidden rounded-[36px] bg-background" style={{ height }}>
        <div aria-hidden className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-text-primary/90" />
        {available === "ready" ? (
          <iframe ref={frame} title={title} src={src} loading="lazy" className="size-full border-0" />
        ) : (
          <div className="flex size-full items-center justify-center p-8 text-center text-sm text-text-muted">
            {available === "checking" ? "Abriendo la app…" : "La app de piezas no está compilada aquí. Córrela con npm run movil:demos."}
          </div>
        )}
      </div>
    </div>
  );
}

export interface WithMobileProps {
  id: string;
  section?: string;
  title: string;
  /** Lo que cambia en el teléfono, al lado del teléfono. */
  aside?: React.ReactNode;
  height?: number;
  /** La sección de la web. */
  children: React.ReactNode;
}

/** La sección de la web o, con la vista «Móvil», la misma sección en el teléfono. */
export function WithMobile({ id, section, title, aside, height, children }: WithMobileProps) {
  const { view } = usePlatformView();
  if (view === "web" || !hasNativeDemo(id)) return <>{children}</>;
  return (
    <div className="grid items-start gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
      <PhoneDemo id={id} section={section} title={title} height={height} />
      {aside && <div className="space-y-3 text-sm text-text-secondary">{aside}</div>}
    </div>
  );
}

/** «Importar» con la vista «Móvil»: el import de la app y dónde vive el archivo. */
export function WithNativeImport({ id, children }: { id: string; children: React.ReactNode }) {
  const { view } = usePlatformView();
  const native = NATIVE_IMPLEMENTATIONS[id];
  if (view === "web" || !native) return <>{children}</>;
  return (
    <div className="space-y-3">
      <pre className="overflow-x-auto rounded-xl bg-muted px-4 py-3 text-xs text-text-primary">
        <code>{native.importPath}</code>
      </pre>
      <p className="text-xs text-text-muted">{native.sourcePath}</p>
      {native.notes && <p className="text-sm text-text-secondary">{native.notes}</p>}
    </div>
  );
}

