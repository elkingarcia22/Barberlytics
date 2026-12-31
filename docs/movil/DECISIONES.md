# Vaho en móvil · decisiones tomadas sin ti (para revisar)

Mientras no estabas seguí el plan con lo que recomendaba la investigación de cada ola
(`docs/movil/olas/ola-a.md` … `ola-d.md`). Esta página junta **lo que decidí** y **lo que dejé
abierto con un valor por defecto**. Todo se puede cambiar; nada de esto ha llegado a producción.

## Ya aplicado en la matriz (21 dic 2026)

| Pieza | Antes | Ahora | Por qué |
|---|---|---|---|
| `fluid-highlight` | Se transforma | Solo web | En el teléfono no hay hover y los controles del sistema ya deslizan (ola B) |
| `pagination` | Se transforma | Solo web | No se usa en el producto; la lista carga al llegar al final (ola D) |
| `segmented-control` | Ola C | Ola A | `thema-tabs` depende de él (ola A) |
| `sheet` | Esfuerzo L | Esfuerzo S | Lo cubre `bottom-sheet` (ola A) |
| `checkbox` | Material en Android | La misma marca en los dos | iOS no tiene casilla; una sola marca, `SelectMark` (ola C) |
| `stepper`, `rating` | Solo reserva | Plataforma y reserva | El Stepper se usa en el cobro (ola C) |
| `confirm-action-popover`, `company-menu`, `tabs-nav` | Se construyen | Se absorben | Cero usos en el producto (ola A) |
| `pull-to-refresh` | Pieza | Prop `onRefresh` | Es una propiedad de la lista y de la página (ola D) |

## Valores por defecto que tomé (cámbialos si no te cuadran)

| Pregunta | Lo que hice | Ola |
|---|---|---|
| Pestañas por rol | Dueño: Inicio · Agenda · Clientes · Caja · Más. Recepción: Agenda · Clientes · Caja · Más. Barbero: Agenda · Mi cartera · Mi pago · Más | A |
| Hoja inferior | La del sistema (`formSheet`); `@gorhom/bottom-sheet` solo si la prueba en el teléfono falla | A |
| Altura por defecto de la hoja | «fit» para lo corto, «half» + «full» para formularios | A |
| ¿La hoja de la cita deja ver la agenda? | No por ahora (tapa); se revisa en la ola E | A |
| Cabecera en Android | La barra pequeña de Material, sin cabecera grande hecha a mano | A |
| Barra de pestañas abajo en la web de tableta (768–1023 px) | Sí, la misma que en el teléfono | A |
| Botón `default` | 44 de alto en iOS y 48 en Android, no 40 con `hitSlop` | B |
| Háptico en botones | Ninguno por defecto; el resultado vibra desde el toast | B |
| Toasts en la app | `sonner-native` (misma API que Sonner en la web) | B |
| `ButtonGroup` | Fuera de la ola B: cero usos | B |
| Selects | Hasta 7 opciones cortas: menú del sistema; 8 o más, con foto o múltiple: pantalla de selección | C |
| Texto de los campos en la web chica | 16 px por debajo de 1024 px, para que Safari no haga zoom | C |
| Color de los controles nativos | El del tema (primario), no el azul del sistema | C |
| Botón principal de un formulario en hoja | Abajo, en el pie que sube con el teclado | C |
| Siete piezas sin uso (slider, range-slider, toggle…) | Ficha móvil escrita, se construyen cuando una pantalla las pida | C |
| Motor de listas | FlashList v2 | D |
| Lista en la web chica | Toda lista con `renderListItem` pasa a lista por debajo de 1024 px | D |
| Deslizar una fila | Como máximo 2 acciones por lado, siempre con «⋯» como alternativa | D |

## Lo que necesita un teléfono (queda para el final)

- La prueba de la hoja en iOS y Android (alturas, teclado, pie fijo).
- Confirmar en el teléfono que `react-native-keyboard-controller` corre en Expo Go, como dice la referencia del SDK 58 (ver «Pantallas de módulo y teclado»).
- La letra grande de Android 14 (escala no lineal) y el corte de los controles segmentados en un iPhone SE.
- Fresha, Booksy y Square: no los pude mirar sin teléfono; ninguna decisión se apoya en ellos.

## Ola B · superficies y avisos (21 dic 2026)

| Decisión | Por qué | Revisar |
| --- | --- | --- |
| `sonner-native` fijado en **0.27.0** exacto | 0.28.0 se rompe al arrancar: el plugin de worklets captura `elasticResistance` antes de declararla (`swipe-utils.js`) | Subir cuando salga una versión que lo arregle |
| Avisos arriba en el centro, se descartan hacia arriba, máximo 3 | Abajo tapan las pestañas y el pulgar | — |
| El háptico va en el resultado (`toast.success/error/warning`), no en el botón | Coherente con «botones sin háptico» | Probar en teléfono si se siente doble |
| Android: avisos de 6 s (iOS 4 s) | Android no pausa el aviso con el lector | — |
| Badge con los colores de estado del tema (`status.warning/caution/info` añadidos al tema nativo) | Las mismas variantes que la web | — |
| Card pulsable sin escala, solo cambia el fondo | Una lista de tarjetas que encogen se siente nerviosa | — |
| El `hint` de StatusBadge se abre al tocar, en un aviso del sistema | No hay hover; el popover propio es más pieza de la que pide | Si molesta, pasarlo a una hoja |
| SectionHeader sin raya inferior | La lista que sigue ya marca el corte | — |
| Accordion `single` por defecto | En el teléfono hay poco alto | — |

## Ola A · pestañas dentro de la pantalla (21 dic 2026)

| Decisión | Por qué | Revisar |
| --- | --- | --- |
| `SegmentedControl` nativo en las dos plataformas (Expo UI: `Picker` segmentado / `SingleChoiceSegmentedButtonRow`) | Es el control que la gente conoce; el color sale del tema | En el teléfono: el alto y el color del activo en Android |
| ThemaTabs: ≤5 pestañas (≤3 con letra grande) → segmentado; más → tira deslizable con raya | Apple pide pocos segmentos; Material desliza cuando no caben | — |
| Si alguna pestaña trae `badge`, la tira es la deslizable (el segmentado del sistema no admite un punto) | El aviso no se pierde | Si se ve raro que cambie la forma, quitar el punto en el segmentado |
| Menú «⋯»: iOS usa el menú del sistema anclado; Android y web, la hoja de acciones | Anclar el menú de Compose a un botón de React Native no se puede probar sin teléfono; Material 3 admite la hoja para listas de acciones | En Android de verdad: probar `DropdownMenu` de Compose anclado |
| Submenús de un nivel: en iOS un menú dentro; en la hoja, una segunda hoja con el nombre del grupo | Apple los admite de un nivel; en una hoja no caben anidados | — |
| Los menús no llevan iconos en el teléfono | El registro de iconos no tiene nombres de SF Symbols ni de Material para cada concepto | Cuando exista el mapa concepto → SF/Material |
| Popover = ruta con hoja «fit» y título; sin pieza propia | Apple pide hoja en anchos compactos y la hoja por ruta ya está probada | El globo para iPad |

## Ola A · la web en pantalla chica (21 dic 2026)

