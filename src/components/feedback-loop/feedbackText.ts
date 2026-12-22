import type { IconName } from "@/icons/iconTypes"

/**
 * Lo que comparten el diálogo de comentarios de la web y el de la app: qué se
 * puede contar y con qué palabras se pide.
 */
export type FeedbackType = "improvement" | "bug" | "idea"

export interface FeedbackSectionOption {
  value: string
  label: string
}

export const FEEDBACK_TYPES: readonly { value: FeedbackType; icon: IconName }[] = [
  { value: "improvement", icon: "thumbsUp" },
  { value: "bug", icon: "bug" },
  { value: "idea", icon: "idea" },
]

export const FEEDBACK_TYPE_LABEL: Readonly<Record<FeedbackType, string>> = { improvement: "Mejora", bug: "Error", idea: "Idea" }

export const FEEDBACK_PLACEHOLDER: Readonly<Record<FeedbackType, string>> = {
  improvement: "¿Qué te costó o qué harías distinto? Cuéntanos qué intentabas hacer.",
  bug: "¿Qué pasó y qué esperabas que pasara? Cuéntanos los pasos.",
  idea: "¿Qué te gustaría poder hacer? Cuéntanos para qué lo usarías.",
}

export const FEEDBACK_TEXT = {
  description: "Cuéntanos qué funciona bien y qué podemos mejorar.",
  successTitle: "¡Gracias por tu comentario!",
  successDescription: "Lo leemos junto con el de todo el equipo y lo convertimos en mejoras.",
  genericError: "No se pudo enviar. Tu comentario sigue aquí; inténtalo de nuevo.",
} as const

export const tooShort = (min: number): string => `Escribe al menos ${min} caracteres.`

/** Los adjuntos que admite un comentario, en la web y en la app. */
export const MAX_ATTACHMENTS = 4
