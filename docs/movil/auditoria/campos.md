# Auditoría de móvil · campos

`ui`, `forms`, `selection`, `date`, `typography` e `icons`: 88 fichas. 22 dic 2026.

**Cómo se miró.** Las 664 escenas de la app, capturadas a 320 y 430 en claro, a 375 en oscuro y a 375 con la letra al
130 %. En cada una se midió qué se sale, qué se corta y qué mide menos de 44. Nada se sale; lo único que sigue cortado
a propósito son los ejemplos de texto recortado de `heading` y `text`.

**Lo que tocaba a muchas a la vez**

- **Rellenos invisibles.** El color suave de los diez temas (`--muted`) es casi igual al fondo de la página: contraste de
  1,01 a 1,07. En la web vive dentro de tarjetas; en el teléfono va directo sobre el fondo. La app calcula uno que se
  nota en los dos sitios (`apps/mobile/src/vaho/theme/fills.ts`, con prueba para los diez temas).
- **Texto de estado ilegible.** El verde, el naranja y el rojo de `Text` usaban el color de relleno. Ahora usan el de texto.
- **La vista «Móvil» enseñaba la web** en las piezas que la app no tiene. Ahora enseña la que la reemplaza o dice por qué
  no va, y una prueba falla si vuelve a pasar (`src/docs/mobile/webInMobile.test.tsx`).

**Dónde se lee en la doc.** Este archivo es el registro de la revisión; los patrones viven en la doc:

- Qué pieza reemplaza a cada una y por qué: la vista «Móvil» de su ficha.
- Rellenos suaves y texto de estado: Color › En móvil.
- Marcar varias, poner una cantidad, elegir de una lista, fecha y hora, código: Formularios › En móvil.
- El rótulo corto del periodo: la nota «El periodo» y la ficha de `period-navigator`.
- Medidas y acomodo de cada pieza: «Diferencias con la web» en su ficha.

**Sin probar en un teléfono:** los selectores del sistema (fecha, color, menú, alerta), la vibración, el teclado, el
lector de pantalla y que el código del SMS se rellene solo. La letra al 130 % se simuló en el navegador.