| Decisión | Por qué | Revisar |
| --- | --- | --- |
| DrawerShell (y SidePanelShell, que cae a él) sube desde abajo por debajo de 1024 px, pegado al borde, con asa | Lo pide la investigación; ninguna pantalla tiene que cambiar | Probar en un iPhone con Safari: el arrastre y la zona segura |
| ModalShell es hoja «fit» con asa por debajo de 1024 px; `full` no cambia | Apple no quiere diálogos centrados en anchos compactos | — |
| El asa cierra si baja más de 96 px, o con un tirón rápido de al menos 32 px | Un temblor del dedo no la cierra | Ajustar las cifras con el dedo |
| El arrastre sale solo del asa, no de todo el contenido | Un formulario largo tiene su propio scroll | Si se pide, arrastrar también desde la cabecera |
| Al abrir el cajón en pantalla chica, el foco va a la hoja y no al primer campo | Si no, el teclado sube de golpe y tapa la hoja | El modal sí enfoca su campo: es para escribir un dato rápido |
| **No** se convierten en hoja `DropdownMenuContent` ni `PopoverContent` (la investigación lo proponía) | Hay unas 40 piezas encima, con buscadores que escriben mientras la lista está abierta: una hoja taparía el campo | Pasarlo pieza por pieza en la ola G (los menús de fila y el «⋯» de la barra primero) |
| Con dedo, cada opción de menú o lista mide al menos 44 px de alto | Se tocan bien sin cambiar cómo se abren | — |

## Ola A · pantallas de módulo y teclado (21 dic 2026)

| Decisión | Por qué | Revisar |
| --- | --- | --- |
| `KeyboardFooter` con `KeyboardStickyView` de react-native-keyboard-controller 1.22.7 (`KeyboardProvider` en la raíz) | La referencia de Expo del SDK 58 dice «Included in Expo Go»: no hace falta *development build*. Al principio usé `useAnimatedKeyboard` (obsoleto) creyendo lo contrario | — |
| `ModuleScreen` sirve para module-shell y page-header | En el teléfono son lo mismo: título en la cabecera, descripción y pestañas debajo | — |
| Las acciones van en una fila de iconos a la derecha del título: buscar, filtros, «⋮» y la principal; el botón redondo queda solo en la agenda (30 dic 2026; antes, botón redondo y «⋯» en la cabecera) | Lo decidió el usuario: todo junto, como en el calendario, y sin gastar alto (`REGLAS.md`, 3 y 4) | — |
| ThemaTabs pasa a la tira deslizable si un nombre no cabe en su segmento | El segmentado del sistema corta el texto («Seguimi…») | Medir en un iPhone SE |
| Sin permiso: estado vacío con el motivo y sin acciones en la cabecera | Igual que `forbidden` en la web | — |
| La cuenta es una hoja con la sucursal y el rol; «Ver como» se mudó ahí desde «Más» | Es lo que hace account-menu en la web; en el teléfono no cabe en un menú | Cuando haya login: «Ver como» solo en demo |
| Cambiar de sucursal vuelve a montar la app, como cambiar de rol | Lo abierto era de la otra sucursal | Avisar si hay un formulario sin guardar |
| Sucursales de demo («Centro», «Norte», «Chapinero») | Las del backend simulado no se comparten con la app | Fase 5, con la API |

## Ola C · formularios (21 dic 2026)

| Decisión | Por qué | Revisar |
| --- | --- | --- |
| Una regla global en `globals.css`: por debajo de 1024 px todo campo mide al menos 16 px | Son unos 100 campos (buscadores, comandos, grupos); uno por uno se escapaba alguno y Safari hace zoom | — |
| La etiqueta visible se oculta al lector; el nombre («Correo, obligatorio») y el error van en el control | Así se oye una vez y en orden: nombre, valor, error | — |
| `FormFocusScope` ordena los campos de texto por montaje: retorno «Siguiente» y en el último `done` | El teclado no baja entre campos (`submitBehavior="submit"`) | Si un formulario monta campos tarde, el orden puede fallar: medir |
| Al enviar con errores, foco al primero y un anuncio («Faltan corregir 2 campos. Nombre: …») | Un solo anuncio en vez de uno por campo, que se pisan | — |
| Textarea fuera del orden de «Siguiente»: su retorno es salto de línea | Como en iOS Notas; para salir, se toca el siguiente campo o el pie | — |
| Letra de los campos 17 (el cuerpo de iOS), no 16 | En la app el cuerpo ya es 17; el 16 es la regla de Safari para la web | — |
| El interruptor es el `Switch` de React Native, no el universal de Expo UI | Es el mismo UISwitch y el de Material, sin un `Host` por fila; en ajustes con 20 cuesta | Si el tema no se ve en Android 14, pasar al de Expo UI |
| Casilla y radio propios con `SelectMark`, en las dos plataformas | iOS no los tiene; la fila entera es el blanco | — |
| `RadioGroup` recibe `options` y va siempre en vertical | En el teléfono las opciones en fila se cortan | — |
| En móvil `select`, `single-select` y `searchable-select` son un solo `Select` con `options` (datos, no hijos) | En el teléfono acaban en el mismo menú o la misma pantalla | — |
| En iOS el menú corto es un `Menu` de SwiftUI transparente encima del campo que dibuja Vaho | Se ve como la web y abre el UIMenu del sistema | **Probar en el teléfono**: que el toque llegue al menú en todo el campo |
| En Android y en la web, el menú corto es la hoja de acciones con «✓» en la elegida | El menú anclado de Compose pide medir el campo; la hoja ya está hecha y probada | Pasar al `DropdownMenu` de Compose si se ve fuera de lugar |
| La pantalla de selección es una ruta; opciones y `onChange` viajan en memoria con una clave en la URL | Una ruta solo recibe texto; así hay atrás, gesto y título del sistema | Si se recarga la URL, la pantalla vuelve sola |
| En la múltiple cada toque guarda; «Listo (N)» solo vuelve | Así el gesto de atrás no pierde lo marcado | — |
| `phoneCountries.ts` pasa a la lista de lo compartido | Así la app y la web tienen los mismos 22 países y el mismo formato | — |
| El dinero se escribe como número normal, no como cajero (1 → 0,01) | Es lo que hace la web hoy | Pregunta abierta de la ola C |
| El − del NumberField se dibuja con un trazo, no con un icono | El registro no tiene «menos»; sumarlo cambia el catálogo de la web | Si se suma `minus` al registro, usarlo |
| `form-drawer` es `FormSheet`: el cuerpo de una ruta-hoja, no un componente con `open` | En la app toda hoja es una ruta (ola A); así hay gesto, atrás y confirmar al descartar | — |
| El verbo del formulario va en el pie, sobre el teclado; Cancelar (o Atrás desde el paso 2) arriba | Zona del pulgar y cabe el verbo entero | Pregunta abierta de la ola C |
| `option-tile`, `radio-card-group` y `checkbox-card-group` son `CardSelection` | En una columna de teléfono son la misma fila elegible | — |
| ColorPicker: en iOS el del sistema; en Android y la web chica, muestras y HEX, sin el área de color | Hoy el color se elige casi siempre desde el logo | Portar el área si una pantalla del teléfono la pide |

