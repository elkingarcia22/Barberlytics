import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "./styles/globals.css";
import { env } from "./lib/api/env";
import { apiTransport } from "./lib/api";
import { authApi } from "./features/auth/api";
import { sessionTokenStorage } from "./features/auth/tokenStorage";

async function openDevSession() {
  if (sessionTokenStorage.get()) return;
  try {
    const session = await authApi.loginWithProvider("google", "dev-session");
    sessionTokenStorage.set(session.accessToken);
  } catch {
    /* sin sesión de desarrollo se muestra el login de siempre */
  }
}

/** Cuentas de la demo pública (`/demo?rol=…`), una por rol del equipo. */
const DEMO_PHONES: Record<string, string> = {
  dueno: "+573001234567",
  recepcion: "+573005550103",
  comision: "+573005550104",
  renta: "+573005550130",
};
const DEMO_OTP = "246810";

/**
 * Demo pública: `/demo?rol=recepcion&ir=/calendario` abre la sesión de prueba de
 * ese rol (solo con el backend simulado) y deja al visitante en la pantalla
 * pedida. Lo que cambie vive solo en su pestaña.
 */
async function openDemoSession() {
  const params = new URLSearchParams(location.search);
  const phone = DEMO_PHONES[params.get("rol") ?? "dueno"] ?? DEMO_PHONES.dueno;
  const target = params.get("ir") ?? "/calendario";
  sessionTokenStorage.clear();
  try {
    const session = await authApi.verifyCode({ phone, code: DEMO_OTP });
    sessionTokenStorage.set(session.accessToken);
  } catch {
    /* si falla, se muestra el login de siempre */
  }
  history.replaceState(null, "", target.startsWith("/") && !target.startsWith("//") ? target : "/calendario");
}

/** El diccionario del idioma de arranque (guardado o del navegador). Si falla, la app arranca igual. */
async function preloadStartingLocale() {
  try {
    const [{ initialLocale }, { loadAppMessages }] = await Promise.all([import("./i18n"), import("./app/i18n")]);
    await loadAppMessages(initialLocale());
  } catch {
    /* sin diccionario se ve el recambio y se trae al montar el proveedor */
  }
}

/** Las pantallas que van fuera del marco de la app: no llevan su silueta al arrancar. */
const OUTSIDE_SHELL = /^\/(login|demo|reservar|kiosco|ayuda|legal|nomina\/comprobante|mi-pago\/certificado)(\/|$)/;

/**
 * Con `env.useMocks` el backend simulado (MSW) arranca antes del primer
 * render, así ninguna petición se escapa hacia una API que no existe.
 */
async function bootstrap() {
  const root = createRoot(document.getElementById("root")!);
  let rendered = false;
  // Lo primero que se ve, mientras arrancan el backend simulado y la sesión: el marco de la app con
  // la silueta de la pantalla que se va a abrir, en vez de un fondo liso.
  if (!OUTSIDE_SHELL.test(location.pathname)) {
    void import("./app/components/AppShellSkeleton").then(({ AppShellSkeleton }) => {
      if (!rendered) root.render(<AppShellSkeleton pathname={location.pathname} />);
    });
  }
  if (env.useMocks) {
    const { worker } = await import("./mocks/browser");
    const startOptions = { onUnhandledRequest: "bypass", quiet: true } as const;
    await worker.start(startOptions);
    // Si el navegador reinició el service worker, este ya no conoce la pestaña: se vuelve a presentar.
    let reconnecting: Promise<boolean> | null = null;
    apiTransport.recover = () => {
      reconnecting ??= (async () => {
        try {
          worker.stop();
          await worker.start(startOptions);
          return true;
        } catch {
          return false;
        } finally {
          reconnecting = null;
        }
      })();
      return reconnecting;
    };
    // En desarrollo no hay que pasar por el login: se abre la sesión de la
    // cuenta de pruebas y se cae directo en Métricas. Solo con mocks y solo en dev.
    // Las e2e la apagan (`VITE_DEV_SESSION=false`): prueban el login y el arranque sin sesión.
    if (location.pathname === "/demo") await openDemoSession();
    else if (import.meta.env.DEV && import.meta.env.VITE_DEV_SESSION !== "false") await openDevSession();
  }
  // La app (y su router) se carga después: así parte de la dirección final de la demo. A la vez se trae
  // el diccionario del idioma con que arranca, si no es el español: así no se ve un instante en español.
  const [{ default: App }] = await Promise.all([import("./App"), preloadStartingLocale()]);
  rendered = true;
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
