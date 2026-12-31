# Cabecera, Clipper y acción principal · auditoría

22 dic 2026. Reglas 3 y 4 de `docs/movil/REGLAS.md`, en la app y en la web por debajo de 1024 px. Mirado a 320, 375 y
430 px; la web, además, con la letra al 130 % a 320 px. En escritorio la cabecera y la barra siguen igual.

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Cabecera del marco (web chica) | Se transforma | Seis controles; el título salía «Ca…» | `CompactHeader`: «Atrás» si toca, título entero, avatar y «⋯» | hecho |
| Cuenta, sucursal, avisos, comentarios, procesos y ayuda (web chica) | Se transforma | Repartidos en botones y globos de la cabecera | Una hoja que abre el avatar (`AccountSheet`), con un punto si hay avisos sin leer | hecho |
| Cabecera de la app (`HeaderActions`, `ModuleScreen`) | Se transforma | Pintaba la principal arriba, con texto | Título, avatar en las pestañas y «⋯»; la pantalla pasa todo en `actions` y su fila única en `control` | hecho |
| Hoja del «⋯» (`ScreenMenu`, `/acciones/[id]`) | Se transforma | Un abanico en la web; un menú sin grupos en la app | Una hoja por grupos: ver, hacer, ajustes y, al final, lo peligroso. El reparto es el mismo archivo en las dos (`railGroups.ts`) | hecho |
| `ActionFab` | Se transforma | En la web desplegaba todo o era un «⋮»; en la app, solo Android | Botón redondo de 56 con una acción, igual en todas. Se esconde con el teclado, con una hoja y al marcar filas | hecho |
| Barra de selección (web chica) | Se transforma | La selección vivía dentro del abanico | Barra abajo con la cifra, soltar, tres acciones y el resto en «⋮» | hecho |
| Clipper en el menú de abajo | Se transforma | Botón suelto en unas páginas sí y en otras no; en la app, `AgentButton` sin usar | Pestaña del centro para todos los roles. Sabe de qué pantalla vienes, al volver sigues donde estabas y lleva un punto si hay algo sin leer | hecho |
| Chat de Clipper (web chica) | Se transforma | La columna del historial le quitaba ancho; al entrar subía el teclado | El historial y «Nueva conversación», en el «⋯»; el teclado espera al toque | hecho |
| Migas | La reemplaza otra | Se veían recortadas | «Atrás» y el título | hecho |
| Botón de menú lateral | No va | Repetía «Más» | Fuera de la app; la doc lo conserva porque no tiene pestañas | hecho |
| Descripción de página | Se usa igual | Se cortaba con «…» y el tooltip no abre con el dedo | Salta de línea y se lee entera | hecho |
| Barra de acciones de escritorio y su lugar (barra o pantalla) | No va | El ajuste no tiene efecto en el teléfono | En pantalla chica siempre manda el botón redondo. El control ya no sale en Personalización | hecho |
| Botón redondo bloqueado (web chica) | Se usa igual | El motivo va en el `title`, que no abre con el dedo | Al tocarlo, un aviso dice el motivo, como en la app. También en la barra de selección | hecho |
| Transacciones (web chica) | Se transforma | «Libro de pagos», «Cierre de caja» y «Actualizar» siguen en la página | Nada: la pantalla es de otro chat | hecho: ver `pantallas-operacion.md` |
| Caja del dueño (app) | Se transforma | Era pestaña y deja su sitio a Clipper | Está en «Más» (`/mas/caja`), se llega también desde Inicio («Cobrado hoy») y con el atajo «Cobrar» | hecho |

## Lo que cambió al construir

- **Primero fue una barra** con la pastilla de Clipper y el botón al lado, encima de las pestañas (`BottomAccessory` en iOS). Se
  descartó al decidir que Clipper es una pestaña: habría dos entradas a lo mismo.
- **El orbe de la pestaña es una imagen** en la app: las pestañas del sistema no pintan componentes.

## Sin probar

Hace falta un teléfono para ver las pestañas del sistema con el orbe, la hoja del «⋯» subiendo de verdad, el botón al salir el
teclado, el gesto de volver y VoiceOver o TalkBack. En el navegador, Expo pinta sus pestañas arriba y tapan la cabecera: no es
lo que se ve en el teléfono.