## Ola D · listas (21 dic 2026)

- **FlashList v2** para toda lista larga (`@shopify/flash-list`, la que instala Expo). Las secciones cortas
  siguen siendo `View`: no hace falta reciclar diez filas.
- **La fila entera es el botón.** `ListItem` no lleva botones dentro; lo secundario va al deslizar o al «⋮».
- **Deslizar siempre tiene otra salida.** Cada acción de `SwipeRow` está también en las acciones de la fila
  para el lector, y en la web en el «⋮». Deslizar del todo ejecuta la primera acción de ese lado.
- **Orden al deslizar:** la acción peligrosa queda en el borde, la última, como en Mail.
- **En la web la fila deslizable no se anuncia como botón doble.** El rol va solo en iOS y Android; en la
  web haría un `<button>` dentro de otro.
- **La búsqueda va en la cabecera del sistema** (`headerSearchBarOptions`) en iOS y Android; en la web de
  Expo, un campo arriba de la lista.
- **Modo selección como en Fotos y Mail:** «Seleccionar» en la cabecera; a la izquierda «Todos» (o «Los N
  cargados» si la lista viene del servidor, para no prometer lo que no se ve); «Listo» a la derecha. En
  Android, mantener pulsada una fila también entra. El título dice «2 seleccionados»; el lector oye
  «2 clientes seleccionados».
- **Las acciones en lote van en una barra abajo**, solo las marcadas `bulk` cuando hay más de una fila.
  Al usarlas, el modo selección se cierra.
- **Sin páginas en el teléfono:** la lista pide el siguiente tramo al llegar al final, como en la web chica.
- **Las opciones de la cabecera se escriben completas** en cada estado; la navegación funde las opciones y
  una clave que falta se queda como estaba. Por eso `DataList` recibe `title`.
- **Mantener pulsada una fila abre sus acciones.** En iOS, el menú contextual del sistema; en Android y
  en la web, la hoja de acciones con el nombre de la fila. En una lista con selección, en Android la
  pulsación larga selecciona (Material) y no abre menú.
- **Vista previa del menú contextual: la propia fila**, que el sistema agranda. La mini ficha queda para
  después (`preview` ya existe).
- **El «⋯» de la fila va al lado de la parte que se toca, no dentro.** Un botón dentro de otro no lo
  alcanza VoiceOver y en la web es HTML inválido.
- **Probar en el teléfono:** que el toque normal llegue a la fila dentro del menú contextual de SwiftUI.
- **Búsqueda de pantalla arriba, en la cabecera**, en iOS y en Android (`useScreenSearch`). La de abajo
  de iOS 26 queda para cuando haya barra de herramientas en la pantalla.
- **Dentro de una hoja o una ficha, `SearchField`**: no hay cabecera de pila. Sin mayúscula inicial ni
  autocorrector: se buscan nombres y celulares.
- **El lector oye cuántos quedan** («3 clientes», «Sin clientes») cuando se deja de escribir. «Sin…»
  sirve igual para palabras femeninas («Sin citas»).
- **Los filtros se aplican al cambiar cada criterio**, como en la web, con el número vivo en el pie de la
  hoja. Con cero resultados el pie dice «Sin clientes» y no se apaga: deja volver y ver por qué.
- **La hoja de filtros es una ruta** (`/filtros/[id]`) cuyo contenido pinta la pantalla que filtra. La
  pantalla de abajo no se congela mientras la hoja está abierta (`freezeOnBlur: false`).
- **Segmentos con cifra: chips de una sola elección** (`FilterTiles`); lo puesto en la hoja, chips con ✕
  debajo (`FilterChips`). Con `views` y fichas a la vez, `views` irá como control segmentado arriba.
- **Trampa: el React Compiler (Expo 58) recuerda lo que se lee de un almacén del módulo.** Un hook que
  devuelve `mapa.get(id)` aparte de `useSyncExternalStore` se queda con el primer valor. La foto del
  almacén debe ser el dato mismo.
- **Reordenar va tras «Editar orden»**, con asas, nunca con pulsación larga en la lista normal (ya es menú
  contextual o selección). Sin librería: Gesture Handler 3 + Reanimated bastan para listas de menos de
  30, con filas del mismo alto y sin desplazamiento al arrastrar cerca del borde.
- **La búsqueda de toda la app es una pantalla** (`/buscar`) que se abre con la lupa de la cabecera, en
  iOS y en Android. No gasta una pestaña: los roles ya llenan 3 o 4 y la de búsqueda de iOS quedaría
  sola en una plataforma. Se puede revisar cuando se vea en el teléfono.
- **Los recientes se guardan en el teléfono** (AsyncStorage) como tipo e id, como en la web: un cliente
  borrado no vuelve. Se quitan deslizando o con «Borrar».
- **Buscar sigue la regla de la web** (`lib/search/personSearch.ts`, ahora compartido): palabras en
  cualquier orden, sin tildes, y celulares por sus cifras. También en `DataList`.
- **En la web chica, deslizar filas espera** a que se decida qué acción va a cada lado en cada pantalla
  (pregunta 1 de la ola D). Mientras, el «⋯» de la fila abre la hoja de acciones.
- **Para revisar:** la propuesta de lados es Agenda: inicio «Confirmar», final «Cobrar» y «Cancelar»;
  Clientes: inicio «Llamar», final «Mensaje». Es la que usan las demos.

## Preguntas abiertas de las olas E a J (para revisar)

Ninguna frena el trabajo de hoy: cada una tiene una opción por defecto en su informe (`docs/movil/olas/`).

- **E · agenda:** ¿se redondean los minutos con un aviso, en vez de elegir de una lista de 15? ¿El barbero abre Agenda y recepción abre Día? ¿Mover a otro barbero solo desde el menú? ¿Android usa su rango nativo?
- **F · gráficas:** ¿se aprueba `ChartSpec`, que la web también adoptaría? ¿Dos series como máximo en el teléfono? ¿Dos cifras por fila a 375 px?
- **G · acciones:** ¿basta un color plano en `PanelCard` o se instala `expo-linear-gradient`?
- **H · IA:** ¿se pasa ya a *development build* por la voz? ¿Clipper habla con el iPhone en silencio?
- **I · teléfono:** ¿qué backend manda los avisos y qué rol recibe cuál? ¿Nombres de clientes en la pantalla bloqueada? ¿Face ID en la tableta compartida de recepción? ¿Consentimiento para fotos del corte?
- **J · marca:** ¿hay 6 MB para el vapor en Skia?

## La doc: móvil dentro de cada sección (2026-12-21)

- **Ya no hay pestaña «Móvil» ni teléfonos dibujados.** Se probaron dos versiones el mismo día (la app
  de piezas en un teléfono por sección, y después con controles al lado sincronizados) y el usuario las
  descartó: «conserva todo igual que en web y solo cambia el componente». Quedó así:
- **Debajo del encabezado de cada ficha, Web · Móvil** (`src/docs/mobile/PlatformView.tsx`). Se recuerda
  de una ficha a otra. No hay selector global en la cabecera de la doc ni filtro del menú.
