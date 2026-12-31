# Reglas para agentes de IA (Claude, Cursor, Codex, Gemini)

Este repo es **Vaho**, el sistema de diseño de Barberlytics (antes se llamaba Thema; los nombres del
código —`ThemaIcon`, `ThemaTabs`, `thema-*`— no cambian). Vaho es la marca del sistema y solo va en la doc;
en las pantallas del producto va Barberlytics (`/docs#/foundations/vaho`). Es un sistema de diseño en React 19 + Tailwind 3.4 + Radix con su
documentación (`/docs`) y un esqueleto de aplicación (`/dashboard`, `/usuarios`). Toda pantalla
nueva se arma con lo que ya existe. Estas reglas valen para cualquier IA y para cualquier persona.

## Las cinco reglas

1. **Todo sale del sistema.** Botones, tablas, formularios, avisos, drawers: todo viene de
   `@/components/<familia>`. Consulta el índice `ai-tools/CATALOG.md` y la ficha de cada pieza (`ai-tools/components/<id>.md`) antes de escribir.
   Si no existe la pieza, pregunta; si hay que crearla, es un componente documentado en
   `src/components/<familia>/` + entrada en `src/docs/registry/<grupo>/`, nunca un `div` en la
   pantalla. Ninguna otra librería de interfaz (MUI, Chakra, Ant, Mantine, Headless UI suelto…).
2. **Iconos del registro.** `<ThemaIcon name="search" />` (Hugeicons vía `src/icons/iconRegistry.ts`).
   Lo que el código heredado pedía a lucide vive en `@/icons/glyphs` (mismos nombres, dibujados con
   Hugeicons); úsalo solo si el registro no tiene el concepto, con tamaño heredado o `size-4`.
   `lucide-react` ya no está en el proyecto y el check lo rechaza. Nada de SVG pegados ni iconos
   exportados de Figma. La única excepción es
   `src/icons/customIcons.ts`: lo que Hugeicons no trae (el bigote), dibujado con su gramática
   y aprobado por el usuario, que entra al registro como un nombre más.
3. **Colores y letra del tema.** Solo clases del tema: `bg-primary`, `text-text-secondary`,
   `border-border`, `bg-surface-subtle`, `text-success`, `text-destructive`, `text-warning`.
   Prohibido: hex a mano (`#0C5BEF`), paleta cruda de Tailwind (`bg-blue-500`, `text-gray-600`,
   `bg-neutral-100`), tamaños de letra fijados (`text-[13px]`) fuera de `src/docs`, y `z-[999]`.
   Títulos con `<Heading level>`; texto con `<Text size|variant>` (`@/components/typography`).
4. **Las piezas se ven como vienen.** `className` es para el layout de afuera (márgenes, orden,
   truncado), no para cambiar colores, bordes, radios ni tipografía de un componente.
   Eliminar o quitar (botón con papelera, también de solo icono) es siempre
   `<Button variant="destructive">`; el check falla con `eliminar-sin-rojo` si no.
   Y **siempre pide confirmación** antes de borrar con un `ConfirmDialog` destructivo (o
   `RailConfirmButton` en la barra) que dice qué se borra y qué pasa: nada se elimina al primer
   clic. Los cambios dentro de un formulario que aún no se guarda (quitar una fila del borrador)
   no la necesitan.
   En un drawer el cierre es secundario y lo pone el drawer; las acciones van **en el pie**
   (en una fila a la derecha: «⋮» con lo demás, las secundarias y la principal al final), nunca en un menú de la cabecera.
   «Más acciones» lleva siempre los tres puntos **verticales** (`EllipsisVertical` de `@/icons/glyphs` o
   `ThemaIcon name="more"`), nunca los horizontales. Si dentro quedaría una sola acción, no hay
   menú: esa acción va como botón.
   El texto de un botón (y el del disparador de un filtro: `placeholder` de un selector de fecha
   o de opciones) es una etiqueta de **24 caracteres como máximo**: «Fecha de contacto», no
   «Contactados: cualquier fecha» (`boton-largo`). **Una descripción, una línea** (`descripcion-larga`):
   la que va bajo un título —página, sección, tabla, tarjeta, cajón, modal, gráfica, opción— se corta con «…» y se lee
   entera en el tooltip, que sale solo. Las piezas ya lo hacen; a mano es `lg:line-clamp-1`. En el teléfono, sin puntero que
   la descubra, se lee entera. No se cortan confirmaciones, avisos, vacíos ni la ayuda de un campo. Escríbela corta.
   **Un solo panel abierto en toda la app**: `SidePanelShell`, el chat y Clipper cierran el que hubiera, y un
   `DrawerShell` tapa el de debajo y lo devuelve al cerrarse. Lo hace `useExclusivePanel`; un panel nuevo se apunta ahí.
   Las acciones de una pantalla se montan con `<ScreenActions>` (`@/components/app-shell`): van en la
   barra flotante o en la cabecera según la preferencia de quien mira, y son **las mismas en los dos
   sitios**. Montar la barra a mano (`<ShellRailSlot><DataListActionRail>`) falla con `barra-sin-pantalla`.
   **En la cabecera caben tres:** Clipper (lo pone el marco), la principal y una sola secundaria; lo demás va en
   «⋮». Lo reparten `ScreenActions` y `PageActions` (`headerTiers`): no pongas botones sueltos ni un «Volver» que
   repita las migas. El degradado de un cajón o panel va en su contenedor, nunca en una caja de adentro.
   Con filas marcadas, la cabecera de la tabla (`DataListBlock`) **conserva título y descripción**: suma
   las acciones de lo marcado en iconos y «Ver seleccionados (N)». Con varios marcados
   solo se ofrece lo que comparten todos (`sharedBy`). Toda tabla con acciones de registro tiene la
   columna «Acciones» fija a la derecha: «⋮» si son varias, la acción si es una.
   El **puntero** dice qué va a pasar y es siempre el del sistema, nunca un dibujo propio: `cursor-grab` solo en lo
   que se arrastra, `cursor-not-allowed` con el motivo al lado, `cursor-help` en el icono que solo explica y
   `cursor-progress` sobre cifras que se actualizan y siguen a la vista (`/docs#/foundations/cursors`).
   Espaciado con la escala (`gap-2`, `gap-4`, `p-card`, `gap-inline`, `space-y-stack`).
   El **ancho de la página lo pone el marco**: `AdminShell config={{ contentWidth }}` con
   `narrow` 720px, `normal` 1140px (por defecto), `wide` 1600px o `full`. Una pantalla nunca
   escribe su propio `max-w-` de página.
