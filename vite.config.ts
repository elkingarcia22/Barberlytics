import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { POST as tts } from "./api/tts/index"
import { POST as clipper } from "./api/clipper/index"
import { POST as clipperFeedback } from "./api/clipper/feedback"
import { POST as narrative } from "./api/narrative/index"
import { POST as session } from "./api/session/index"
import { POST as guestSession } from "./api/session/guest"
import * as whatsappQueue from "./server/routes/whatsapp/queue"
import * as whatsappWebhook from "./server/routes/whatsapp/webhook"
import { GET as whatsappInbox } from "./server/routes/whatsapp/inbox"
import { POST as smsInbound } from "./api/sms/inbound"
import * as comments from "./api/comments/index"
import { serverFunctionsInDev } from "./server/http/devServer"
import { runDue } from "./server/whatsapp/queue"
import { iconLibrary } from "./scripts/lib/iconLibrary.mjs"
import { vahoPublic } from "./scripts/lib/vahoPublic.mjs"

/**
 * La voz de Clipper, Clipper, la narración, la sesión firmada, la cola de WhatsApp y los comentarios también en local,
 * con el mismo código que Vercel (ver server/http/devServer). El servidor de desarrollo hace además de
 * cron: cada 30 s envía lo que ya toca de la cola.
 */
const serverFunctions = serverFunctionsInDev(
  {
    "/api/tts": { POST: tts },
    "/api/clipper": { POST: clipper },
    "/api/clipper/feedback": { POST: clipperFeedback },
    "/api/narrative": { POST: narrative },
    "/api/session": { POST: session },
    "/api/session/guest": { POST: guestSession },
    "/api/whatsapp/queue": { POST: whatsappQueue.POST, GET: whatsappQueue.GET, DELETE: whatsappQueue.DELETE },
    "/api/whatsapp/webhook": { GET: whatsappWebhook.GET, POST: whatsappWebhook.POST },
    "/api/whatsapp/inbox": { GET: whatsappInbox },
    "/api/sms/inbound": { POST: smsInbound },
    // Los comentarios de revisión (reserva y plataforma) van a la hoja de Google si hay cuenta de servicio;
    // sin ella responde 503 y los comentarios siguen en memoria.
    "/api/comments": { GET: comments.GET, POST: comments.POST },
  },
  { tick: () => runDue() }
)

// https://vite.dev/config/
export default defineConfig({
  // vahoPublic: las fichas del sistema en Markdown (/llms.txt, /vaho/…), para las IA que llegan de fuera.
  // iconLibrary: el set completo de iconos, que solo pide la página de iconos de la doc.
  plugins: [react(), serverFunctions, vahoPublic(__dirname), iconLibrary()],
  // Las copias de otras sesiones viven dentro del repo: sin esto, lo que guarda una recarga el 5195. La ruta es la
  // de esta carpeta y no un comodín: con `**/.claude/worktrees/**`, un servidor arrancado desde una copia no vería sus propios cambios.
  server: { watch: { ignored: [path.resolve(__dirname, ".claude/worktrees/**")] } },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