- **Con «Móvil», las mismas secciones con el mismo diseño**: cambia el texto de entrada (lo que cambia en
  el teléfono) y la pieza toma las medidas de la app. El botón lo hace con una clase (`.vaho-movil` en
  `dos.css`) que lleva el botón de la web a 28 · 36 · 44 · 52, letra de 13 a 17 y sin «encima». Botón,
  además, cambia sus datos: tamaños de la app, estados del dedo (sin «encima» ni foco), dónde vive cada
  tipo y la fila apilada.
- **«Código › Importar» es la misma tarjeta de la web**: con Móvil solo cambia el import y el archivo.
- **«Diferencias con la web» (o «con la app», según la vista), en Uso detrás de «Estados»**: arriba, el
  comparador (`src/docs/mobile/PlatformCompare.tsx`): pastillas para elegir qué comparar y la misma pieza
  viva en dos mitades fijas, separadas por una línea quieta (la línea que se arrastraba se probó y se
  quitó: no tenía sentido moverla). Cada lado lleva su nota dentro y el alto medido en vivo. Las fichas
  genéricas comparan su «Pruébalo» y sus primeros ejemplos; Botón trae aspectos propios. Debajo, el
  listado en texto (`PlatformDiff`): las mismas cinco filas en todas las fichas (`diffRows.ts`) y ninguna
  celda vacía; lo que no aplica dice por qué (voz › «Nada vacío», vigilado por `diffRows.test.ts`). `.vaho-movil` en `dos.css` da las medidas de la app a botón, campos,
  select, interruptor (51 × 31), casilla, radio y toggle.
- **Lo propio de cada pieza** vive en `src/docs/mobile/diffs/<grupo>.ts`: de 3 a 6 filas por cada ficha (las 84 que ya
  están en la app, leídas de la pieza web y la nativa, y las 180 restantes con lo decidido en la matriz y la
  investigación de su ola; las solo web dicen qué usa la app en su lugar). Va delante de las cinco filas
  comunes. Una ficha o pieza nativa nueva sin sus filas hace fallar `diffs.test.ts`.
- **La cabecera de toda ficha es la misma** (`EntryHeaderActions`): «Copiar import», «Copiar para IA» y
  «Markdown», cada uno con menú Web o Móvil (app). El Markdown de la app sale de `mobileMarkdown.ts`; lo
  que aún no está en la app queda en el menú diciendo cuándo llega.

## 2026-12-22 — Investigación por pieza, una por una

- Todas las fichas (y las piezas solo de móvil) tienen las mismas siete filas en el mismo orden: Medidas, Al tocar, Estados, Disposición, Lector de pantalla, Solo en la app, Solo en la web (`src/docs/mobile/diffs/spec.ts`). Debajo van las comunes: Cómo llega, Estado, Por debajo de 1024 px e Import.
- Cada pieza se investigó contra Apple HIG, Material 3 y uno o dos sistemas más (Polaris, Atlassian, Ant Design Mobile, Fluent 2, Carbon), partiendo de la pieza web actual. Informe por pieza en `docs/movil/piezas/<id>.md`; fichas en `src/docs/mobile/diffs/fichas/loteNN.ts`; plan en `docs/movil/investigacion/`.
- Las filas viejas por grupo (`diffs/primitivos.ts` y demás) se borraron. `spec.test.ts` exige investigación para toda ficha y toda pieza nativa.
- Lo que la investigación propone cambiar en la matriz, y los fallos que vio en la web y en la app, están en `docs/movil/investigacion/HALLAZGOS.md`. Sin aplicar salvo dos arreglos: el orden de hooks de `RowActionsMenu` y el `value` de `Progress`.

## Ola E · fechas y horas (22 dic 2026)

- **La hora es una lista en una hoja, no la rueda del sistema.** La ola E proponía ajustar 9:10 a 9:15 al
  soltar; la ficha de la pieza (`piezas/time-picker.md`) la corrige: esa rueda no tiene paso ni horas
  bloqueadas y el ajuste sorprende. El paso por defecto es 30, como en la web. `isTimeDisabled` puede
  devolver el motivo.
- **La fecha sí es la del sistema.** Expo no deja poner título al diálogo de Android: quedó sin `dialogTitle`.
- **El rango usa «Desde» y «Hasta» en los dos sistemas.** El rango de Material no se usa: dos caminos para lo
  mismo y uno solo se puede probar aquí.
- **Deslizar para cambiar de día es una pieza aparte (`PeriodSwipe`)**, porque el gesto va sobre el contenido
  y no sobre las flechas.
- **Sin pieza propia** (`SIN_PIEZA_PROPIA` en `movilClasificacion.mjs`): lo que otra pieza ya hace o nadie usa
  dejó de contar como pendiente. La doc dice cuál usar en vez de prometer una ola.

## Ola F · cifras y gráficas (22 dic 2026)

- **`d3-shape` y `d3-array` en vez de `d3-scale`.** Solo hacen falta el trazo suave y los cortes redondos del
  eje; la escala es una regla de tres (`charts/geometry.ts`).
- **La web y la app comparten las cuentas**, no el dibujo: `components/charts/chartMath.ts` (dorados, reparto del
  waffle, media móvil, cuándo una variación es plana) y `lib/charts/spec.ts`.
- **`ChartSpec` todavía no llega a la web.** Pasar `option` a `spec` sin una pantalla que lo pida sería escribir
  dos veces cada gráfica. Tampoco lleva dos ejes: dos medidas distintas son dos gráficas.
- **El valor se lee en una línea encima del lienzo**, no en un globo. Guarda el alto mayor para que la gráfica no salte.
- **Lo destacado se queda** al levantar el dedo y se quita tocándolo otra vez.
- **Filtros y detalle usan la misma hoja viva** (`overlays/liveSheet.ts`).
- **Por revisar: dos dorados se parecen en oscuro.** El primero y el segundo de la escala, los de dos series, se
  separan poco (ΔE 11,6 y se recomienda 15). Es la escala de la web, así que no se cambió solo aquí. Mientras, los
  separan el aire entre tramos, la leyenda y la línea de lectura.
- **Necesita un teléfono:** arrastrar sobre una gráfica dentro de una pantalla que se desplaza, las dos alturas de
  la hoja de detalle y el recorrido con VoiceOver y TalkBack.

## Ola G · paneles, acciones y contenido (22 dic 2026)

- **Se construyen las 33**, también las que nadie usa todavía en la web. La decisión 8 de la ola las dejaba para
  después; el usuario pidió primero el sistema completo.
- **La web y la app reparten igual.** Qué acción se ve y cuál va al menú (`railTiers.ts`), cómo se busca una plantilla
  (`templateCatalog.ts`) y de qué tipo es un archivo (`fileInfo.ts`) son un solo código.
- **La barra de selección es de Vaho** en iOS y en Android, no la del sistema. Ocupa el sitio de las pestañas y se
  prueba una sola vez.
- **Lo que en la web es un panel con hijos, aquí es un hook.** `useSettingsDrawer`, `useTaskPanel` y
  `useTemplateCatalog` devuelven la función que abre: el estado sigue en la pantalla y el modal lo lee vivo.
