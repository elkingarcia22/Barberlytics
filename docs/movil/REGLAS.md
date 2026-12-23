# Vaho en móvil · reglas de experiencia

Decididas el 22 dic 2026 tras mirar 22 pantallas de la web y 12 de la app a 375 px. Valen para la app
(`apps/mobile`) y para la web por debajo de 1024 px. Si chocan con una ola o con una ficha de `piezas/`, mandan estas;
corrige la ficha en el mismo cambio.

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
- Vertical: 8 entre lo que va junto, 16 entre bloques, 32 entre secciones. El título de sección se alinea con el texto de la fila.
- Nada de caja dentro de caja: si el bloque ya tiene borde, lo de adentro no.
- El margen se pone una vez, en la pantalla. Una pieza no trae margen lateral propio.

## 3 · Cabecera

- **Como máximo:** «Atrás» si hay de dónde volver, el título entero y un botón «⋯». El título nunca se corta por culpa de los botones.
- En las pantallas de las pestañas, el avatar puede ir al lado del «⋯»: abre la cuenta, la sucursal, los avisos y los comentarios.
- **La acción principal no va arriba:** va en la barra de abajo (regla 4), donde llega el pulgar.
- **El «⋯» abre una hoja** con todo lo demás, en grupos: lo que cambia la vista, lo que se hace, los ajustes. Lo peligroso, al final.
- Debajo de la cabecera cabe **una** fila de control: la fecha, las pestañas o los filtros rápidos. Lo que pase de ahí va a la hoja «Ver».
- La descripción de la página no se enseña en móvil si solo repite el título. Nunca se corta con «…».

**De la web al teléfono**

| En la web | En el teléfono |
|---|---|
| Un botón principal y varios secundarios | Principal en la barra de abajo; el resto en «⋯» |
| Varios selectores de filtro | Un botón «Filtros» con su cifra; una hoja con todos |
| Selector de vista (día, semana, mes) | Grupo «Ver» de la hoja |
| Buscador fijo | Lupa, o campo que aparece al bajar la lista |
| Selector de personas o recursos | Tira deslizable, o una línea «Todo el equipo ⌄» que abre la hoja |
| Botón de menú lateral | No va: ya está la pestaña «Más» |

**Ejemplo, la agenda.** La web tiene 28 controles arriba. En el teléfono: «Hoy, 22 dic ⌄», el «⋯» y la tira de barberos.
Vista, filtros, ausencias, búsqueda, bloquear un rato y ajustes van en la hoja. Se cambia de día deslizando.

## 4 · Clipper y la barra de abajo

**Clipper vive en una barra justo encima de las pestañas, la misma en todas las pantallas.** A la izquierda, una pastilla con
el orbe y «Pregunta a Clipper»; a la derecha, un botón redondo con la acción principal de la pantalla.

- Por qué no en la cabecera: compite con el título y el pulgar no llega. Por qué no una pestaña: el dueño ya tiene cinco.
  Por qué no un flotante propio: chocaría con el de crear y taparía filas.
- Al bajar por la pantalla, la pastilla se encoge al orbe; al subir, vuelve.
- La pastilla cuenta lo que pasa: «Clipper está pensando», «Tienes una respuesta». Sugiere según la pantalla, sin moverse sola.
- Tocarla abre el chat con el contexto de la pantalla. Mantenerla pulsada abre la voz.
- Sin acción principal, la pastilla ocupa todo el ancho. Con varias, el botón es la de crear y las demás van al «⋯».
- Desaparece con el teclado, dentro de una hoja y al seleccionar filas: ahí manda la barra de selección.
- El contenido deja abajo el alto de la barra: la última fila siempre se puede leer.
- Es la única pieza flotante. Reemplaza al botón flotante de Android y al botón de Clipper de las páginas.
- En iOS 26 se intenta con el accesorio de las pestañas del sistema (`NativeTabs.BottomAccessory`); en lo demás la dibuja Vaho.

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
- Todo se cierra deslizando, menos con cambios sin guardar: ahí pregunta.

## 6 · Se da por bueno cuando

1. A 320, 375 y 430 px nada se sale, se corta ni se tapa; con la letra al 130 % tampoco.
2. Antes del contenido hay como máximo cinco cosas que se tocan (sin contar los chips de una tira).
3. Solo hay un botón principal a la vista.
4. Todo lo que se toca mide 44 y nada importante depende de un gesto escondido.
5. Se vio en claro y en oscuro.
