# ReUI frente a Vaho: qué tomar y qué no

Revisión del 2026-12-18 de [reui.io](https://reui.io/components) (v2.9.0): web, documentación,
registro público, repositorio y reglas para agentes. Lo de Vaho está medido sobre `main` de ese día.

## En corto

- **No conviene instalar ReUI.** Está hecho para Tailwind v4 y Vaho corre en v3.4; sus piezas grandes
  traen entre 9.000 y 11.500 líneas cada una, y 19 de sus 27 piezas ya las
  tenemos, completas o en parte.
- **Sí conviene copiar tres cosas:** cómo dice *cuándo no usar* una pieza, cómo valida lo que escribe un
  agente, y lo que su tabla hace y la nuestra no.
- **En documentación visual vamos por delante.** En integración con desarrollo van ellos por delante.
- Al comparar aparecieron **fallos nuestros que ya están en pantalla**: unas 100 clases de Tailwind que no
  pintan nada. Una casilla con error, por ejemplo, no se pone roja.

## Qué es ReUI

Un registro compatible con shadcn: 27 piezas propias, 1.265 ejemplos gratis en 87 categorías y 687 bloques
de pago. Se copia el código al proyecto; no hay paquete que instalar. Lo gratuito es MIT (repositorio
`keenthemes/reui`), así que se puede adaptar conservando el aviso de licencia. Los bloques, iconos y
plantillas son de pago y no se pueden tomar.

## Comparación general

| | ReUI | Vaho | Quién va mejor |
|---|---|---|---|
| Componentes | 27 propios + los de shadcn | 239 en 22 familias | Vaho, en piezas de producto |
| Ejemplos | 1.265 (34 solo de tabla) | 675 | ReUI |
| Anatomía dibujada | Pocas fichas | 214 de 239 | Vaho |
| Haz y evita pintado | No | 230 de 239 | Vaho |
| Controles en vivo | No; cada ejemplo por separado | 209 de 239 | Vaho |
| Contraste, foco y visión del color | No | En la ficha, medido en vivo | Vaho |
| «Cuándo no usarla, usa esta otra» | En todas las revisadas | Solo en prosa, dentro de las guías | ReUI |
| Trampas para agentes | Sección propia por pieza | Mezcladas con las guías | ReUI |
| Referencia de API | Subpiezas, tipos, qué es público y qué interno | Props en las 239, con huecos | ReUI, en las piezas grandes |
| Cambios que rompen | Registro por versión y guía de migración | Historial por ficha, sin vista global | ReUI |
| Página en Markdown | Cada URL con `.md`, más `llms.txt` | Fichas en `ai-tools/`, solo dentro del repo | ReUI |
| Servidor MCP | Sí, con validación de props | No | ReUI |
| Reglas automáticas | Linter de Tailwind + autorrevisión | `npm run check` (más de 10 reglas) + hooks | Vaho en reglas propias; ReUI en clases |
| Pruebas | Ninguna en el repositorio público | 294 archivos; 59 piezas con prueba al lado | Vaho |
| Idiomas | Textos y formatos configurables por pieza | Producto en español e inglés; 8 de 239 descripciones de la doc en inglés | Empate |

## Funcionalidades: pieza por pieza

### Lo que nos falta y vale la pena

Las cuatro primeras filas ya están (fase 3, 2026-12-18): `useServerList` con `server`, `foot` en la columna, `renderDetail` y el
borde ajustable, todo en `DataListBlock`. La tabla cuenta cómo estaba antes.

| Qué | Qué hace ReUI | Qué tenemos hoy | Para qué nos sirve |
|---|---|---|---|
| **Lista con datos del servidor** | Paginación, orden, búsqueda y filtros enviados a la API | `DataListBlock` recibe todas las filas y pagina en el navegador | Con un backend real y miles de clientes, hoy habría que traerlos todos. El contrato ya define `page`, `pageSize`, `search` y `sort` |
| **Totales al pie** | Filas de pie por columna | `TableFooter` existe y ninguna pantalla lo usa; `DataListBlock` no lo ofrece | Nómina, Gastos y Transacciones |
| **Filas que se despliegan** | Detalle o subtabla dentro de la fila | Solo cajón | Qué citas componen una liquidación o una cuenta |
| **Ancho de columna ajustable** | Arrastrando el borde | Lo tiene la agenda (`ColumnResizeHandle`), no las tablas | Nombres y notas largas |
| **Filtros con condición** | «es», «no es», «contiene», grupos Y/O; el resultado es JSON | `FilterPanel` solo iguala valores | Segmentos de Clientes y audiencias de Campañas |
| **Selector de hora** | Escribir o elegir, pasos, mínimo y máximo, horas no disponibles | Listas de medias horas y dos `<input type="time">` | Horarios de sede, turnos, negocio |
| **Firma** | Dedo o lápiz, deshacer, guarda SVG o JSON | Nada | Consentimiento de color o químicos y contratos. Solo si el negocio lo pide |
| **Guardar o revertir un arrastre** | Un aviso por soltada, con el valor anterior | `onReorder` entrega solo la lista nueva | Revertir si el servidor rechaza |

### Lo que ya tenemos igual o mejor

- **Agenda.** Su calendario gana en recurrencia (RFC 5545), zonas horarias y vista de N días. `ResourceDayGrid`
  gana en lo del oficio: jornada por barbero, bloqueos, choques al soltar, propuestas en vista previa, ocupación
  y siguiente acción. No se reemplaza.
- **Arrastre, árbol, pasos, línea de tiempo, teléfono, número, estrellas, color, código de un solo uso,
  índice de página, subida de archivos.** Existen y están documentados. `Sortable`, `Kanban` y `Tree` ya funcionan con teclado.
  Pendiente de probar: `Sortable` usa el arrastre nativo del navegador, irregular en pantallas táctiles; ReUI usa dnd-kit.
- **Columnas.** Mostrar, ocultar, fijar, reordenar y recordar por persona ya está en `table-config`.

### Lo que no hace falta

Gantt, emojis, bloque de código con resaltado completo, iconos isométricos, edición tipo hoja de cálculo y
selector en cascada: ninguna pantalla de la barbería los pide. Ojo con el inventario propio: `Kanban`, `Tree`,
`EventCalendar` y `Resizable` están documentados y **ninguna pantalla los usa**.

## Documentación: qué copiar

1. **`cuándo usarla`, `cuándo no` (con enlace a la alternativa) y `trampas`** como campos del registro. Con
   239 piezas, elegir es lo difícil: cinco selectores, tres tarjetas elegibles, dos `StatusBadge`. Saldría en la
   ficha, en `ai-tools/` y en «Copiar para IA».
2. **Props comprobadas contra el código.** Las 1.410 props documentadas existen, pero faltaban **87 props en 35 fichas**. Las que más importan:
   `loading` en `DataListBlock`, `TableShell`, `MetricCard` y los cajones, y casi todas las de `ChatVoiceMode`.
3. **Relacionados sin romper.** Hay 5 enlaces a fichas que no existen: `configurable-table`, `feedback-panel` (dos
   veces), `toast` y `breadcrumb`.
4. **Página de cambios.** 230 fichas ya tienen historial; basta juntarlo por fecha y marcar lo que rompe.
5. **Más ejemplos donde se decide.** 81 fichas tienen menos de tres ejemplos, y `chat-composer` y `enter`, ninguno.
   Lista, filtros y cajón merecen recetas completas.

## Integración con desarrollo: qué copiar

### 1. Detectar clases que no pintan (lo más urgente)

ReUI usa `@shadcn/lint` para esto, que pide Tailwind v4. Hay que hacerlo como regla de `npm run check`; el
prototipo de esta revisión tarda segundos. Encontró unas 100 clases distintas en cerca de 190 usos. Estas se
confirmaron contra el CSS compilado:

| Clase | Qué se pierde |
|---|---|
| `aria-invalid:border-destructive`, `aria-invalid:ring-2` | El error de la casilla no se ve |
| `data-disabled:opacity-50`, `data-disabled:pointer-events-none` | Una opción deshabilitada del menú parece activa |
| `bg-surface/90`, `bg-surface/60`, `bg-surface-muted/60` | Fondos que quedan transparentes |
| `duration-[600ms]`, `ease-[cubic-bezier(…)]` | Duración y curva que no se aplican |
| `shadow-xs`, `font-display`, `pt-stack`, `border-border-subtle`, `divide-border-subtle`, `pb-safe`, `rounded-xl!` | Sin efecto |

### 2. Validar antes de entregar

Su MCP trae `validate_usage`: comprueba piezas y props antes de escribir código. Aquí TypeScript ya atrapa props
inventadas, así que el valor está en lo otro: buscar por intención y devolver la ficha justa. Con
`ai-tools/catalog.json` la base ya existe. **Merece la pena cuando otro repositorio consuma Vaho**
(`booking-flow`, `ClientPortal`) o haya más desarrolladores; dentro de este repo bastan el catálogo y las skills.

### 3. Publicar la doc para máquinas

Servir las fichas de `ai-tools/components/*.md` junto a la doc, con un `llms.txt`. Es barato: ya se generan.

### 4. Entrega a otros repositorios

ReUI reparte con `npx shadcn add`. Nosotros exportamos con `export:booking` y `export:help`, que copian. Pasar a
un registro solo compensa con un tercer consumidor.

### 5. Poner al día lo que decimos de la CI

`AGENTS.md` dice que la CI corre lint, tipos, pruebas, build y e2e, pero se quitó el 2026-12-17 por costo. Hay
que corregir la frase. Una CI sin e2e evitaría lo que la agotaba.

## Qué haría, en orden

| Fase | Qué | Tamaño | Por qué ahí |
|---|---|---|---|
| **1. Arreglar** | Regla de clases muertas y corregir las ~100; 87 props, 5 enlaces; frase de la CI. **Hecho el 2026-12-18** | Pequeño | Son fallos reales y visibles |
| **2. Ficha que ayuda a elegir** (hecha) | `cuándo usarla / cuándo no / trampas`, empezando por selección, formularios, datos y cajones; prueba de props contra tipos | Mediano | Mejora cada pantalla que venga |
| **3. Lista robusta** (hecha) | `DataListBlock`: datos del servidor, totales, filas desplegables, ancho de columna | Grande | Hace falta antes del backend real |
| **4. Piezas nuevas** (hecha) | `TimePicker`; filtros con condición para segmentos | Mediano | Uso claro en pantallas que ya existen |
| **5. Hacia fuera** (hecha) | Página de cambios, `llms.txt`, fichas publicadas; servidor MCP | Mediano | Rinde cuando alguien más use Vaho |
| **Si el negocio lo pide** | Firma | Pequeño | Es la pieza más fácil de adaptar: un archivo, sin librerías de interfaz |

Las piezas se construyen con lo nuestro y toman de ReUI el contrato y los casos, no el código entero. La
excepción razonable es la firma.

## Qué quedó hecho de la fase 1 (2026-12-18)

- `npm run check` tiene la regla `clase-sin-efecto` (`scripts/lib/dead-classes.mjs`): error en todo `src/`. Al
  incluir `cva` y la doc salieron más de las contadas aquí: 133 clases en 252 usos, todas corregidas.
- Los tokens de marca, superficie y texto aceptan opacidad (`bg-surface/60`), y `aria-invalid:`,
  `data-disabled:`, `data-inset:` y `data-selected:` ya existen en `tailwind.config.js`.
- Props documentadas donde faltaban. Las de `table-config` y los `show*`/`on*` de `table-header-controls` ya
  estaban, agrupadas. `useContextChangeKey`, que se dio por inexistente, es un hook real.
- Los 5 enlaces rotos corregidos, con una prueba que falla si aparece otro.

## Qué quedó hecho de la fase 2 (2026-12-18)

- 92 fichas abren con «Cuándo usarlo»: en qué casos es esa pieza, cuál va en los demás (con enlace) y sus
  trampas. Están completas selección, formularios, datos, overlays y bloques, más los primitivos, avisos y
  pestañas que se confunden entre sí. Una prueba exige el dato en esas cinco familias y que cada enlace exista.
- Sale también en `ai-tools/components/<id>.md`, en `catalog.json` y en «Copiar para IA».
- `registryProps.test.ts` compara las props de cada ficha con los tipos: falla si una no existe o falta.
- La ficha de `SingleSelect` decía que no filtra; sí filtra, y quedó corregida.

## Cómo se midió

- ReUI: `llms.txt`, `r/registry.json`, las versiones `.md` de la doc, el repositorio público y la web. No se
  probó su MCP (pide cuenta) ni se vieron los bloques de pago.
- «No hay pruebas» en ReUI se refiere al repositorio público; pueden tenerlas en privado.
- Vaho: el registro cargado y contado, `catalog.json`, los tipos de TypeScript y el CSS compilado. El conteo de
  clases muertas sale de los `className` escritos en el JSX; las que se arman en variables o con `cva` no entran,
  y hay algún falso positivo (por eso «unas 100»).
- El rendimiento de las tablas no se midió.

## Qué quedó hecho de la fase 4 (2026-12-18)

- **`TimePicker`** (`src/components/date/`): se escribe («930», «9:30 pm») o se elige; pasos, primera y última hora y horas no
  disponibles. Sustituye las listas de medias horas y los `<input type="time">` en sedes, negocio, horario de Equipo, turnos,
  cierres, bloqueos, venta sin cita, lista de espera y envío de campañas.
- **`ConditionBuilder`** (`src/components/filters/`) y su regla en `src/lib/conditions`: nueve comparaciones para tres clases
  de dato (lista, número y texto), todas o alguna y un nivel de grupos. El resultado es JSON.
- En Clientes: botón «Agregar condiciones» dentro de «Filtros», en un cajón que dice cuántos cumplen. Se guarda en un grupo,
  viaja en la dirección y vale para los destinatarios de una campaña.
- De paso: las listas flotantes (`PopoverContent`) ya se desplazan con la rueda y el dedo dentro de un cajón.
- De paso: los grupos guardados con promociones, experiencia o momento perdían ese filtro al volver a ponerlos. Corregido.

## Qué quedó hecho de la fase 5 (2026-12-18)

- **Página «Cambios»** (`/docs#/guides/cambios`): junta el historial de todas las fichas por día y separa lo que obliga a
  tocar código, con qué hacer. No hay otra lista que mantener, salvo la de piezas retiradas (`src/docs/changes/changes.ts`).
- **Doc para máquinas**: `/llms.txt`, `/vaho/cambios.md` y `/vaho/components/<id>.md` salen de `ai-tools/` al compilar y en
  desarrollo. `CODEMAP.md` no se publica. Cada ficha tiene «Ver en Markdown».
- **Servidor MCP** (`scripts/mcp-server.mjs`): `buscar_piezas`, `ver_ficha`, `revisar_codigo` y `ver_cambios`. Solo lee y
  corre en el equipo de quien lo usa. Reparte las mismas reglas que `npm run check` (`scripts/lib/design-rules.mjs`).
- De paso: el ejemplo de `AppHeader` usaba dos props que ya no existen. Lo encontró `revisar_codigo`.
- Límite: `revisar_codigo` no comprueba tipos ni si un import existe en disco; eso lo sigue haciendo TypeScript.
