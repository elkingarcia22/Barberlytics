import * as React from "react";
import { AppState } from "react-native";

import { notify } from "~/vaho/device/notifications";
import { toast } from "~/vaho/feedback/toast";

import { currentProcesses, processState, subscribeProcesses, type ShellProcessState } from "./processStore";

/**
 * Cuenta el final de cada proceso, nunca sus pasos: con la app abierta, un aviso que pasa; en segundo
 * plano, uno del teléfono (si hay permiso). Se monta una vez, en la raíz.
 */
export function useProcessNotices(): void {
  React.useEffect(() => {
    let seen = new Map<string, ShellProcessState>(currentProcesses().map((process) => [process.id, processState(process)]));
    return subscribeProcesses(() => {
      const now = currentProcesses();
      for (const process of now) {
        const state = processState(process);
        const before = seen.get(process.id);
        // Publicar algo ya terminado no es una noticia: tiene que haberse visto correr.
        if (!before || before === state || (state !== "done" && state !== "failed")) continue;
        if (AppState.currentState === "background") void notify({ topic: "equipo", id: `proceso-${process.id}`, title: process.title, body: process.meta, href: "/procesos" });
        else if (state === "done") toast.success(process.title, { description: process.meta });
        else toast.error(process.title, { description: process.meta });
      }
      seen = new Map(now.map((process) => [process.id, processState(process)]));
    });
  }, []);
}
