# QuickActions en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. Lo más cercano es la búsqueda con ⌘K, que lleva a cualquier sección.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/home-screen-quick-actions>
- Pocas acciones, útiles y previsibles; cada una lleva directo a su sitio.

### Android
<https://developer.android.com/develop/ui/views/launch/shortcuts>
- Se recomiendan cuatro atajos, con nombres cortos.

### Expo Quick Actions
<https://github.com/EvanBacon/expo-quick-actions>
- Atajos que cambian desde el código; en iOS aceptan símbolos del sistema.

## Decisión para Vaho

- **Medidas.** Web: La lista de la búsqueda, con filas de su propio tamaño. App: Las del menú del sistema. Cuatro atajos como máximo.
- **Al tocar.** Web: ⌘K y escribir a dónde ir. App: Mantener pulsado el icono de la app y tocar el atajo.
- **Estados.** Web: La búsqueda enseña lo que cada rol puede abrir. App: Sin sesión no hay ninguno. Con sesión, los del rol.
- **Disposición.** Web: Dentro de la plataforma, encima de la página. App: Fuera de la app, en la pantalla de inicio del teléfono.
- **Lector.** Web: Las filas se recorren con las flechas y se leen. App: Los lee el sistema con su título.
- **Solo en la app.** Web: El navegador no ofrece este menú sin instalar la página. App: `useQuickActions(rol)`: se ponen al entrar y se quitan al salir.
- **Solo en la web.** Web: Los atajos del manifiesto, si se instala como aplicación. App: No existen en la app: el sistema trae su propio menú.

## Al construirla (22 dic 2026)

- La ruta sale de la lista de la app, no del atajo guardado: uno viejo no lleva a cualquier parte.
- En Android van con el icono de la app: los propios piden dibujos aparte.
- `?accion=` ya viaja en la ruta, pero las pantallas todavía no la leen: abren su pestaña.

## Dudas abiertas

- `expo-quick-actions` declara compatibilidad hasta Expo 57. Hay que comprobarlo en una compilación con Expo 58.
