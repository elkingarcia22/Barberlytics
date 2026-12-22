import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import { SelectionScreen, useSelectionRequest } from "~/vaho/selection";

/** La pantalla de selección empujada en la pila. Sin pedido (se recargó la URL), vuelve. */
export default function SelectionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useSelectionRequest(id);
  React.useEffect(() => {
    if (!request && router.canGoBack()) router.back();
  }, [request]);
  return request ? <SelectionScreen request={request} /> : null;
}
