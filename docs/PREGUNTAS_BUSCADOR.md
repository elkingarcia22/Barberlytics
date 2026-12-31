# Preguntas sin respuesta del buscador

Lo que alguien buscó en la doc y no encontró, en una hoja de Google. Sirve para saber qué respuesta
escribir en `src/docs/search/firstAnswers.ts`.

## Qué se guarda

Una fila por pregunta: `fecha`, `pregunta`, `motivo`, `se_mostro` y `dispositivo` (celular o computador).

- **Sin respuesta**: se avisa al cerrar la búsqueda o al empezar otra, no mientras se escribe.
- **No me sirvió**: la persona lo eligió bajo los resultados.

No se guarda quién preguntó. Los correos, enlaces y números largos se quitan en el navegador y otra vez en
el servidor. **Un nombre escrito dentro de la pregunta no se detecta**, así que comparte la hoja solo con
quien mantiene la doc. La vitrina no guarda nada.

Ninguna fila pasa de 90 días: el cron semanal de `/api/feedback/analyze` borra las de más de 83.

## Prepararla

1. Crea una hoja de cálculo en blanco en tu Drive.
2. Compártela como **Editor** con el correo de la cuenta de servicio (`...@...iam.gserviceaccount.com`),
   la misma de los comentarios. No la abras a cualquiera con el enlace.
3. En Vercel pon `SEARCH_QUESTIONS_SHEET_ID` con lo que va entre `/d/` y `/edit` en su dirección.
4. Revisa que existan `GOOGLE_SERVICE_ACCOUNT_JSON` y `CRON_SECRET`. Sin alguna de las tres no se guarda nada.
5. Vuelve a desplegar. La pestaña «Preguntas» aparece con la primera pregunta.

## Código

`POST /api/feedback/search` (`server/routes/feedback/search.ts`, `server/questions/`). Solo acepta
peticiones de la propia app, diez por minuto y conexión. No hay forma de leer la hoja desde la API.
En la pantalla: `src/components/search/useUnanswered.ts` y `src/docs/search/reportQuestion.ts`.