- **Salir con cambios siempre pregunta**, con la alerta del sistema. Cubre el gesto, «Atrás» y «Cancelar».
- **La acción de un caso está a la vista.** Deslizar la fila es el atajo, nunca la única forma.
- **Compartir un archivo comparte su dirección.** Mandar el archivo pide `expo-sharing`, que no está instalado.
- **El pie deja 12 pt abajo** en los teléfonos sin barra de inicio. Antes el botón tocaba el borde.
- **Necesita un teléfono:** pellizcar y bajar la foto en el visor, el estirón de la portada, cerrar un modal
  deslizando con cambios, la barra que reemplaza las pestañas y el botón redondo.

## Lo suelto de B, C y E (22 dic 2026)

- **Tres piezas no se construyen aparte.** `status-badge-animated` es `StatusBadge` con `live`; `input-group` es
  `Input` con `prefix`, `suffix` y `trailing`; `button-group` se queda en la web.
- **La agenda usa un solo gesto largo.** Mantener y soltar abre las acciones; mantener y mover cambia la hora. El menú
  contextual del sistema en iOS no deja convivir las dos cosas.
- **Arrastrar cambia la hora y nada más.** De lado se pasa de persona, así que cambiarla va en «Mover», dentro de las
  acciones. Estirar la cita para que dure más queda en la web.
- **Los colores de la agenda se comparten con números** (`components/scheduling/scheduleColors.ts`), porque la app no
  lee `schedule.css`. Una prueba vigila que sean los mismos.
- **El vacío lleva la ilustración de vidrio**, como en la web. Antes la app ponía el icono en una caja gris.
- **Necesita un teléfono:** arrastrar una cita dentro de la agenda que se desplaza, pasar de persona sin mover una
  cita, el fundido del estado con VoiceOver y el degradado del botón de IA en un Android sencillo.

## Ola H · el chat y la voz (22 dic 2026)

- **El orbe se dibuja en SVG**, no con Skia. Skia suma varios megas a la app y aquí solo pintaría una pieza.
- **La web y la app comparten el chat entero menos lo que se ve.** Las acciones sobre la conversación
  (`actions.ts`), la sesión de voz (`voiceSession.ts`) y el saludo son un solo código en `src/lib/chat`.
- **La voz es la del sistema**, para oír y para hablar. La voz natural del servidor queda para cuando la app tenga
  sesión.
- **El hilo es una lista simple.** FlashList se guarda para conversaciones de cientos de mensajes.
- **Copiar, leer y opinar están a la vista** en cada respuesta. En tu mensaje, salen al mantener pulsado.
- **Adjuntar fotos espera a la ola I**, que trae la cámara y la galería.
- **Las conversaciones se guardan en el teléfono** y no pasan a la web. Eso pide servidor.
- **Necesita un teléfono:** los permisos del micrófono, oír y hablar, una llamada en medio, el teclado con la caja,
  VoiceOver y el orbe en un Android sencillo. La voz pide una compilación propia, no Expo Go.

## Ola I · archivos, avisos y el teléfono (22 dic 2026)

- **Lo del sistema es del sistema.** Fotos, archivos, cámara, recorte y compartir abren lo que el teléfono ya trae.
  Fotos y Archivos no piden permiso.
- **El permiso de avisos se pide cuando sirve**, con una pantalla previa y una vez por tema. «Ahora no» no gasta el
  permiso del sistema.
- **Hoy los avisos salen de la app.** Los que manda el servidor esperan a que exista uno.
- **Sin conexión, unas cosas esperan y otras no se pueden.** Notas y comentarios van a una cola. Cobrar o mover
  una cita se bloquea y dice por qué.
- **Face ID es opcional** y siempre queda el código. Si el almacén seguro no contesta, se cierra. En el teléfono de
  la sucursal va apagado. Desde «Sesión y datos» está puesta en la app.
- **El widget y la cita en curso solo dicen el nombre de pila.** En la pantalla bloqueada, el widget ni eso.
- **Los atajos llevan a su pestaña.** «Nueva cita», «Cobrar» y «Bloquear horario» abrirán su hoja cuando existan
  esas pantallas (`?accion=`).
- **Los procesos tienen su propia tienda en la app**, igual que la de la web. Unirlas toca una carpeta protegida.
- **Necesita un teléfono y una compilación propia:** permisos, cámara, Face ID, avisos, widget, cita en curso y
  atajos. `expo-quick-actions` todavía no declara compatibilidad con Expo 58.
- **Por decidir:** si la captura de un comentario puede llevar datos de clientes, y el consentimiento para guardar
  la foto del corte.

## Ola J · la atmósfera (22 dic 2026)

- **Sin Skia.** Todo va en SVG y Reanimated, así que la app no pesa más. El vapor queda quieto: un shader pediría
  unos 6 MB para una sola pantalla.
- **En las pantallas de trabajo, solo un halo arriba.** Lo pone `ModuleScreen` en todas. Va muy suave (6 % en claro,
  10 % en oscuro) porque encima hay texto pequeño.
- **Vapor, viñeta, grano y logo que late son del inicio de sesión.** Se ven en la entrada
  de la app y en la demo «Entrada a la app».
- **El haz de IA corre solo mientras Clipper piensa.** En reposo es un borde quieto y al escribir manda el foco.
- **Los fondos se apagan** con «Aumentar contraste» y «Reducir transparencia» en iOS, y con el texto de alto
  contraste en Android.
- **El pelo de la reserva ya está construido**, aunque la reserva del cliente todavía es web.
- **Necesita un teléfono:** el halo bajo la cabecera de vidrio de iOS 26, el grano en una pantalla OLED, y los haces
  y el pelo en un Android sencillo.
- **El texto tenue en oscuro se aclaró** (24 dic 2026): quedaba entre 3,7 y 4,3 de contraste y ahora pasa de 4,5 en los diez
  temas, también sobre tarjetas y menús. El secundario subió con él. Sale de `buildTokens`, así que vale para la web y la app.
- **Un arreglo para ingeniería:** los colores de pelo pasaron de `HairBurst.tsx` a `hairStrands.ts`, para que la app
  los use. La excepción de `scripts/check-design-system.mjs` nombra el archivo viejo y salen dos avisos.

## Sesión y datos (22 dic 2026)

- **El backend de demo va aparte, no dentro de la app.** `npm run api` sirve en Node los mismos manejadores de la
  web. Meterlos en la app sumaba 339 archivos y piezas del navegador. Así, además, la app habla por red de verdad:
  apagar el servidor es quedarse sin conexión.
- **La dirección de la API** sale de `EXPO_PUBLIC_API_URL` al compilar. En desarrollo, sin ella, es el equipo que
  sirve el código.
- **El token vive en el llavero del teléfono**, no en el almacenamiento normal, y no pasa a otro teléfono. Al
  reinstalar la app en iOS se borra: el llavero sobrevive a la app.
- **La app abre sin conexión** con la sesión guardada y la confirma después. Solo un 401 la cierra.
- **Los datos de clientes no se guardan en el disco.** Se piden al abrir. Al salir se borran la caché y las
  conversaciones con Clipper, que ahora son de cada persona.
