import * as React from "react";
import { useCompactViewport } from "@/components/action-rail";
import { useT } from "@/i18n";
import { SidePanelShell, type SidePanelShellProps } from "@/components/overlays/SidePanelShell";
import { PanelSubpage as PanelSubpageBase } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";

/** La página de dentro que está abierta: su nombre y cómo se sale. */
interface OpenPage {
  title: string;
  aside?: React.ReactNode;
  onBack: () => void;
}

const OpenPageContext = React.createContext<((page: OpenPage | null) => void) | null>(null);

export interface AgendaWindowProps extends Omit<SidePanelShellProps, "compactAs" | "compactBack" | "compactCancelLabel" | "closeDisabled"> {
  /** En pantalla chica: `page` para lo que se mira (una pantalla con «Atrás») y `form` para lo que se llena (hoja completa con «Cancelar»). */
  as: "page" | "form";
  /** En `form`, la página que se abre dentro vuelve a la de antes con «Atrás» en vez de cerrar todo con «Cancelar». */
  pageBack?: boolean;
  /** También en escritorio, la página de dentro toma la cabecera: «Atrás» y su nombre en lugar del título, sin dos cabeceras apiladas. */
  pageInBar?: boolean;
  /** Se está guardando: «Cancelar» no responde. */
  pending?: boolean;
}

/**
 * Las ventanas de la agenda. En escritorio, el panel de al lado, igual que siempre. En pantalla chica, una sola
 * cabecera: si dentro se abre una página (`PanelSubpage`), su nombre sube a la barra y «Atrás» vuelve a la de antes.
 */
export function AgendaWindow({ as, pageBack = as === "page", pageInBar = false, pending = false, confirmDiscard = false, title, description, leading, headerActions, children, ...props }: AgendaWindowProps) {
  const t = useT();
  const compact = useCompactViewport();
  const [openPage, setOpenPage] = React.useState<OpenPage | null>(null);
  const lendsBar = compact || pageInBar;
  const page = lendsBar ? openPage : null;
  return (
    <SidePanelShell
      {...props}
      title={page ? page.title : title}
      description={page ? undefined : description}
      leading={compact ? undefined : page ? <BarBack onBack={page.onBack} /> : leading}
      headerActions={page ? page.aside : headerActions}
      compactAs={as === "page" ? "page" : "full"}
      compactBack={pageBack ? page?.onBack : undefined}
      compactCancelLabel={as === "form" ? t("common.cancel") : undefined}
      closeDisabled={pending}
      confirmDiscard={confirmDiscard && !pending}
    >
      <OpenPageContext.Provider value={lendsBar ? setOpenPage : null}>{children}</OpenPageContext.Provider>
    </SidePanelShell>
  );
}

/** El «Atrás» de la cabecera en escritorio; toma el foco, porque el botón que abrió la página ya no está. */
function BarBack({ onBack }: { onBack: () => void }) {
  const t = useT();
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <Button ref={ref} type="button" variant="ghost" size="icon-sm" onClick={onBack} aria-label={t("common.back")} className="-ml-2">
      <ThemaIcon name="arrowLeft" />
    </Button>
  );
}

/** `PanelSubpage` de la agenda: en una ventana de pantalla chica (o con `pageInBar`) le presta su título y su «Atrás» a la barra. */
export function PanelSubpage(props: React.ComponentProps<typeof PanelSubpageBase>) {
  const setOpenPage = React.useContext(OpenPageContext);
  return setOpenPage ? <BarSubpage {...props} setOpenPage={setOpenPage} /> : <PanelSubpageBase {...props} />;
}

function BarSubpage({ title, aside, onBack, children, setOpenPage }: React.ComponentProps<typeof PanelSubpageBase> & { setOpenPage: (page: OpenPage | null) => void }) {
  const topRef = React.useRef<HTMLDivElement>(null);
  const backRef = React.useRef(onBack);
  React.useLayoutEffect(() => {
    backRef.current = onBack;
  });
  React.useLayoutEffect(() => {
    setOpenPage({ title, aside, onBack: () => backRef.current() });
  }, [setOpenPage, title, aside]);
  React.useLayoutEffect(() => () => setOpenPage(null), [setOpenPage]);
  // La página nueva se lee desde arriba, no a la altura del botón que la abrió. El paso de lado lo pone `DrawerShell`.
  React.useLayoutEffect(() => {
    let parent = topRef.current?.parentElement;
    // Sin salir de la ventana: la agenda de detrás se queda donde estaba.
    while (parent && parent.dataset.slot !== "sheet-content") {
      parent.scrollTop = 0;
      parent = parent.parentElement;
    }
  }, [title]);
  return (
    <div ref={topRef} className="flex flex-col gap-5 lg:motion-safe:animate-in lg:motion-safe:fade-in-0 lg:motion-safe:slide-in-from-right-4 lg:motion-safe:duration-moderate" data-testid="panel-subpage">
      {children}
    </div>
  );
}
