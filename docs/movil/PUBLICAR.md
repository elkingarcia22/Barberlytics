# Publicar la app en las tiendas

Qué está listo, qué falta y los pasos, en orden. La app se llama **Barberlytics**; Vaho es el sistema de diseño.

## Lo que falta para poder empezar

| Qué | Quién | Para qué |
|---|---|---|
| Cuenta de Apple Developer y de Google Play Console, a nombre de la empresa | Empresa | Publicar. Las de empresa piden verificar la razón social: empiézalas primero |
| Cuenta de Expo (EAS) de la empresa | Empresa | Compilar y guardar las llaves de firma |
| Dirección pública del servidor y de la web, con https | Servidor | Sin ellas la compilación se detiene y lo dice |
| Política de privacidad aprobada | Legal | Hoy `/legal/privacidad` es un borrador con datos entre corchetes. Las dos tiendas la abren |
| Una cuenta de prueba que entre sin recibir un SMS | Servidor | Quien revisa en las tiendas no puede recibir el código. Con datos de ejemplo, no de una barbería real |
| Clave de Sentry (`EXPO_PUBLIC_SENTRY_DSN`) | Técnico | Enterarse de los errores. Sin ella la app funciona, pero nadie los ve |
| Prueba en un iPhone y un Android | Equipo | `docs/movil/PRUEBA_TELEFONO.md` |

## Lo que ya está en el código

- **Perfiles** (`apps/mobile/eas.json`): `development`, `preview` (para instalar y probar dentro del equipo) y `production` (tiendas).
- **Identificador** `com.barberlytics.app`, en iPhone y Android. **No se puede cambiar después de la primera subida.**
- **Números de versión.** `version` de `app.json` es la que ve la gente y se cambia a mano. El número de compilación lo lleva EAS y sube solo.
- **Cifrado.** Se declara que solo se usa el del sistema (https), que no pide trámites.
- **Privacidad de Apple.** El manifiesto está en `app.json`. Si la app empieza a enviar otro dato, se añade ahí y en la tabla de abajo.
- **Permisos.** En Android se quitan el micrófono, mostrarse sobre otras apps y leer todas las fotos. Elegir una foto sigue funcionando.
- **Pantallas de prueba.** `/piezas` y las `-prueba` no se abren en la app instalada.
- **Política de privacidad.** Se abre desde «Tu cuenta».

## Pasos

Desde `apps/mobile`, con Node 22 y la cuenta de Expo de la empresa.

1. `npx eas-cli login` y `npx eas-cli init`. Escribe el `projectId`: como hay `app.config.js`, puede pedir que lo pongas a mano en `app.json`,
   en `extra.eas.projectId`. Se sube al repo; no es secreto.
2. Las variables, en expo.dev, en los entornos `preview` y `production`:

   | Variable | Obligatoria | Secreta |
   |---|---|---|
   | `EXPO_PUBLIC_API_URL` | Sí | No |
   | `EXPO_PUBLIC_WEB_URL` | Sí | No |
   | `EXPO_PUBLIC_SENTRY_DSN` | Para ver los errores | No |
   | `SENTRY_ORG`, `SENTRY_PROJECT` | Para que el error diga archivo y línea | No |
   | `SENTRY_AUTH_TOKEN` | Igual | **Sí.** Nunca en el repo |

3. `npx eas-cli build --profile preview --platform all`. La primera vez pide crear las llaves de firma: que las guarde EAS.
   En iPhone, antes hay que registrar cada teléfono con `npx eas-cli device:create`.
4. Repasar `PRUEBA_TELEFONO.md` con esa versión.
5. `npx eas-cli build --profile production --platform all`.
6. `npx eas-cli submit --profile production --platform ios` la deja en TestFlight. En Android, la primera se sube a mano en Play Console;
   las siguientes, con el mismo comando y `--platform android`, quedan en borrador en la pista interna.