5. **Se cierra con la validación.** Antes de dar algo por listo: `npm run check` (reglas del
   sistema) y `npm run verify` (lint + tipos + pruebas + build). Si falla, se arregla; no se
   desactiva la regla ni se pone `eslint-disable`.

## Dónde se trabaja

| Zona | Qué hay | Cuidado |
|---|---|---|
| `src/features/<dominio>/` | Pantallas, `api.ts`, `queries.ts`, `types.ts` (Zod), pruebas | Libre. Aquí va tu pantalla. |
| `src/app/{router.tsx,lazyPages.ts,navigation.ts}` | Rutas y menú | Solo para sumar una pantalla. |
| `src/mocks/` | Backend simulado (MSW) que implementa `docs/API_CONTRACT.md` | Añade el handler de tu endpoint. |
| `src/components/`, `src/docs/registry/` | El sistema y su doc | Solo para crear/documentar un componente reutilizable. |
| `src/styles/`, `src/themes/`, `src/components/app-shell/`, `tailwind.config.js`, `vite*.ts`, `scripts/`, `.github/` | Tokens, temas, shell, configuración | **Protegido.** Lo aprueba ingeniería; `npm run check` avisa si lo tocas. |

## Receta de una pantalla nueva

1. `src/features/<dominio>/<Nombre>Page.tsx` con `PageShell maxWidth="normal"` + `PageHeader`.
2. Datos: `types.ts` (Zod) → `api.ts` (una función por endpoint sobre `api` de `@/lib/api`) →
   `queries.ts` (TanStack Query) → handler en `src/mocks/handlers.ts`. La pantalla envuelve la
   consulta con `QueryBoundary` (carga → error → vacío → datos).
3. Ruta en `src/app/lazyPages.ts` + `src/app/router.tsx`; menú en `src/app/navigation.ts`.
4. Maqueta con los patrones de la doc: `/docs#/guides/estados`, `formularios`, `ventanas`, `botones`.
5. Prueba: unitaria junto al feature (`*.test.tsx`, Vitest + Testing Library + MSW) y, si es un
   recorrido crítico, `e2e/<flujo>.spec.ts` (Playwright).
6. `npm run check && npm run verify`.

## Backend

El frontend espera lo que dice `docs/API_CONTRACT.md` (sobre de respuesta, paginación, errores con
`code` estable). `src/mocks/handlers.ts` es la implementación de referencia: si cambias el contrato,
cambia el doc, el mock y el esquema Zod a la vez. Cliente en `src/lib/api/`, errores en
`ApiError`, caché en `src/lib/query/queryClient.ts`.

## Cómo se entrega

- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.
- Rama por cambio y PR con resumen y plan de pruebas. No hay CI ni se añade (gastaba el cupo de GitHub): `npm run verify` se corre en local antes de subir, y los commits se suben agrupados (los e2e, aparte, con `npm run e2e`).
- Probar en claro, oscuro (`ThemeModeToggle`) y en pantalla angosta (375px).
- Si creaste o cambiaste un componente: entrada en el registry al día y `npm run catalog`.
- Si añadiste o cambiaste una pantalla, una ruta, un export o un endpoint: `npm run codemap`.
