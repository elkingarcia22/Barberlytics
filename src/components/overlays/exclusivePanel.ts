import * as React from "react";

/**
 * UN SOLO PANEL A LA VEZ
 *
 * La regla de toda la app: nunca se ven dos paneles o cajones abiertos. Cada uno se apunta aquí al
 * abrirse y el registro resuelve lo demás, así que ninguna pantalla tiene que acordarse de cerrar el otro.
 *
 * - Un panel de al lado (`beside`: `SidePanelShell`, el chat, el agente) **cierra** los que haya.
 * - Un cajón con velo (`over`: `DrawerShell`) **tapa** el de debajo, que se guarda como estaba y vuelve al
 *   cerrarlo: suele abrirse desde él y cerrarlo perdería lo que tenía escrito.
 * - Uno que se abre dentro de otro nunca cierra al que lo contiene: lo tapa.
 */
export type PanelKind = "beside" | "over";

interface OpenPanel {
  id: string;
  close: () => void;
}

interface PanelRegistry {
  list: () => readonly OpenPanel[];
  update: (next: readonly OpenPanel[]) => void;
  subscribe: (listener: () => void) => () => void;
}

function createPanelRegistry(): PanelRegistry {
  let openPanels: readonly OpenPanel[] = [];
  const listeners = new Set<() => void>();
  return {
    list: () => openPanels,
    update: (next) => {
      openPanels = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** La app entera comparte un registro. Solo una muestra de la documentación lleva el suyo. */
const PanelRegistryContext = React.createContext<PanelRegistry>(createPanelRegistry());

/**
 * Un marco con su propio registro: sus paneles no cierran los de fuera ni al revés. Es para las muestras de la
 * documentación, donde varios marcos enseñan a la vez un panel abierto; una pantalla nunca lo necesita.
 */
export function PanelScope({ children }: { children: React.ReactNode }) {
  const [registry] = React.useState(createPanelRegistry);
  return React.createElement(PanelRegistryContext.Provider, { value: registry }, React.createElement(PanelAncestorsContext.Provider, { value: NO_ANCESTORS }, children));
}

const NO_ANCESTORS: readonly string[] = [];
const PanelAncestorsContext = React.createContext<readonly string[]>(NO_ANCESTORS);

/** Envuelve lo de dentro de un panel, con el `lineage` que da `useExclusivePanel`. */
export const PanelAncestorsProvider = PanelAncestorsContext.Provider;

export interface ExclusivePanel {
  /** Hay otro panel abierto encima: este se esconde sin desmontarse. */
  covered: boolean;
  /** Este panel y los que lo contienen, para `PanelAncestorsProvider`. */
  lineage: readonly string[];
}

/** Apunta un panel mientras está abierto y le dice si otro lo tapa. */
export function useExclusivePanel(open: boolean, kind: PanelKind, onClose: () => void): ExclusivePanel {
  const id = React.useId();
  const registry = React.useContext(PanelRegistryContext);
  const ancestors = React.useContext(PanelAncestorsContext);
  const lineage = React.useMemo(() => [...ancestors, id], [ancestors, id]);
  const closeRef = React.useRef(onClose);
  const ancestorsRef = React.useRef(ancestors);
  React.useLayoutEffect(() => {
    closeRef.current = onClose;
    ancestorsRef.current = ancestors;
  });

  React.useLayoutEffect(() => {
    if (!open) return;
    const others = kind === "beside" ? registry.list().filter((panel) => !ancestorsRef.current.includes(panel.id)) : [];
    registry.update([...registry.list(), { id, close: () => closeRef.current() }]);
    others.forEach((panel) => panel.close());
    return () => registry.update(registry.list().filter((panel) => panel.id !== id));
  }, [open, kind, id, registry]);

  const covered = React.useSyncExternalStore(
    registry.subscribe,
    () => open && registry.list().some((panel) => panel.id === id) && registry.list().at(-1)?.id !== id,
    () => false
  );
  return { covered, lineage };
}
