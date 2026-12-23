import type { ConfirmRequest } from "./confirm";

export interface EmbedAlert extends Omit<ConfirmRequest, "cancelLabel"> {
  /** Sin él, solo hay un botón: es un aviso. */
  cancelLabel?: string;
  answer: (isConfirmed: boolean) => void;
}

type Present = (alert: EmbedAlert) => void;

let present: Present | null = null;

/** Lo registra `AlertHost`, que es quien la pinta. */
export function setAlertPresenter(next: Present | null): void {
  present = next;
}

/** En la ficha de la doc, la alerta es la de Vaho y no la del navegador. `undefined` si no hay quien la pinte. */
export const askInEmbed = (alert: Omit<EmbedAlert, "answer">): Promise<boolean> | undefined => {
  const show = present;
  return show ? new Promise((answer) => show({ ...alert, answer })) : undefined;
};