## ui

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `accordion` | Se usa igual. Se toca la cabecera entera (48) y no compite con otro gesto | Nada | — | no hacía falta |
| `activity-dropdown` | La reemplaza otra. Se despliega en su sitio: un panel flotante taparía la pantalla. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `alert` | Se usa igual. No se toca | El título rojo, naranja y verde ya pasaba; solo se revisó | — | no hacía falta |
| `alert-dialog` | Se transforma (la pinta el sistema) | Nada | — | no hacía falta |
| `avatar` | Se usa igual. No se toca | Las iniciales no se veían: el círculo era del color del fondo | Relleno visible en los diez temas, claro y oscuro (`theme/fills.ts`) | hecho |
| `badge` | Se usa igual. No se toca | La etiqueta secundaria no se veía sobre el fondo; un ejemplo cortaba «Hoy, 10:30 · Co…» y los filtros salían corridos | Relleno visible; ejemplos corregidos | hecho |
| `barberlytics-logo` | Se usa igual. No se toca | Nada | — | no hacía falta |
| `border-beam` | Se transforma | Nada | — | no hacía falta |
| `button` | Se usa igual. Un botón es un botón; cambian el alto (44) y el pulsado | El botón secundario parecía texto suelto y el pulsado de los demás no se notaba | Relleno visible. `sm` (36) y `xs` (28) completan 44 con la zona de toque | hecho |
| `button-group` | La reemplaza otra: `segmented-control`. Para elegir, un control segmentado a lo ancho. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `calendar` | La reemplaza otra. El mes lo dibuja el sistema dentro del campo de fecha. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `card` | Se usa igual. Solo se toca si abre algo; entonces, entera | El pulsado no se notaba | Relleno visible | hecho |
| `carousel` | Se transforma | El hueco de la foto no se veía mientras cargaba | Relleno visible | hecho |
| `checkbox` | Se transforma | Nada | — | no hacía falta |
| `collapsible` | Se usa igual. Igual que `accordion` | Nada | — | no hacía falta |
| `command` | La reemplaza otra: `global-search`. Se busca desde la lupa, que abre una pantalla entera. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `context-menu` | Se transforma (la pinta el sistema) | «Cancelar» no parecía un botón | Relleno visible | hecho |
| `dialog` | La reemplaza otra. Una ventana centrada queda lejos del pulgar: sube una hoja. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `dropdown-menu` | Se transforma (la pinta el sistema) | «Cancelar» no parecía un botón | Relleno visible | hecho |
| `fluid-highlight` | La reemplaza otra: `list-item`. No hay cursor que seguir: el teléfono resalta la fila que se pulsa. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `hover-card` | La reemplaza otra: `detail-drawer`. Toca y el detalle sube en una hoja. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `input` | Se usa igual. Cambia por dentro: teclado propio de cada dato y «Siguiente» | El campo bloqueado se confundía con el fondo | Relleno visible; el ojo y la equis completan 44 con la zona de toque | hecho |
| `input-group` | La reemplaza otra. El campo ya trae sitio para el icono, el prefijo y el botón. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `kbd` | La reemplaza otra: `button`. Sin teclado no hay atajo: la acción es un botón a la vista. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `label` | Se usa igual. Tocarla enfoca su campo | Nada | — | no hacía falta |
| `magic-card` | La reemplaza otra: `card`. La tarjeta responde al pulsarla, sin barrido de luz. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `moving-border-beam` | Se transforma | Nada | — | no hacía falta |
| `pagination` | La reemplaza otra: `data-list-block`. La lista pide más al llegar al final. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `popover` | Se transforma | Nada | — | no hacía falta |
| `progress` | Se usa igual. No se toca | La pista no se veía: con 0 de 5 la barra desaparecía | Pista visible | hecho |
| `radio-group` | Se transforma | Nada | — | no hacía falta |
| `scroll-area` | No va | La vista «Móvil» enseñaba la web | Dice por qué: el desplazamiento es del sistema | hecho |
| `select` | Se transforma | En la web por debajo de 1024 px se abría junto al campo, con filas de 36 | Sube desde abajo, a lo ancho y con filas de 48 | hecho |
| `separator` | Se usa igual. No se toca | Nada | — | no hacía falta |
| `sheet` | La reemplaza otra. Siempre sale de abajo, donde está el pulgar. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `skeleton` | Se usa igual. No se toca | Un ejemplo cortaba «Por cob…» | Rótulo más corto | hecho |
| `slider` | La reemplaza otra: `number-field`. El dedo tapa el valor y no acierta el número: se sube, se baja o se escribe. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `switch` | Se transforma (la pinta el sistema) | Nada | — | no hacía falta |
| `table` | La reemplaza otra: `data-list-block`. La tabla se lee como lista: cada fila trae lo que importa. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `tabs` | Se transforma | La pista del control segmentado no se veía en oscuro | Pista visible | hecho |
| `textarea` | Se usa igual. Igual que `input`; crece con el texto | Lo mismo que `input` al bloquearse | Relleno visible | hecho |
| `thema-logo` | La reemplaza otra: `barberlytics-logo`. Es el isotipo antiguo: la app lleva el logo de Barberlytics. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `sonner` | La reemplaza otra. El aviso baja desde arriba, lejos del teclado y de las pestañas. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `toggle` | Se usa igual. Un icono que se prende; solo cambia el blanco | Compartía el ejemplo de los días cortados | Corregido con `toggle-group`; el botón de 36 completa 44 con la zona de toque | hecho |
| `toggle-group` | Se transforma | Se deslizaba de lado: a 320 escondía sábado y domingo | Varios: chips que pasan a otra línea. Los días: siete casillas de 44 de alto a partes iguales, en una fila | hecho |
| `tooltip` | La reemplaza otra: `field`. La ayuda va escrita debajo del campo: siempre a la vista. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |

## forms

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `color-picker` | Se transforma (la pinta el sistema) | Nada | — | no hacía falta |
| `condition-builder` | La reemplaza otra: `filter-panel`. Las condiciones se arman en la web; en el teléfono se filtra desde una hoja. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `field` | Se usa igual. No se toca: envuelve al campo | El error en rojo no llegaba a 4,5 de contraste | Corregido en `Text` | hecho |
| `filter-bar` | Se transforma | Las fichas de los ejemplos salían corridas 16. A 320, en las filas con insignia se corta «300 100 4000 · hace 1 día» | Fichas alineadas. La fila es de `list-item`, que lleva el chat de listas | pendiente (listas): la insignia ya baja y cabe; a 320 la demo aún corta «300 100 4000 · hace 1…» porque junta teléfono y última visita en una línea (`apps/mobile/src/demos/lists.tsx`, `DataListDemo`) |
| `filter-panel` | Se transforma | Igual que `filter-bar` | Igual que `filter-bar` | pendiente (listas): la insignia ya baja y cabe; a 320 la demo aún corta «300 100 4000 · hace 1…» porque junta teléfono y última visita en una línea (`apps/mobile/src/demos/lists.tsx`, `DataListDemo`) |
| `form-section` | Se transforma | Nada | — | no hacía falta |
| `input-otp` | Se usa igual. Un solo campo por dentro: el código del SMS entra de un toque | A 320 la primera casilla quedaba cortada | Las casillas se encogen de 44 a 38 y caben las seis | hecho |
| `multi-select` | Se transforma | Nada | — | no hacía falta |
| `number-field` | Se transforma | Nada | — | no hacía falta |
| `phone-input` | Se transforma | Nada | — | no hacía falta |
| `rating` | Se usa igual. Estrellas de 44 y se puede deslizar el dedo | Nada | — | no hacía falta |
| `searchable-select` | Se transforma | Nada | — | no hacía falta |
| `settings` | Se transforma | Nada | — | no hacía falta |
| `single-select` | Se transforma | Nada | — | no hacía falta |

