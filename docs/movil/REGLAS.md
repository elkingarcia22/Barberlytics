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
- **Una sola forma de lista:** bloque con margen de 16, radio `2xl`, borde y una línea entre filas. Vale igual para tres
  filas y para trescientas. Las filas no son tarjetas sueltas.
- **A sangre solo va** lo que se desliza de lado (chips, días, carrusel), que empieza en 16 y sale por el borde; la rejilla
  de la agenda; y las fotos de portada.
- Dentro de la fila: 16 a cada lado y 12 entre partes. La línea empieza donde empieza el texto.
- En una fila el nombre ocupa hasta dos líneas, la insignia baja y solo se corta el detalle.
- Un rótulo se acorta si no cabe; el lector de pantalla lo dice entero.
- Vertical: 8 entre lo que va junto, 16 entre bloques, 32 entre secciones. El título de sección se alinea con el texto de la fila.
- Nada de caja dentro de caja: si el bloque ya tiene borde, lo de adentro no.
- El margen se pone una vez, en la pantalla. Una pieza no trae margen lateral propio.

## 3 · Cabecera

- **Como máximo:** «Atrás» si hay de dónde volver, el título entero y un botón «⋯». El título nunca se corta por culpa de los botones.
- En las pantallas de las pestañas, el avatar puede ir al lado del «⋯»: abre la cuenta, la sucursal, los avisos y los comentarios.
- **La acción principal no va arriba:** es el botón redondo de abajo (regla 4), donde llega el pulgar.
- **El «⋯» abre una hoja** con todo lo demás, en grupos: lo que cambia la vista, lo que se hace, los ajustes. Lo peligroso, al final.
- Debajo de la cabecera cabe **una** fila de control: la fecha, las pestañas o los filtros rápidos. Lo que pase de ahí va a la hoja «Ver».
- La descripción de la página no se enseña en móvil si solo repite el título. Nunca se corta con «…».

**De la web al teléfono**

| En la web | En el teléfono |
|---|---|
| Un botón principal y varios secundarios | Principal en el botón redondo de abajo; el resto en «⋯» |
| Varios selectores de filtro | Un botón «Filtros» con su cifra; una hoja con todos |
| Selector de vista (día, lista del día, semana, mes) | Grupo «Ver» de la hoja |
| Buscador fijo | Lupa, o campo que aparece al bajar la lista |
| Selector de personas o recursos | Tira deslizable, o una línea «Todo el equipo ⌄» que abre la hoja |
| Botón de menú lateral | No va: ya está la pestaña «Más» |

**Ejemplo, la agenda.** La web tiene 28 controles arriba. En el teléfono: «Hoy, 22 dic ⌄», el «⋯» y la tira de barberos.
La vista (día, lista del día, semana o mes), filtros, ausencias, búsqueda, bloquear un rato y ajustes van en la hoja. Se cambia de día deslizando.

## 4 · Clipper y la acción principal

**Clipper vive en el menú de abajo, en la pestaña del centro**, con su orbe. Lo decidió el usuario el 22 dic 2026.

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

**La acción principal es un botón redondo abajo a la derecha**, igual en iOS, Android y web chica.

- Uno por pantalla y solo si hay acción principal. Nunca es un «⋮»: el resto va en el «⋯» de la cabecera.
- Se esconde con el teclado, dentro de una hoja y al seleccionar filas: ahí manda la barra de selección.
- El contenido deja abajo su alto: la última fila siempre se puede leer.

## 5 · Hojas y ventanas

| Para | En el teléfono |
|---|---|
| Confirmar algo que no se deshace | Alerta del sistema, dos botones |
| Elegir una acción | Hoja de acciones |
| Elegir de una lista | Hasta siete, hoja corta; más, pantalla con buscador |
| Un dato rápido | Hoja al alto de su contenido |
| Un formulario | Hoja completa: «Cancelar» arriba, un botón abajo que sube con el teclado |
| Ver un detalle | Pantalla con «Atrás», no una hoja |

- Un solo botón principal por hoja, en una línea. Si no cabe el texto, se acorta el texto.
- Nunca una hoja sobre otra: el segundo paso reemplaza al primero, con «Atrás». La hoja de acciones y la alerta sí salen encima:
  duran un toque.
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
