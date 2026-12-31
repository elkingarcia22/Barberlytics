/** Con qué se identifica esta persona al entrar: se elige una vez y el navegador lo recuerda. */
export type LoginMethod = "phone" | "email";

const KEY = "thema.login.method";

export function readLoginMethod(): LoginMethod {
  try {
    return window.localStorage.getItem(KEY) === "email" ? "email" : "phone";
  } catch {
    return "phone";
  }
}

export function rememberLoginMethod(method: LoginMethod): void {
  try {
    window.localStorage.setItem(KEY, method);
  } catch {
    // Sin almacenamiento, la próxima vez empieza por el celular.
  }
}
