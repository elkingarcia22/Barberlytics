import { VahoBrand } from "./pages/vaho/VahoBrand";
import * as React from "react";
import { DocsShell } from "./DocsShell";
import { isRouteInShowcase, useShowcaseMode } from "./showcase";
import { routeToHash, useHashRoute } from "./router";
import { findEntry, firstEntryOfGroup } from "./registry";
import { ComponentPage } from "./components/ComponentPage";
import { MobileOnlyPage } from "./mobileOnly/MobileOnlyPage";
import { findMobileOnly } from "./mobileOnly";
import { ThemesPage } from "./pages/ThemesPage";
import { TypographyPage } from "./pages/TypographyPage";
import { RadiusPage } from "./pages/RadiusPage";
import { SpacingPage } from "./pages/SpacingPage";
import { IconsPage } from "./pages/IconsPage";
import { CursorsPage } from "./pages/CursorsPage";
import { MotionPage } from "./pages/MotionPage";
import { LanguagePage } from "./pages/LanguagePage";
import { VoicePage } from "./pages/VoicePage";
import { GesturesPage } from "./pages/GesturesPage";
import { MobileFoundationPage } from "./pages/MobileFoundationPage";
import { MovilPage } from "./pages/guides/MovilPage";
import { ParidadPage } from "./pages/guides/ParidadPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { DosHome } from "./pages/dos/DosHome";
import { DosColor } from "./pages/dos/DosColor";
import { DosBrand } from "./pages/dos/DosBrand";
import "./pages/dos/dos.css";
import { ComoUsarPage } from "./pages/guides/ComoUsarPage";
import { FlujoDeTrabajoPage } from "./pages/guides/FlujoDeTrabajoPage";
import { TrabajarConIaPage } from "./pages/guides/TrabajarConIaPage";
import { CambiosPage } from "./changes/CambiosPage";
import { BotonesPage } from "./pages/guides/BotonesPage";
import { VentanasPage } from "./pages/guides/VentanasPage";
import { EstadosPage } from "./pages/guides/EstadosPage";
import { FormulariosPage } from "./pages/guides/FormulariosPage";
import { ModuloPage } from "./pages/guides/ModuloPage";
import { FiltrarPage } from "./pages/guides/FiltrarPage";
import { TablerosPage } from "./pages/guides/TablerosPage";
import { DetallePage } from "./pages/guides/DetallePage";
import { SeguimientoPage } from "./pages/guides/SeguimientoPage";
import { IaOperacionPage } from "./pages/guides/IaOperacionPage";

function RouteView() {
  const { route } = useHashRoute();
  const showcase = useShowcaseMode();
  const isHidden = showcase && !isRouteInShowcase(route);

  // En la vitrina, lo que no está en la selección vuelve al inicio. `replace`
  // y no una entrada nueva: «atrás» no debe devolver a la ruta escondida.
  React.useEffect(() => {
    if (isHidden) window.location.replace("#/");
  }, [isHidden]);

  // Y la dirección dice la ficha que se ve, no la familia.
  const groupTarget = route.kind === "group" ? firstEntryOfGroup(route.id) : undefined;
  React.useEffect(() => {
    if (groupTarget) window.location.replace(routeToHash({ kind: "component", id: groupTarget.id }));
  }, [groupTarget]);

  // Mientras llega el cambio de hash se pinta ya el inicio, nunca la página escondida.
  if (isHidden) return <DosHome />;

  switch (route.kind) {
    case "home":
      return <DosHome />;
    case "group": {
      // Las familias no tienen página: un enlace viejo a una lleva a su primera ficha.
      const first = firstEntryOfGroup(route.id);
      return first ? <ComponentPage entry={first} /> : <NotFoundPage />;
    }
    case "component": {
      const entry = findEntry(route.id);
      if (entry) return <ComponentPage entry={entry} />;
      const piece = findMobileOnly(route.id);
      return piece ? <MobileOnlyPage piece={piece} /> : <NotFoundPage />;
    }
    case "guide":
      switch (route.id) {
        case "como-usar":
          return <ComoUsarPage />;
        case "flujo-de-trabajo":
          return <FlujoDeTrabajoPage />;
        case "trabajar-con-ia":
          return <TrabajarConIaPage />;
        case "cambios":
          return <CambiosPage />;
        case "paridad":
          return <ParidadPage />;
        case "movil":
          return <MovilPage />;
        case "botones":
          return <BotonesPage />;
        case "ventanas":
          return <VentanasPage />;
        case "estados":
          return <EstadosPage />;
        case "formularios":
          return <FormulariosPage />;
        case "modulo":
          return <ModuloPage />;
        case "filtrar":
          return <FiltrarPage />;
        case "tableros":
          return <TablerosPage />;
        case "detalle":
          return <DetallePage />;
        case "seguimiento":
          return <SeguimientoPage />;
        case "ia-operacion":
          return <IaOperacionPage />;
        default:
          return <NotFoundPage />;
      }
    case "foundation":
      switch (route.id) {
        case "vaho":
          return <VahoBrand />;
        case "brand":
          return <DosBrand />;
        case "themes":
          return <ThemesPage />;
        case "colors":
          return <DosColor />;
        case "typography":
          return <TypographyPage />;
        case "radius":
          return <RadiusPage />;
        case "spacing":
          return <SpacingPage />;
        case "icons":
          return <IconsPage />;
        case "motion":
          return <MotionPage />;
        case "cursors":
          return <CursorsPage />;
        case "language":
          return <LanguagePage />;
        case "voice":
          return <VoicePage />;
        case "mobile":
          return <MobileFoundationPage />;
        case "gestures":
          return <GesturesPage />;
        default:
          return <NotFoundPage />;
      }
  }
}

/**
 * La documentación. Los providers (tema, tooltips, toasts, sesión) los pone
 * la app en `src/app/providers.tsx`; aquí solo va el shell de docs.
 */
export function DocsApp() {
  return (
    <DocsShell>
      <RouteView />
    </DocsShell>
  );
}
