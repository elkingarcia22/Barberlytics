import type { PieceStop } from "./usageData";

/** Los datos de Móvil › Usabilidad. `mobileData.test.ts` los compara con el código de la app. */

/* ── El teclado ─────────────────────────────────────────────────────────────────────────── */

export type KeyboardKind = "text" | "email" | "numeric" | "tel";

export interface KeyboardField {
  id: string;
  label: string;
  sample: string;
  keyboard: KeyboardKind;
  /** Lo que el teléfono escribe por la persona, sobre el teclado. */
  suggestion?: string;
  saves: string;
  code: string;
}

export const KEYBOARD_FIELDS: readonly KeyboardField[] = [
  { id: "nombre", label: "Nombre", sample: "Carlos Pérez", keyboard: "text", saves: "Pone la mayúscula de cada palabra. La persona no toca esa tecla.", code: `<Input autoCapitalize="words" />` },
  { id: "celular", label: "Celular", sample: "300 123 4567", keyboard: "tel", suggestion: "300 123 4567", saves: "Al entrar, el teléfono ofrece el número de la persona. Con uno ajeno, no lo ofrece.", code: `<PhoneInput autoComplete="tel" />` },
  { id: "correo", label: "Correo", sample: "carlos@correo.com", keyboard: "email", saves: "La arroba queda a la vista. Sin mayúscula al empezar y sin corrector.", code: `<Input inputMode="email" />` },
  { id: "valor", label: "Precio", sample: "$45.000", keyboard: "numeric", saves: "Solo números y teclas grandes. El signo lo pone el campo.", code: `<Input inputMode="numeric" prefix="$" />` },
  { id: "codigo", label: "Código", sample: "246 810", keyboard: "numeric", suggestion: "246810", saves: "El código llega por mensaje y se pone con un toque. Nadie lo memoriza ni cambia de app.", code: `<InputOtp />` },
];

export const KEY_ROWS: Readonly<Record<KeyboardKind, readonly string[][]>> = {
  text: [[..."qwertyuiop"], [..."asdfghjklñ"], ["⇧", ..."zxcvbnm", "⌫"], ["123", "espacio", "Siguiente"]],
  email: [[..."qwertyuiop"], [..."asdfghjklñ"], ["⇧", ..."zxcvbnm", "⌫"], ["123", "espacio", "@", ".", "Siguiente"]],
  numeric: [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "0", "⌫"]],
  tel: [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["+*#", "0", "⌫"]],
};

/* ── La espera ──────────────────────────────────────────────────────────────────────────── */

export interface Wait {
  id: "short" | "medium" | "long";
  label: string;
  /** Lo que dura la prueba, no la espera de verdad. */
  ms: number;
  shows: string;
  why: string;
}

export const WAITS: readonly Wait[] = [
  { id: "short", label: "Menos de 1 s", ms: 400, shows: "El botón se hunde y ya", why: "Un indicador que aparece y desaparece molesta más que la espera." },
  { id: "medium", label: "De 1 a 10 s", ms: 3000, shows: "El botón dice qué está haciendo", why: "Se bloquea para que nadie cobre dos veces. Si lo que llega es una lista, se ve su silueta." },
  { id: "long", label: "Más de 10 s", ms: 6000, shows: "Cuánto falta, y puedes irte", why: "Nadie se queda mirando. Sigue por detrás y avisa al terminar. (Aquí va más rápido.)" },
];

/* ── Sin conexión ───────────────────────────────────────────────────────────────────────── */

export interface OfflineAction {
  id: string;
  label: string;
  policy: "queue" | "block";
}

export const OFFLINE_ACTIONS: readonly OfflineAction[] = [
  { id: "nota", label: "Agregar una nota", policy: "queue" },
  { id: "llego", label: "Marcar que llegó", policy: "queue" },
  { id: "cobrar", label: "Cobrar", policy: "block" },
  { id: "mover", label: "Mover la cita", policy: "block" },
];

export type Connection = "online" | "offline" | "sending" | "back";

const changes = (count: number) => `${count} ${count === 1 ? "cambio" : "cambios"}`;

/** El texto de la franja: el mismo que escribe `OfflineBanner` en la app. */
export function connectionText(phase: Connection, pending: number): string {
  if (phase === "offline") return ["Sin conexión.", "Ves lo de las 9:40.", pending ? `${changes(pending)} ${pending === 1 ? "espera" : "esperan"}.` : ""].filter(Boolean).join(" ");
  if (phase === "sending") return `Enviando ${changes(pending)}…`;
  return phase === "back" ? "De nuevo en línea." : "";
}

export const blockedReason = (action: string): string => `Sin conexión. ${action} necesita internet.`;

/* ── Los errores ────────────────────────────────────────────────────────────────────────── */

export const MISTAKES: readonly PieceStop[] = [
  { id: "deshacer", icon: "refresh", title: "Se puede volver atrás", scene: "Canceló la cita equivocada. Con el pulgar pasa todos los días.", piece: "thema-toaster", name: "El aviso con «Deshacer»", does: ["Se hace enseguida, sin preguntar.", "El aviso trae «Deshacer» unos segundos.", "Preguntar siempre enseña a decir que sí sin leer."] },
  { id: "confirmar", icon: "warning", title: "No se puede volver atrás", scene: "Va a borrar un cliente con toda su historia.", piece: "confirm-dialog", name: "La alerta", does: ["Pregunta antes, una sola vez.", "Dice qué se pierde.", "El botón lleva el verbo: «Borrar», nunca «Aceptar»."] },
  { id: "salir", icon: "edit", title: "A medio escribir", scene: "Bajó la hoja sin querer con el formulario casi lleno.", piece: "form-drawer", name: "El formulario en una hoja", does: ["Si no escribió nada, se cierra.", "Si escribió, pregunta si lo descarta.", "Lo que falla se marca en su campo y el resto se conserva."] },
];
