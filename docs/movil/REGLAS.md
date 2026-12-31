# Vaho en móvil · reglas de experiencia

Decididas el 22 dic 2026 tras mirar 22 pantallas de la web y 12 de la app a 375 px. Valen para la app
(`apps/mobile`) y para la web por debajo de 1024 px. Si chocan con una ola o con una ficha de `piezas/`, mandan estas;
corrige la ficha en el mismo cambio.

**Se leen en la doc de Vaho:** Patrones › «De la web al teléfono» (`#/guides/movil`, datos en
`src/docs/pages/guides/movil/movilData.ts`). Una regla que cambia se cambia allí y aquí, en el mismo commit; un patrón de una
pieza va además en su ficha. Lo que solo está en `docs/` no está documentado.

**La idea:** el teléfono no es la web más angosta. Una pantalla responde a una pregunta y ofrece una acción. Lo demás
está a un toque, en una hoja.

## 1 · ¿Esta pieza tiene sentido en un teléfono?

Cada pieza cae en una de cuatro, y su ficha lo dice:

| Respuesta | Qué se hace | Ejemplo |
|---|---|---|
| Se usa igual | Misma forma, medidas de dedo (44 iOS, 48 Android) | Insignia, avatar |
| Se transforma | Otra forma para el mismo trabajo | Select → hoja de selección |
| La reemplaza otra | No existe en móvil; la vista «Móvil» enseña viva la que la reemplaza | Paginador → lista que carga al bajar |
| No va | No existe y nada la reemplaza; se dice por qué | Asa para redimensionar |

- «Se usa igual» hay que justificarlo. Si la web y la app se ven iguales y la pieza se toca, desconfía.
- La vista «Móvil» de una ficha **nunca** enseña la pieza web cuando en la app no existe.
- No van en móvil: paginador, tabla de columnas, migas, menú lateral, globo al pasar el puntero, menú anclado de más de
  siete opciones, ventana centrada con formulario, dos paneles lado a lado.

## 2 · Espaciado

- **Un solo margen lateral: 16.** Título, texto, tarjetas, campos y listas empiezan en la misma línea. Ni 8, ni 24.
- **Registros, en tarjetas** (29 dic 2026): lo que se abre —clientes, cuentas, citas, campañas, personas— lleva una tarjeta por
  registro, con radio `2xl`, borde y 10 de separación. Arriba, quién es y su detalle; la cifra a la derecha; al pie, el estado y un
  dato corto. Sin estado, la tarjeta queda en dos líneas. La ponen `DataList` y `ListSection records`; en la web, `DataListBlock` y
  `ListItemGroup records`.
- **Opciones, en un bloque:** menús, ajustes, selectores y resultados de búsqueda siguen juntos, con borde y una línea entre filas.
- **A sangre solo va** lo que se desliza de lado (chips, días, carrusel), que empieza en 16 y sale por el borde; la rejilla
  de la agenda; y las fotos de portada.
- Dentro de la fila: 16 a cada lado y 12 entre partes. La línea empieza donde empieza el texto.
- En una fila el nombre ocupa hasta dos líneas, la insignia baja y solo se corta el detalle.
- Un rótulo se acorta si no cabe; el lector de pantalla lo dice entero.
- Vertical: 8 entre lo que va junto, 16 entre bloques, 20 entre secciones. Las cifras de un módulo que ya están en Métricas no salen en su lista (29 dic 2026). El título de sección se alinea con el texto de la fila.
- Nada de caja dentro de caja: si el bloque ya tiene borde, lo de adentro no.
- El margen se pone una vez, en la pantalla. Una pieza no trae margen lateral propio.

## 3 · Cabecera

- **Como máximo:** «Atrás» si hay de dónde volver y el título entero. Sin acciones a su lado: van dentro de la pantalla (regla 4). El título nunca se corta.
- En la primera pantalla de cada pestaña van además, siempre en este orden, **la lupa**, que busca en toda la app, **la campana**, que abre los
  avisos y lleva un punto si hay algo sin leer, y **el avatar**. Sin avatar en «Más», que ya empieza por la cuenta.
- **Lo demás de la cabecera ancha va en el menú**, en este orden: ayuda, centro de procesos, comentarios (en la web, con fichar) y,
  al final, «Enviar comentarios». Web: `ShellMenuRows`; app: `MoreScreen`.
- **El avatar va con la sucursal y el rol activos al lado**, en un solo chip, como en el escritorio: deciden lo que se ve. Al tocarlo se
  abre la cuenta, donde se cambian: la sucursal y el rol van en filas separadas, cada una con su lista. Si falta ancho se estrecha el chip antes que el título. Web: `AccountSheet`; app: `AccountButton`.