- **Sin sesión no se abre nada de la barbería**, tampoco con un enlace. Las piezas sí, y la doc sigue sin pedirla.
- **«Ver la app como» es solo para mirar**, con los roles que permite el de cada quien, igual que en la web.
- **Entrar con otro número o crear la cuenta** se hace en la web. La entrada lo dice.
- **Necesita un teléfono:** el llavero, Face ID al volver y el código que el teclado propone.

## Clientes (22 dic 2026)

- **La regla es la de la web, no una copia.** Filtros, orden, siguiente acción, permisos y validación salen de los
  mismos archivos (`src/mobile-shared.json`). Para eso se separó lo puro de lo que pinta o navega.
- **Los textos también.** `t("customers…")` en `~/i18n` lee los diccionarios `book` y `customers` de la web. Cada
  módulo nuevo suma el suyo.
- **La ficha tiene tres pestañas, no cinco:** Resumen, Visitas y Datos. Cortes, Fidelidad y Métricas siguen en la
  web hasta decidir qué de ellas hace falta de pie y con una mano.
- **«Crear cita» es la acción principal de la ficha**, salvo si el cliente está bloqueado. No se enlaza a Seguimiento
  ni a Momentos: todavía no están en la app.
- **«Aprendiendo su ritmo» no sale en la fila**: no pide hacer nada y le quitaba sitio al nombre.
- **El barbero ve lo que cobró él**, visita por visita y en el total. En la web el total suma lo de todos.
- **Las notas de salud piden el permiso del cliente**, que por ahora se registra en la web.
- **Sin conexión se ve lo último que se cargó**, pero no se guarda nada: el cambio falla, se avisa y lo escrito queda.
- **Necesita un teléfono:** llamar, abrir WhatsApp, los gestos de la fila y el teclado en los formularios.

## Agenda (22 dic 2026)

- **Un día, con quien trabaja lado a lado** (desde el 29 dic 2026; antes, un barbero a la vez). El barbero ve solo su columna.
- **El día se cambia con flechas y calendario**, no con la tira de días: la tira le quitaba dos citas a la vista.
- **Las canceladas y las que no vinieron no ocupan sitio.** Se ven con el filtro «Anuladas», que sale si hay alguna.
- **La cita dice primero lo que cuida la salud** (alergia, medicamento) y después qué toca. El pie trae esa acción.
- **«Cancelar cita», no «Cancelar».** En una hoja de acciones, «Cancelar» a secas es cerrarla.
- **Crear y cambiar son la misma hoja.** Solo ofrece horas libres. Quien puede saltarse el horario tiene «Otra hora» y
  un aviso con el motivo del choque. El barbero no lo tiene, igual que en la web.
- **Mover en la agenda** revisa el choque antes de soltar. Dueño, administración y recepción pueden mover igual, con
  una pregunta.
- **Un solo aviso a la vez.** El nuevo quita el anterior: su «Deshacer» ya no volvería a donde dice.
- **El cobro es el de todos los días:** una cita, con propina, en efectivo, tarjeta o transferencia. Cupones, saldo,
  tarjetas de regalo, pagos en partes y visitas de varias citas se cobran en la web. La hoja lo dice.
- **Los bloqueos** pueden ser de un rato, durar varios días o repetirse; al repetir se propone un año. De un solo día, las citas de
  debajo se mueven antes; en los demás solo se avisa cuántas hay en los primeros 30 días. Los edita quien arregla la agenda
  (dueño, administración y recepción). El barbero en renta quita los suyos; el de comisión no bloquea.
- **Una hora sin equipo no se ofrece.** Si el vaporizador ya lo tiene otra cita, esa hora no sale, aunque el barbero esté libre.
  El barbero no ve las citas de los demás: si choca, lo dice el servidor al guardar.
- **Lo filtrado se ve en fichas** y sigue puesto al cambiar de día o de vista. En la rejilla, lo que no cumple se apaga; en la lista,
  no sale. Semana y mes no filtran por servicio, equipo ni cliente: sus cifras son de todas las citas.
- **Las citas enlazadas llevan el icono y «1/2» con el color de su grupo**, en la rejilla y en la lista. La cita las enseña todas con su total.
- **Enlazar y separar están en el «⋯» de la cita**, no en su pantalla: se hace pocas veces. Se elige entre las del día, buscando
  por cliente o barbero. Se guardan todas o ninguna, y se puede deshacer. Una cobrada no se enlaza.
- **«Ver en el calendario»** lleva de una ausencia o un bloqueo a su día: queda solo, con las citas apagadas y una ficha para
  quitarlo. La que espera aprobación se pinta como propuesta. Elegir otro filtro la quita.
- **El asistente del día es una pantalla del «⋯».** Escribir la cita solo llena el alta: se revisa y se crea ahí.
- **En la agenda se escribe por SMS**, como en la web. En Clientes, por WhatsApp.
- **Fuera de la app, por ahora:** repetir una cita, productos y precios a mano. A un cliente nuevo se le crea la ficha y desde ahí la cita.
- **Sin conexión se ve el último día cargado** y se puede llamar. Crear, cambiar y cobrar esperan a tener internet.
- **Necesita un teléfono:** arrastrar una cita, llamar, los atajos del icono y el teclado al escribir el efectivo.

## Caja (22 dic 2026)

- **Un día a la vez**, hacia atrás. Los periodos, el libro de pagos, el buscador, la descarga en CSV y los
  filtros por barbero o forma de pago siguen en la web. Aquí se filtra por estado.
- **La llevan dueño, administración y recepción.** Los barberos no tienen la pestaña, y el enlace tampoco se la abre.
- **Recepción cuenta a ciegas**: no ve el efectivo esperado, y al cerrar un turno la app tampoco le dice la diferencia
  (la web sí). Sumando las cuentas una por una todavía se puede deducir, en la app y en la web: está bien así (decidido el 23 dic 2026).
- **El dinero cuenta el día en que se mueve.** La cita de ayer que se cobra hoy entra en la caja de hoy.
- **Arriba, lo que entró y la acción de cerrar.** Lo que quedó sin cobrar en días anteriores sale encima, con «Cobrar».
- **Contar por billetes viene puesto**: encuentra el que se sumó mal. También se puede escribir solo el total.
- **Cerrar pregunta qué se cierra**: el día o el turno. El turno siguiente abre con lo que se contó.
- **Lo grave de la revisión se marca antes de cerrar.** Si la revisión no carga, no frena.
- **Vender es solo mostrador y de una vez**: sin cita, sin pago mixto. Queda a nombre de la barbería si no se elige a alguien.
- **Devolver es por monto.** Elegir qué líneas vuelven, y regresar el producto al inventario, se hace en la web.
- **Cerrar, vender, anotar y devolver no se envían con la tecla de retorno**: mueven dinero.
- **Sin conexión se ve lo último cargado.** Vender, anotar, cerrar y devolver esperan a tener internet.
- **Necesita un teléfono:** el teclado al contar billetes y las hojas largas.

## Inicio, Mi pago y Más (22 dic 2026)

- **La cifra de Inicio es la de Caja.** No usa `/metrics/business`: cuenta otra cosa y las dos no cuadrarían.
- **Inicio es de dueño y administración.** Los demás roles entran directo a su agenda.
- **Mi pago es solo el propio.** El certificado de ingresos y la reputación siguen en la web.
- **«Más» abre en la web los módulos que la app no tiene**, con la dirección de `EXPO_PUBLIC_WEB_URL`.

