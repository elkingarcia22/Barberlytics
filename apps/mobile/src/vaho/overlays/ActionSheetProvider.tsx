import * as React from "react";

import { isEmbedded } from "~/embed/embed";

import { ActionSheetHost, NATIVE_PRESENTS, useNativeActionSheet } from "./ActionSheetHost";
import type { ActionSheetRequest } from "./actionSheetTypes";
import { AlertHost } from "./AlertHost";

type Show = (request: ActionSheetRequest) => void;

const ActionSheetContext = React.createContext<Show | null>(null);

/** Va una vez, en la raíz. En iOS presenta el sistema; en Android y web la pinta este host. */
export function ActionSheetProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = React.useState<ActionSheetRequest | null>(null);
  const native = (useNativeActionSheet as undefined | (() => Show))?.();
  const show = React.useCallback<Show>((next) => (NATIVE_PRESENTS && native ? native(next) : setRequest(next)), [native]);
  const close = React.useCallback(() => setRequest(null), []);
  return (
    <ActionSheetContext.Provider value={show}>
      {children}
      <ActionSheetHost request={request} onClose={close} />
      {isEmbedded ? <AlertHost /> : null}
    </ActionSheetContext.Provider>
  );
}

export function useActionSheet(): { show: Show } {
  const show = React.useContext(ActionSheetContext);
  if (!show) throw new Error("useActionSheet va dentro de <ActionSheetProvider>");
  return { show };
}
