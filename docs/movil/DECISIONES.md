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
- Si `react-native-keyboard-controller` funciona en Expo Go o hace falta un *development build*.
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