## La app en inglés (22 dic 2026)

- **El inglés se pone al compilar.** El código se sigue leyendo en español y no hay que inventar claves: el texto es la clave.
- **El idioma es el del teléfono**, fijo desde que abre la app. Inglés si está en inglés; español en cualquier otro caso.
- **Los errores que escribe el servidor llegan en su idioma.** Los propios de la app sí salen en inglés.
- **Los motivos de un «No útil» al chat se envían en el idioma en que se leen.** Si se van a contar, conviene un código fijo.
- **Quedan en español** las demos de la doc y los widgets, que corren fuera de la app.
- **Para revisar:** el inglés lo escribió la IA con la voz de Vaho. Falta que lo lea alguien que trabaje en inglés.
- **Necesita un teléfono:** los avisos de permisos en inglés, que solo salen en la app instalada.

## Lo que se lee, se ve y no se pierde (24 dic 2026)

- **El contraste se ajusta en la app, menos el gris del texto, que sale de `buildTokens` para la app y la web.** `readable.ts`
  mueve solo lo que no llega, y lo justo, en los diez temas y los dos modos: 4,5 el texto y 3 el borde de un campo o casilla.
- **La marca como letra o icono es `primaryText`** (`text-primary-text`). `primary` queda para rellenos: en varios temas no se
  leía como texto.
- **Los bordes de los campos se ven más que en la web.** Estaban en 1,3 y un campo vacío casi no se distinguía.
- **La clave de un cobro se guarda en el teléfono antes de enviarlo.** Si la app se cierra a la mitad, al repetirlo el
  servidor lo reconoce. Vale 24 horas, como en el servidor, y no lleva datos del cliente ni de la venta.
- **Una respuesta que se corta a la mitad cuenta como «sin respuesta»**, en la app y en la web.
- **Toda pantalla empujada que se desplaza usa `ScreenScroll`** (`~/vaho/overlays`): el campo sube con el teclado y lo último
  no queda tras la barra de Android. El pie va en su prop `footer`.
- **Todo lo que se toca en Android responde con su onda**, también las filas y tarjetas que no pedían color.
- **Si una pantalla falla sale `ErrorScreen`, no se cierra la app.** Los errores llegan a `reportCrash`, sin correos ni
  cifras largas.
- **Los errores van a Sentry** (`crashService.ts`). Sale el error, dónde pasó y el modelo del equipo; no quién usa la app, ni
  direcciones, ni lo que hizo antes. Mientras se desarrolla no se envía nada.
- **Para encenderlo, al compilar:** `EXPO_PUBLIC_SENTRY_DSN`. Para que el error diga archivo y línea, también `SENTRY_ORG`,
  `SENTRY_PROJECT` y `SENTRY_AUTH_TOKEN` (este es secreto: va en EAS, nunca en el repo). Sin la primera no llega ninguno.
- **Necesita un teléfono:** la onda en las esquinas redondeadas, el teclado sobre los paneles y la barra de tres botones.

## Listas y revisión del código (24 dic 2026)

- **Lo marcado sigue marcado al buscar otra cosa.** La barra cuenta y actúa sobre lo mismo, se vea o no. «Todos» suma lo que
  se ve a lo que ya estaba marcado.
- **El atrás de Android sale primero de la selección.** Con una hoja encima, el atrás es de la hoja.
- **El lector dice el estado de la fila** («Bloqueado») al final. Sale solo de `StatusBadge` o `Badge`; con otra cosa en
  `badge`, hace falta `badgeLabel`.
- **Marcar una fila repinta solo esa.**
- **Una fila deslizada se cierra cuando la lista la reutiliza** para otro registro (`rowId` en `SwipeRow`).
- **`npm run lint` y `npm run check:compiler` van en `verify`** y no admiten avisos. El compilador de React se salta en
  silencio lo que no entiende; ahora falla. Quedan doce pantallas anotadas en `scripts/check-compiler.mjs`, casi todas de
  agenda y caja: la lista solo se acorta.
- **No hay regla automática de accesibilidad:** `eslint-plugin-react-native-a11y` aún no admite ESLint 9. Se revisa en las pruebas.

## Sin sucursal no se carga para siempre (24 dic 2026)

- **Si la lista de sucursales falla, lo que depende de una sucursal lo dice** y «Intentar de nuevo» vuelve a pedirla. Toda
  consulta de sucursal pasa por `useBranchQuery` (`src/data/branchQuery.ts`); una nueva también debe hacerlo.
- **No se tapa la app entera.** Clientes, Más y Tu cuenta funcionan sin sucursal, y la sesión no se cierra.
- **Un negocio sin sucursales activas también lo dice**, en vez de quedarse cargando.
- **Vender, anotar un movimiento, cerrar la caja y devolver** no abren el formulario sin sucursal.
- **En `Tree`, una hoja solo de lectura es texto, no un botón.** Lo apagado se atenúa una vez, no dos.

## Formularios: el error se encuentra y el número no se sale (24 dic 2026)

- **Si guardar falla y hay campos con error, `FormSheet` va al primero** y dice cuántos son. La pantalla solo pone el `error`
  de cada `Field` y deja que `onSubmit` falle, como ya hacía. En uno de texto abre el teclado; en un Select, una casilla o
  una fecha trae el campo a la vista y lleva ahí al lector.
- **Un control nuevo que no sea de texto pone `ref={field?.targetRef}`** en lo que se toca. Sin él, el campo se trae a la vista
  y el error se anuncia, pero en Android el lector no llega solo al control.
- **El primero es el de más arriba en pantalla**, no el que se montó antes.
- **Con error, el lector dice el error antes que la ayuda** en Checkbox, Switch y RadioGroup.
- **`NumberField` entrega siempre un valor entre `min` y `max`.** Pasarse del máximo se corrige al escribir. Quedarse por debajo
  del mínimo se corrige al salir, porque puede faltar una cifra: en «25», el «2» aún no llega a 10.
- **Con `readOnly` o `disabled`, el lector tampoco cambia el número.**

## Fidelización: los filtros de la respuesta (24 dic 2026)

- **Tema, canal, etapa, ritmo y reseña de Google solo filtran Satisfacción**, como en la web. Métricas no se calcula con ellos, así
  que allí ni se ofrecen ni se enseñan sus fichas. Siguen puestos al volver.
- **«Quitar filtros» los quita todos**, los comunes y los de la respuesta. El de la hoja deja el periodo, que se elige fuera de ella.

## «Atrás» dos veces seguidas (24 dic 2026)

- **Dos toques seguidos en «Cancelar» o «Cerrar» cuentan como uno.** Antes el segundo cerraba también la pantalla de detrás. Todo
  botón que sale llama a `goBack()` de `~/vaho/navigation`, no a `router.back()`.
- **La pregunta de descartar sale una vez**, aunque se pida salir dos veces mientras está abierta.


## Tiras de chips y límites de fecha (24 dic 2026)

