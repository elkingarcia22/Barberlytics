import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { useTheme } from "@/themes/themeContext";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { setDocsPlatform, useDocsPlatform } from "./platformPreference";
import { BUILT_DEMO_MARKER, hasNativeDemo, LIVE_DEMO_URL, nativeDemoSrc, PlatformViewContext, usePlatformView, type PhoneChannel, type PlatformView } from "./platformViewState";

/**
 * Web y móvil en la misma ficha. El selector va debajo del encabezado y cambia todas las secciones a
 * la vez: con «Móvil», cada sección que tiene demo nativa muestra esa parte de la pieza viva en un
 * teléfono. La elección se recuerda: la siguiente ficha abre igual.
 */
export function PlatformViewProvider({ children }: { children: React.ReactNode }) {
  const view = useDocsPlatform();
  const value = React.useMemo(() => ({ view, setView: setDocsPlatform }), [view]);
  return <PlatformViewContext.Provider value={value}>{children}</PlatformViewContext.Provider>;
}

const VIEW_OPTIONS = [
  { value: "web", label: "Web" },
  { value: "movil", label: "Móvil" },
];

const VIEW_HINT: Readonly<Record<PlatformView, string>> = {
  web: "En el navegador, de 1024 px en adelante.",
  movil: "En la app de iOS y Android, y en la web por debajo de 1024 px.",
};

/** La barra debajo del encabezado de la ficha: dónde se está mirando la pieza. */
export function PlatformViewBar() {
  const { view, setView } = usePlatformView();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
      <div className="w-44 shrink-0">
        <SegmentedControl
          size="sm"
          variant="solid"
          fullWidth
          ariaLabel="Ver la ficha en"
          options={VIEW_OPTIONS}
          value={view}
          onChange={(next) => setView(next === "movil" ? "movil" : "web")}
        />
      </div>
      <p className="min-w-0 text-sm text-text-muted">{VIEW_HINT[view]}</p>
    </div>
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
  /** Para mover la demo desde la sección y oír lo que pasa en ella (`usePhoneChannel`). */
  channel?: PhoneChannel;
  /** Cambia cada vez que la demo vibra: el teléfono tiembla. */
  buzz?: number;
}

const BUZZ_FRAMES: Keyframe[] = [
  { transform: "translateX(0) rotate(0)" },
  { transform: "translateX(-3px) rotate(-0.6deg)" },
  { transform: "translateX(3px) rotate(0.6deg)" },
  { transform: "translateX(-2px) rotate(-0.3deg)" },
  { transform: "translateX(2px) rotate(0.3deg)" },
  { transform: "translateX(0) rotate(0)" },
];

/** Un teléfono con la pieza nativa viva (React Native para web). Sigue el modo y el tema de la doc. */
export function PhoneDemo({ id, section, height = 560, title, channel, buzz = 0 }: PhoneDemoProps) {
  const { resolvedMode, preset } = useTheme();
  const available = useDemosAvailable();
  const ownFrame = React.useRef<HTMLIFrameElement | null>(null);
  const frame = channel?.frameRef ?? ownFrame;
  const body = React.useRef<HTMLDivElement>(null);
  // Tiembla sin volver a montar el iframe (que recargaría la app).
  React.useEffect(() => {
    if (buzz === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.current?.animate(BUZZ_FRAMES, { duration: 320, easing: "ease-in-out" });
  }, [buzz]);
  // La URL se fija al montar: los cambios de tema van por mensaje, sin recargar la app.
  const [src] = React.useState(() => nativeDemoSrc(id, section, resolvedMode, preset.id));

  React.useEffect(() => {
    const target = frame.current?.contentWindow;
    if (!target) return;
    const origin = LIVE_DEMO_URL ? new URL(LIVE_DEMO_URL).origin : window.location.origin;
    target.postMessage({ type: "vaho:theme", modo: resolvedMode, tema: preset.id }, origin);
  }, [frame, resolvedMode, preset.id]);

  return (
    <div ref={body} className="mx-auto w-[320px] max-w-full rounded-[44px] border border-border/70 bg-text-primary/90 p-2.5 shadow-card">
      <div className="relative overflow-hidden rounded-[36px] bg-background" style={{ height }}>
        <div aria-hidden className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-text-primary/90" />
        {available === "ready" ? (
          <iframe ref={frame} title={title} src={src} loading="lazy" onLoad={channel?.resend} className="size-full border-0" />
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


/** Una sección con su versión para cada vista: la de la web o la del teléfono. */
export function ByView({ web, mobile }: { web: React.ReactNode; mobile: React.ReactNode }) {
  const { view } = usePlatformView();
  return <>{view === "movil" ? mobile : web}</>;
}
