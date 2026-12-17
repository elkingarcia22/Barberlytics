import { http, passthrough } from "msw";
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
import { enableDemoQueue } from "./frontDesk/demoQueue";

// En la demo la fila sin cita arranca con gente (en línea y en el local); las pruebas, vacía.
enableDemoQueue();

/**
 * Lo que no lleva `/api/` en la dirección (archivos de código, fuentes, imágenes…) sale aquí sin
 * más: ningún manejador lo atiende, porque todos cuelgan de la ruta `/api`. Sin este atajo MSW
 * comparaba cada una de esas peticiones con los ~320 manejadores, en el mismo hilo que pinta la
 * pantalla; en `npm run dev`, donde cada módulo es una petición, se notaba al abrir una pantalla.
 */
const notApi = http.all(({ request }) => !request.url.includes("/api/"), () => passthrough());

/** Service worker para el navegador; se arranca desde `main.tsx` cuando `env.useMocks`. */
export const worker = setupWorker(notApi, ...handlers);