- **Una fila de chips que se desliza es `ChipRow`**, no un `ScrollView` suelto. El `ScrollView` recorta el `hitSlop`, y los
  chips de 32 se quedaban en 32. `ChipRow` mide 44 en iOS y 48 en Android, y en pantalla ocupa lo mismo que antes.
  La usan `FilterTiles`, `FilterChips`, las sugerencias del chat y los filtros de fidelización.
- **Lo que va encima o debajo de la tira queda a 8 o más**: ese espacio también es de los chips.
- **Los límites de iOS pasan por `systemRange`**, a días enteros. Con el mínimo después del máximo, Swift cierra la app, y
  bastaba con dos horas del mismo día.
- **En `DateRangePicker`, una fecha fuera de `minDate` y `maxDate` no le pone tope a la otra.** Se ve vacía y se elige de nuevo.


## Fotos: recortar, subir y ver muchas (25 dic 2026)

- **Más de 30 fotos van en `ImageGridList`**, que es la pantalla entera y solo monta las que se ven. `ImageGrid` queda para
  unas pocas dentro de otra pantalla, porque las monta todas.
- **`MediaItem` tiene `thumb`**: la foto en pequeño, de unos 400 px. Sin ella, la rejilla descarga la foto completa. La API
  tiene que mandarla; hoy no lo hace.
- **El recorte se mide sobre la foto de verdad.** Android carga la de pantalla reducida, así que `ImageCropValue` lleva en
  `photo` el tamaño en el que se midió, y `cropImage` lo pasa al del archivo. El trozo nunca se sale de la foto.
- **`FileUpload` suma a lo que hay al terminar**, no a lo que había al abrir el selector: lo quitado mientras tanto no vuelve.

## La app instalable (25 dic 2026)

- **No pide avisos de un servidor** (`aps-environment`): los de hoy salen del propio teléfono, y ese permiso impide instalarla con
  una cuenta de Apple gratuita. Lo quita `app.config.js`; cuando el servidor mande avisos, se vuelve a pedir.

## Agenda: ausencias de varios días y bloqueos de fuera de hora (25 dic 2026, web y app)

- **Una ausencia de varios días tapa todos sus días** en la rejilla, no solo el primero, y cuenta como choque en todos.
  `layoutEvents` recibe el día de la columna para saber qué parte le toca.
- **Un bloqueo que cruza las horas visibles se corta**; no se corre a otra hora. La tarjeta sigue diciendo su hora completa.
- **Un bloqueo del todo fuera amplía las horas** (`hoursWithBlocks`). Uno que las cruza no: uno de todo el día estiraría la
  agenda a 24 horas.
- **Las citas siguen igual.** Siempre amplían las horas, y nunca se dejan de dibujar.

## Un mismo contrato para todas las piezas (25 dic 2026)

- **Los nombres se unificaron de una vez, sin dejar los viejos**: `onChange` → `onValueChange`, `accessibilityLabel` y
  `ariaLabel` → `aria-label`, `onItemClick`, `onSliceClick` y `onSegmentPress` → `onItemPress`. La app es la única que usa estas
  piezas; tener dos nombres sería peor que cambiarlos. La web conserva los suyos.
- **Vacío es `null`**, y solo lo entrega la pieza que se puede vaciar. Antes llegaba `undefined` de una fecha y `""` de una hora.
- **No se añade un `ref` a cada control**: el foco ya lo lleva `Field`.
- Las reglas están en `REGLAS.md`, punto 8.

## Lo que todavía no está conectado no finge que sí (25 dic 2026)

- **Clipper no se ve en una sesión de verdad**: ni la pestaña, ni la voz, ni «Preguntar a Clipper» en la búsqueda, y un enlace
  guardado lleva al inicio. Sigue en las piezas de la doc. Se enciende en `clipperAccess.ts` cuando `AgentProvider` hable con el
  servidor. El asistente del día se queda: usa las reglas de la agenda y no inventa nada.
- **Los comentarios se guardan en el teléfono y la app lo dice.** El botón es «Guardar», y «Más» cuenta los que esperan. Saldrán
  solos cuando `send` exista en `src/system/feedbackOutbox.ts`.
- **Son de cada persona y no se borran al salir**, porque nadie más los tiene. Los adjuntos se copian a la carpeta de la app: los
  de la carpeta temporal los borra el sistema.
- **`POST /feedback` no sirve tal cual:** solo acepta la campaña que esté activa y peticiones desde la web.

## La búsqueda busca clientes de verdad (25 dic 2026)

- **Usa la misma lista que «Clientes»** (`useCustomers`): la misma caché y los mismos permisos. El barbero encuentra los suyos,
  y sin permiso de contacto el celular ni se enseña ni se busca. Los de ejemplo quedan solo en las piezas de la doc.
- **Se busca por nombre, celular y correo.** Lo que se lee debajo (`detail`) no: «visita» los traería a todos.
- **Las pantallas son las que esa persona puede abrir**: sus pestañas y las de «Más», de la misma lista (`useMoreModules`).
- **Salen cinco clientes y se dice cuántos hay** («5 de 12»): con más, se sigue escribiendo.
- **Al abrir algo la búsqueda se cierra**, y «Atrás» desde la ficha lleva a la lista.
- **Los recientes son de cada persona** (`vaho.search.recents.<id>`). Solo guardan el tipo y el id, así que se quedan al salir.
- **`/buscar` pide sesión.** Antes se abría sin ella.
- **La lupa va en la cabecera de las pestañas** (28 dic 2026), junto al avatar y para todos los roles. No en Clientes ni en Mi
  cartera, que ya tienen su buscador. La agenda conserva «Buscar una cita» en su «⋯»: busca otra cosa.

## Preparar la publicación (28 dic 2026)

- **La app se llama Barberlytics**, que es el nombre que conocen las barberías. Vaho es el sistema de diseño. El identificador
  es `com.barberlytics.app`, y no cambia después de la primera subida. El enlace interno `vaho://` sigue igual: la gente no lo ve.
- **Compila EAS, y el número de compilación lo lleva EAS.** `preview` y `production` no salen sin la dirección del servidor y de la web.
- **Sin Clipper no hay micrófono.** Se quita también la librería, no solo el texto: Apple rechaza una app que la trae sin explicar para qué.
  Una prueba avisa si vuelve uno sin el otro.
- **Sin leer todas las fotos en Android.** Lo pedía la librería de capturas, solo en Android 13: ahí la app ya no se entera de una captura.
- **Las pantallas de prueba solo existen al desarrollar y en la doc.**
- **La política de privacidad se abre desde «Tu cuenta».** Es la de la web, que sigue en borrador.
- Los pasos y lo que se responde en las tiendas: `PUBLICAR.md`.
- **La primera versión es solo para iPhone.** En iPad no se ha probado y, una vez publicado, Apple no deja quitarlo. En un iPad se instala
  igual, en tamaño de teléfono. Las tabletas Android siguen: Google no pide quitarlas.

## Listas en tarjetas · 29 dic 2026

- **Un registro, una tarjeta.** En el teléfono, un bloque con líneas se leía como la tabla del escritorio. Cambia lo decidido el 22 dic.
- **Las opciones siguen en bloque:** menús, ajustes, selectores y búsqueda.
- **Lo que casi todos cumplen no se dice.** En Servicios y Productos la insignia sale solo en lo inactivo.
