/**
 * Lo que se quita de una pregunta antes de guardarla: correos, enlaces y teléfonos. Lo usan el navegador
 * (para que no salga de él) y el servidor (que no se fía de lo que le llega).
 */
export const MAX_QUESTION = 200;
/** Menos de esto no dice qué se buscaba. */
export const MIN_QUESTION = 3;

const EMAIL = /[^\s@<>()]+@[^\s@<>()]+/g;
const LINK = /\b(?:https?:\/\/|www\.)\S+/gi;
/** Siete cifras o más, con los signos con que se escribe un teléfono o un documento. */
const LONG_NUMBER = /\+?\d(?:[\s().-]{0,2}\d){6,}/g;

export const scrubQuestion = (text: string): string =>
  text.replace(LINK, "[enlace]").replace(EMAIL, "[correo]").replace(LONG_NUMBER, "[número]").replace(/\s+/g, " ").trim().slice(0, MAX_QUESTION);