7. Llenar las fichas con la tabla de abajo y enviar a revisión. **Eso lo hace una persona, no un script.**

Una cuenta personal de Google Play creada hace poco puede pedir una prueba cerrada con varias personas antes de publicar. Míralo al crearla.

## Lo que se responde en las tiendas (borrador)

Sale de lo que la app envía hoy al servidor. **Lo aprueba quien responde por la privacidad**, y tiene que decir lo mismo que la política.

| Dato | De quién | Apple | Google Play |
|---|---|---|---|
| Nombre, celular y correo | Equipo y clientes | Información de contacto | Información personal |
| Dirección y fecha de nacimiento | Clientes | Dirección física · Otros datos | Dirección · Otra información |
| Alergias, medicamentos y notas de salud | Clientes, con su permiso | Salud | Información de salud |
| Cobros, propinas y ventas | Clientes | Historial de compras | Historial de compras |
| Pagos y reclamos del equipo, caja | Equipo | Otra información financiera | Otra información financiera |
| Notas, mensajes y respuestas de seguimiento | Clientes | Otro contenido del usuario | Otro contenido generado por el usuario |
| Id de la cuenta | Equipo | ID de usuario | IDs de usuario |
| Id de la instalación y modelo del teléfono, al entrar | Equipo | ID del dispositivo | IDs de dispositivo |
| Errores de la app (Sentry) | Sin decir de quién | Datos de fallos, sin vincular | Registros de fallos |

- **Para qué, en todos:** que la app funcione. No hay publicidad, ni seguimiento, ni venta de datos.
- **Viajan cifrados:** sí.
- **No se envían:** las fotos y los videos de los comentarios (se quedan en el teléfono), la ubicación, los contactos, la voz ni los números de tarjeta.
- **Borrar la cuenta:** en la app no se crean cuentas. La tienda igual pregunta cómo se pide borrar los datos: falta el correo de privacidad.
- **iPad:** la primera versión es solo para iPhone, así que no se piden capturas de iPad. Quien tenga un iPad puede instalarla igual y la ve en
  tamaño de teléfono; Apple puede revisarla así, y hay que mirarla una vez en ese modo. Para ofrecerla de verdad, `supportsTablet` pasa a
  `true` después de probarla. **Apple no deja quitar el iPad una vez publicado**, así que se enciende cuando esté lista.
- **La cámara:** el permiso está declarado en el teléfono, pero ninguna pantalla de la barbería la abre todavía.

## Enlaces verificados

Para que un enlace de la web abra la app. Falta el dominio y las firmas, así que hoy no hay nada configurado; `vaho://` sí abre la app.

1. En `app.json`: `ios.associatedDomains` con `applinks:<dominio>` y `android.intentFilters` con `autoVerify`.
2. En la web, sin redirección: `/.well-known/apple-app-site-association` (con el Team ID de Apple) y `/.well-known/assetlinks.json` (con la
   huella SHA-256 de la llave de Google Play, que da Play Console).
3. Las rutas de la web y de la app no se llaman igual (`/calendario` y `/agenda`): hace falta una tabla que las traduzca antes de encenderlo.

## Cuando se conecte Clipper

Vuelve el micrófono, todo a la vez (lo vigila `src/system/storeConfig.test.ts`):

1. `isClipperReady` en `src/agent/clipperAccess.ts`.
2. En `package.json`, quitar `expo-speech-recognition` de `expo.autolinking.exclude`.
3. En `app.json`, quitar `RECORD_AUDIO` de `blockedPermissions` y volver a poner el plugin `expo-speech-recognition` con sus dos textos;
   en `locales/`, `NSMicrophoneUsageDescription` y `NSSpeechRecognitionUsageDescription` en los dos idiomas.
4. Decir en las tiendas qué se hace con la voz.

## Después de la primera versión

Arreglar algo sin pasar por la tienda pide `expo-updates` con `runtimeVersion`. No está puesto: necesita el proyecto de EAS creado.
