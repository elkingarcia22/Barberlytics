import type { FeedbackSectionOption, FeedbackType } from "@/components/feedback-loop/feedbackText";
import type { FileItem } from "~/vaho/upload/fileItem";

/** Lo que se envía: igual que en la web, con los archivos del teléfono. */
export interface FeedbackValues {
  type: FeedbackType;
  section: string;
  comment: string;
  attachments: readonly FileItem[];
  /** La persona dejó puesto que vaya la pantalla en la que estaba. */
  includePage: boolean;
  canContact: boolean;
}

export type FeedbackOutcome = "sent" | "queued";

/** La hoja es una ruta: por la URL va una clave y lo demás espera aquí hasta cerrarla. */
export interface FeedbackRequest {
  sections?: readonly FeedbackSectionOption[];
  defaultSection?: string;
  /** La pantalla donde estaba: «Agenda». */
  context?: string;
  /** La captura tomada antes de abrir la hoja. */
  capture?: FileItem | null;
  /** Falso mientras no haya a dónde enviarlo: la hoja dice «Guardar» y no promete que alguien lo lee. */
  canSend?: boolean;
  /** Si falla, todo se conserva y sale el motivo. `queued`: se envía al volver la conexión. */
  onSubmit: (values: FeedbackValues) => Promise<FeedbackOutcome | void>;
  minLength?: number;
  maxLength?: number;
}

const requests = new Map<string, FeedbackRequest>();
let counter = 0;

export function putFeedback(request: FeedbackRequest): string {
  const id = String(++counter);
  requests.set(id, request);
  return id;
}
export const readFeedback = (id: string | undefined): FeedbackRequest | undefined => (id ? requests.get(id) : undefined);
export const dropFeedback = (id: string): void => void requests.delete(id);