## selection

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `card-selection` | Se usa igual. La tarjeta entera es el blanco; siempre en una columna | Nada | — | no hacía falta |
| `checkbox-card-group` | Se usa igual. La tarjeta entera es el blanco; siempre en una columna | Nada | — | no hacía falta |
| `inline-list` | Se transforma | Lo mismo que `panel-field` | Corregido con ella | hecho |
| `option-tile` | Se usa igual. La fila entera es el blanco | Nada | — | no hacía falta |
| `panel-field` | Se transforma | «Carlos P…» se cortaba al lado de «Ver historial» | El valor pasa a dos líneas | hecho |
| `radio-card-group` | Se usa igual. La tarjeta entera es el blanco; siempre en una columna | Nada | — | no hacía falta |
| `segmented-control` | Se transforma (la pinta el sistema) | Con cifras cortaba «Activ…»; con cuatro opciones y letra grande, «30 dí…». En oscuro el elegido quedaba hundido | Cada segmento toma lo que pide su texto; en oscuro el elegido es más claro que la pista | hecho |
| `selectable-card` | La reemplaza otra. Es la misma tarjeta que se elige, con la fila entera como blanco. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `selectable-row` | Se usa igual. La fila entera es el blanco | El relleno iba escrito con número | `px-card`, el mismo de las listas | hecho |
| `select-mark` | Se usa igual. No se toca: marca la fila | Nada | — | no hacía falta |
| `template-tile` | Se usa igual. En una lista larga usa la forma de fila | En dos columnas, nombres y descripciones cortados | Textos cortos en los ejemplos: el nombre de una plantilla cabe en dos líneas | hecho |

## date

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `date-filter-bar` | La reemplaza otra. Las fechas y sus atajos van en una sola hoja. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `date-picker` | Se transforma (la pinta el sistema) | Nada | — | no hacía falta |
| `date-range-picker` | Se transforma | Nada | — | no hacía falta |
| `dual-date-range-picker` | La reemplaza otra: `date-range-picker`. Un campo a lo ancho que abre las dos fechas en una hoja. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `event-calendar` | La reemplaza otra: `resource-day-grid`. Un mes con citas no se lee en un teléfono: se ve el día. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `month-picker` | La reemplaza otra: `period-navigator`. Se pasa de un mes a otro con las flechas: una rejilla de doce meses no hace falta. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `period-navigator` | Se transforma | Con «Hoy» al lado, el rótulo pasaba a dos líneas | «Mié 18 nov», «16 a 22 de nov», «Noviembre»; el lector sigue diciendo la fecha entera | hecho |
| `period-selector` | La reemplaza otra. Los periodos son atajos dentro de la hoja de fechas. | Las secciones sin escena enseñaban la web | Enseña viva la que la reemplaza | hecho |
| `period-stepper` | Se transforma | Nada | — | no hacía falta |
| `quarter-selector` | La reemplaza otra: `segmented-control`. El trimestre es una opción más del control de periodos. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `range-slider` | La reemplaza otra: `segmented-control`. Dos manijas juntas no se aciertan con el pulgar: se elige un tramo ya hecho. | La vista «Móvil» enseñaba la web | Enseña viva la que la reemplaza | hecho |
| `time-picker` | Se transforma | Nada | — | no hacía falta |
| `date-utils` | Se usa igual. No se toca | Nada | — | no hacía falta |

## typography

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `heading` | Se usa igual. No se toca | Nada | — | no hacía falta |
| `text` | Se usa igual. No se toca | Verde, naranja y rojo no se leían sobre el fondo (contraste de 2,45 a 3,98) | Usan su tono de texto: todos pasan de 4,5 | hecho |

## icons

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `glass-icon` | Se usa igual. No se toca | Nada | — | no hacía falta |
| `thema-icon` | Se usa igual. No se toca | Nada | — | no hacía falta |
