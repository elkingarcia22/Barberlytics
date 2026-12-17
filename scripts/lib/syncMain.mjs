/**
 * Trae `main` de GitHub a una carpeta, solo hacia adelante (fast-forward). Lo usan el 5195
 * (`dev-main.mjs`) y el 5194 (`serve-built.mjs`): si la carpeta está en otra rama, tiene commits
 * sin subir o cambios que chocarían, no toca nada y lo dice una vez.
 */
import { execFileSync } from "node:child_process";

export const BRANCH = "main";

/** Salida de git, o null si falló (sin red, no es ancestro, chocaría…). */
export function git(args, cwd = process.cwd()) {
  try {
    return execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return null;
  }
}

/** Devuelve `sync()`, que avisa con `tag` delante y una sola vez por problema, no en cada vuelta. */
export function createMainSync(root, tag = "main") {
  let lastNotice = "";
  const notice = (message) => {
    if (message === lastNotice) return;
    lastNotice = message;
    console.log(`\n[${tag}] ${message}`);
  };

  return function sync() {
    if (git(["fetch", "--quiet", "origin", BRANCH], root) === null) return notice("No pude traer main de GitHub (¿sin internet?). Sigo con lo que hay.");
    const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], root);
    if (branch !== BRANCH) return notice(`Esta carpeta está en «${branch}», no en main: no la actualizo. Vuelve con «git checkout main».`);
    if (git(["rev-parse", "HEAD"], root) === git(["rev-parse", `origin/${BRANCH}`], root)) {
      lastNotice = "";
      return;
    }
    if (git(["merge-base", "--is-ancestor", "HEAD", `origin/${BRANCH}`], root) === null)
      return notice("main tiene commits aquí que GitHub no tiene. Súbelos con «git push origin main» y sigo actualizando.");

    const lockBefore = git(["rev-parse", "HEAD:package-lock.json"], root);
    // git no pisa cambios sin guardar: si chocarían, el merge falla y no toca nada.
    if (git(["merge", "--ff-only", "--quiet", `origin/${BRANCH}`], root) === null)
      return notice("Hay cambios sin guardar que chocan con lo nuevo de GitHub: guárdalos o descártalos y sigo actualizando.");

    lastNotice = "";
    console.log(`\n[${tag}] Actualizado: ${git(["log", "--oneline", "-1"], root)}`);
    if (lockBefore !== git(["rev-parse", "HEAD:package-lock.json"], root))
      console.log(`[${tag}] Cambiaron las dependencias: corre «npm ci --legacy-peer-deps» y reinicia este servidor.`);
  };
}