- Debajo de la cabecera cabe **una** fila de control (la fecha, las pestañas o los filtros rápidos) y **una** de acciones.
- La descripción de la página no se enseña en móvil si solo repite el título. Nunca se corta con «…».

**De la web al teléfono**

| En la web | En el teléfono |
|---|---|
| Un botón principal y varios secundarios | Una fila de iconos a la derecha: la principal al final y el resto en «⋮» |
| Varios selectores de filtro | Un icono de filtros en la fila de acciones; una hoja con todos |
| Selector de vista (día, lista del día, semana, mes) | Al comienzo de «Ajustes de la vista» |
| Buscador fijo | Un icono en la fila de acciones que abre el campo debajo |
| Selector de personas o recursos | Tira deslizable, o una línea «Todo el equipo ⌄» que abre la hoja |
| Botón de menú lateral | No va: ya está la pestaña «Más» |

**Ejemplo, la agenda.** La web tiene 28 controles arriba. En el teléfono: «Hoy, 22 dic ⌄» con tres botones a su lado y la tira de barberos.
Son «Filtros», «Ajustes de la vista», que empieza por la vista (día, lista del día, semana o mes), y «Más acciones»: la búsqueda, ausencias y bloquear un rato.
«Hoy» no cabe en esa fila: en la web va delante de la tira; en la app, junto a lo cobrado. En un teléfono muy estrecho o con la letra grande, los botones bajan a otra línea.
Se cambia de día deslizando.

## 4 · Clipper y la acción principal

**Clipper vive en el menú de abajo, en la pestaña del centro**, con su orbe. Lo decidió el usuario el 22 dic 2026.
**Hoy solo se ve en las piezas de la doc**: su motor es de ejemplo, y en una sesión de verdad diría «Aplicado» sin cambiar
nada. Vuelve a su sitio cuando esté conectado (`apps/mobile/src/agent/clipperAccess.ts`).

- Por qué ahí: está siempre a la vista, el pulgar llega y no tapa contenido. En la cabecera compite con el título; un
  flotante chocaría con el de crear.
- Máximo cinco pestañas:

| Rol | Pestañas |
|---|---|
| Dueño y administración | Inicio · Agenda · **Clipper** · Clientes · Más |
| Recepción | Agenda · Clientes · **Clipper** · Caja · Más |
| Barbero | Agenda · Mi cartera · **Clipper** · Mi pago · Más |

- Al dueño, Caja le queda en «Más» y enlazada desde Inicio, que ya enseña lo cobrado hoy.
- La pestaña abre el chat sabiendo de qué pantalla vienes. Al volver sigues donde estabas.
- Un punto avisa de una respuesta sin leer.
- En ninguna otra parte hay botón de Clipper. Un aviso o una gráfica puede enlazar una pregunta concreta.

**Las acciones van en una fila, dentro de la pantalla**, igual en iOS, Android y web chica. Lo decidió el usuario el 30 dic 2026;
antes estaban en el «⋯» de la cabecera y en un botón redondo.

- En iconos, a la derecha, en la línea del título de la lista. De derecha a izquierda: **la principal**, la única con color; **«⋮»**, que abre una
  hoja con las demás; **los filtros**; y **buscar**.
- Buscar abre su campo debajo, con el teclado listo. El campo se queda mientras haya algo escrito; «Cancelar» lo vacía y lo guarda.
- Cada icono lleva su nombre para el lector de pantalla.
- La hoja va por grupos: lo que cambia la vista, lo que se hace, los ajustes. Lo peligroso, al final.
- Si aparte de la principal hay una sola acción, va directa.
- Va encima de la lista o debajo de las pestañas. En una ficha, antes de las pestañas.
- Al seleccionar filas manda la barra de selección, abajo.
- **La agenda es la excepción**: llena la pantalla y ya tiene sus botones junto a la fecha. Ahí la principal es un botón redondo abajo a la
  derecha (`roundPrimary`), que se esconde con el teclado y con una hoja, y la agenda le deja su alto.
- Web: `CompactActionsRow`; app: `ScreenActionsRow`.

## 5 · Hojas y ventanas

| Para | En el teléfono |
|---|---|
| Confirmar algo que no se deshace | Desde una pantalla, alerta con dos botones. Desde una hoja, la pregunta sale en su pie |
| Elegir una acción | Hoja de acciones |
| Elegir de una lista | Hasta siete, hoja corta; más, pantalla con buscador |
| Un dato rápido | Hoja al alto de su contenido |
| Un formulario | Hoja completa: «Cancelar» arriba, un botón abajo que sube con el teclado |
| Ver un detalle | Pantalla con «Atrás», no una hoja |

