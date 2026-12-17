import * as React from "react";
import { DocsShell } from "./DocsShell";
import { isRouteInShowcase, useShowcaseMode } from "./showcase";
import { useHashRoute } from "./router";
import { findEntry, findGroup } from "./registry";
import { ComponentPage } from "./components/ComponentPage";
import { GroupPage } from "./pages/GroupPage";
import { ThemesPage } from "./pages/ThemesPage";
import { TypographyPage } from "./pages/TypographyPage";
import { RadiusPage } from "./pages/RadiusPage";
import { SpacingPage } from "./pages/SpacingPage";
import { IconsPage } from "./pages/IconsPage";
import { MotionPage } from "./pages/MotionPage";
import { LanguagePage } from "./pages/LanguagePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { DosPage } from "./pages/dos/DosPage";
import { DosHome } from "./pages/dos/DosHome";
import { DosColor } from "./pages/dos/DosColor";
import { DosBrand } from "./pages/dos/DosBrand";
import "./pages/dos/dos.css";
import { ComoUsarPage } from "./pages/guides/ComoUsarPage";
import { FlujoDeTrabajoPage } from "./pages/guides/FlujoDeTrabajoPage";
import { TrabajarConIaPage } from "./pages/guides/TrabajarConIaPage";
import { BotonesPage } from "./pages/guides/BotonesPage";
import { VentanasPage } from "./pages/guides/VentanasPage";
import { EstadosPage } from "./pages/guides/EstadosPage";
import { FormulariosPage } from "./pages/guides/FormulariosPage";

function RouteView() {
  const { route } = useHashRoute();
  const showcase = useShowcaseMode();
  const isHidden = showcase && !isRouteInShowcase(route);

  // En la vitrina, lo que no está en la selección vuelve al inicio. `replace`
  // y no una entrada nueva: «atrás» no debe devolver a la ruta escondida.
  React.useEffect(() => {
    if (isHidden) window.location.replace("#/");
  }, [isHidden]);

  // Mientras llega el cambio de hash se pinta ya el inicio, nunca la página escondida.
  if (isHidden) return <DosHome />;

  switch (route.kind) {
    case "home":
      return <DosHome />;
    case "dos":
      return <DosPage id={route.id} />;
    case "group": {
      const group = findGroup(route.id);
      return group ? <GroupPage group={group} /> : <NotFoundPage />;
    }
    case "component": {
      const entry = findEntry(route.id);
      return entry ? <ComponentPage entry={entry} /> : <NotFoundPage />;
    }
    case "guide":
      switch (route.id) {
        case "como-usar":
          return <ComoUsarPage />;
        case "flujo-de-trabajo":
          return <FlujoDeTrabajoPage />;
        case "trabajar-con-ia":
          return <TrabajarConIaPage />;
        case "botones":
          return <BotonesPage />;
        case "ventanas":
          return <VentanasPage />;
        case "estados":
          return <EstadosPage />;
        case "formularios":
          return <FormulariosPage />;
        default:
          return <NotFoundPage />;
      }
    case "foundation":
      switch (route.id) {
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
        case "language":
          return <LanguagePage />;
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