- **La dirección dice qué pasó** (30 dic 2026). Una tarea aparte (crear, cobrar, editar) **sube desde abajo** y se cierra hacia abajo. Seguir
  adentro (la ficha, una página de la hoja, su paso siguiente) **entra desde la derecha**, y «Atrás» la devuelve por donde vino. Cambiar de
  pestaña o de módulo no se desliza. En la app lo hace la pila del sistema; en la web, `compact-sheets.css`, `InnerPageMotion` y `RouteMotion`.
- **Descartar no abre otra ventana** (30 dic 2026). En la web la misma hoja pregunta en su pie y lo demás se atenúa (`ConfirmDialog` lo hace
  solo). En la app es la hoja de acciones del sistema, que es lo que pide Apple para esto. La alerta queda para lo que se confirma desde una pantalla.
- Un solo botón principal por hoja, en una línea. Si no cabe el texto, se acorta el texto.
- Nunca una hoja sobre otra: el segundo paso reemplaza al primero, con «Atrás». Solo la hoja de acciones sale encima:
  dura un toque.
- «Cancelar» va a la izquierda en la app y a la derecha en la web, donde la izquierda es de «Volver».
- Lo que se llena es una hoja; lo que se mira, una pantalla. Los avisos van en el cuerpo, no en el pie.
- En un formulario se ven todas las opciones (nada escondido en una tira) y nada se arrastra con precisión: − y +, o tramos.
- Todo se cierra deslizando, menos con cambios sin guardar: ahí pregunta.
- Cancelar no deshace lo que ya se había elegido: las filas marcadas siguen marcadas.
- «Atrás» sube un paso cada vez (del cobro a la cita, de la cita a la agenda) y no cierra nada mientras se guarda.
- El «atrás» del teléfono cierra la ventana de encima, una por vez, también en la web (`src/components/ui/back-button.tsx`). Nunca
  se logra metiendo entradas en el historial: chocan con el enrutador y con los cajones que viven en la dirección.

## 6 · Datos y gráficas

- **Lo que se abre lleva flecha.** Sin puntero no hay otra forma de saberlo. Sin flecha, solo se lee.
- **Un globo se abre con un toque.** Dentro de una fila que se toca manda la fila, y la explicación va en su detalle.
- **Si algo no cabe, cede el dibujo y no el nombre:** el nombre pasa encima de su barra.
- Un reparto de más de cuatro partes lleva la leyenda debajo, una por fila, y ningún color se repite.
- Una tabla pasa a filas: quién es, la cifra principal a la derecha y las demás debajo. Nada se desliza de lado.
- Con el dedo no salen atajos de teclado ni «arrastra»: «Toca para elegir».

## 7 · Se da por bueno cuando

1. A 320, 375 y 430 px nada se sale, se corta ni se tapa; con la letra al 130 % tampoco.
2. Antes del contenido hay como máximo cinco cosas que se tocan (sin contar los chips de una tira).
3. Solo hay un botón principal a la vista.
4. Todo lo que se toca mide 44 y nada importante depende de un gesto escondido.
5. Se vio en claro y en oscuro.

## 8 · Cómo se escribe una pieza

Lo mismo se llama igual en todas las piezas de `apps/mobile`.

- **Un valor avisa con `onValueChange`.** Lo que se enciende y se apaga (Checkbox, Switch), con `onCheckedChange`; `Toggle`,
  con `onPressedChange`.
- **Vacío es `null`** en lo que se elige (fecha, periodo, hora). `DatePicker` y `TimePicker` solo lo entregan con `clearable`,
  y el tipo lo dice. Un campo de texto vacío sigue siendo `""`.
- **El nombre para el lector es `aria-label`**, igual que en la web. `Button` de solo icono no compila sin él.
- **Tocar una parte de una gráfica es `onItemPress`**, sea fila, tramo o porción.
- **`readOnly` no es `disabled`:** el dato se ve entero y el lector dice «Solo lectura». Se pone en `Field` y el control lo
  hereda. El interruptor y la fecha son del sistema y no lo tienen: se bloquean, y la pista lo dice.
- **Toda gráfica trae sus estados** (`loading`, `error` con `onRetry`, vacío y `staleLabel`). La pantalla no los dibuja.
- **Para llevar el foco a un control no hace falta un `ref`:** va dentro de `Field`, que ya lleva al primer error.
