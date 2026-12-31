# Auditoría · Pantallas de operación

Caja y Transacciones, Servicios, Productos, Gastos, Nómina, Mi pago, Equipo y Configuración. En la web cuenta bajo 1024 px; desde ahí
hacia arriba solo cambia lo que se dice en «Notas». Se recorrió a 375 y 320 px con dueño, administración, recepción, barbero de comisión y
barbero de renta; las principales, también a 430 y en claro. A ninguna de esas medidas se sale nada de la pantalla.

Decisiones tomadas aquí, para no volver a discutirlas:

- **Una lista de acciones para los dos sitios.** `PageActions` pinta botones en escritorio; en el teléfono, la principal es el botón
  redondo y el resto va en el «⋯».
- **Primero lo que se viene a ver.** Un día y no una semana; cuánto te queda y no cuánto vendiste.
- **Una tabla ancha es una lista.** Quién, la cifra que importa a la derecha y el resto escrito debajo con su nombre.
- **Tocar la fila edita.** A la derecha queda solo lo que no se adivina, como borrar.
- **Más de cuatro opciones son un campo**, no una tira que esconde las últimas.
- **El pie de guardar no sale hasta que algo cambia**, y sus botones van a lo ancho.
- **La insignia de lo normal no se pinta**: «Cobrada», «Activo» o «Abierto» en cada fila no dicen nada.

## Web: caja, catálogo y dinero

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Transacciones | Ver qué falta por cobrar y cobrarlo | Tres filtros y tres botones a la vista antes de la primera cuenta | Filtros en «Filtros» con su cifra; Libro de pagos, Cierre de caja y Actualizar en el «⋯»; insignia solo si no está cobrada | hecho |
| Transacciones · cifras | Saber cómo va el día | Cuatro tarjetas altas, una por fila: las cuentas quedan abajo | Nada: es de `MetricRow`, la pieza general | hecho (24 dic): van de dos en dos |
| Cierre de caja | Contar el efectivo y cerrar | «Cerrar el día» quedaba al final de un conteo largo; al deslizar se perdía lo contado | Hoja completa, botón fijo abajo y pregunta antes de descartar; ya cerrada, se consulta | hecho |
| Libro de pagos | Buscar un movimiento | La insignia de cada tipo descuadraba los nombres | Pantalla con «Volver»; el tipo va escrito debajo | hecho |
| Cuenta | Ver qué se cobró | Se abría como hoja | Pantalla con «Volver» | hecho |
| Devolver | Devolver dinero con cuidado | Nada: hoja con cuánto, a dónde y por qué; el botón rojo pide el motivo | — | no hacía falta |
| Servicios · Catálogo | Encontrar un servicio y su precio | «Crear» y las secundarias apiladas bajo el título | Botón redondo y «⋯»; descripción corta | hecho |
| Servicios · Rentabilidad | Saber cuál deja más | Tabla de ocho columnas cortada | Lista con lo que deja por hora y la sugerencia escrita | hecho |
| Orden de servicios | Cambiar el orden | Sin «Atrás» y con «Guardar» siempre a la vista | «Atrás»; guardar solo si algo cambió | hecho |
| Ficha del servicio | Ver y cambiar un servicio | Acciones apiladas; pie de guardar pequeño | Botón redondo y «⋯»; pie a lo ancho | hecho |
| Crear y editar servicio | Llenarlo | Nada: una columna con el pie fijo | — | no hacía falta |
| Productos · Catálogo | Encontrar un producto | Lo mismo que Servicios | Lo mismo | hecho |
| Productos · Existencias | Saber qué falta | Acciones a la vista y filas cortadas | Lista con cuántos hay; tocar abre su historial como pantalla, con el mínimo arriba | hecho |
| Ficha del producto y su formulario | Ver, cambiar y crear | Acciones apiladas en la ficha | Botón redondo y «⋯» | hecho |
| Categorías y Recursos | Ordenarlos | Los nombres se cortaban | Lo corrigió `movil-hojas`; revisado aquí Recursos a 320 | hecho |
| Gastos | Anotar un gasto y ver el mes | Botones a la vista; insignia de tipo en cada fila | Botón redondo; insignia fuera en el teléfono | hecho |
| Gastos · Por pagar | Pagar lo que vence | Acciones apiladas | «⋯» y lista | hecho |
| Gastos · Proveedores | Encontrar a quién se le paga | Botón arriba | Botón redondo; el detalle todavía se corta en una línea | hecho |
| Registrar gasto | Llenarlo | Las dos tarjetas de tipo ocupan media pantalla | Nada: es de `CardSelection` | hecho (24 dic): `CardSelection` va en fila |
| Nómina | Aprobar y pagar | El aviso repartía texto y botón en una fila apretada; periodo y exportar a la vista | «Aprobar» a lo ancho y arriba; el resto en el «⋯» | hecho |
| Nómina · una persona | Entender lo que se le paga | Tabla de 803 px dentro de 330; «Faltante de caja» no se veía; Préstamos en una columna estrecha | Lista de lo que gana y de qué venta sale; el tipo de ajuste es un campo; «Nuevo préstamo» a lo ancho | hecho |
| Mi pago (comisión) | Saber cuánto llevo | Nada: su primera cifra ya era esa | — | no hacía falta |
| Mi negocio (renta) | Saber si debo o me deben | El neto era la cuarta tarjeta, tras el texto automático | El neto, primero; la explicación, después | hecho |
| Mi negocio · Estado de cuenta | Desde cuándo debo | Tabla de siete columnas cortada | Lista por ciclo con el acumulado a la derecha | hecho |
| Mi negocio · Mis clientes | Escribirles | El motivo se cortaba | Se lee entero | hecho |
| Mi negocio · Reputación | Pedir reseñas | El botón apretaba el texto | Botón a lo ancho, debajo | hecho |

## Web: equipo

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Equipo | Encontrar a alguien | Tocar a alguien no abría su ficha; descripción cortada; «Activa» en cada fila | Tocar abre la ficha; fila corta; insignia solo si no está activa | hecho |
| Equipo · Turnos por cubrir | Cubrir un turno | Tabla de seis columnas | Lista; tocar lleva a asignarlo | hecho |
| Horas de trabajo | Quién trabaja hoy y a qué horas | La rejilla de siete días se cortaba a la derecha | Un día a la vez: siete días arriba, quién trabaja y quién está libre debajo | hecho |
| Horarios | Darle un horario a alguien | Un botón por persona | Tocar la fila lo crea; botón redondo para varios | hecho |
| Festivos y cierres | Cerrar un día | Formulario siempre abierto en medio de la página | Botón redondo que abre una hoja | hecho |
| Fichajes | Quién llegó tarde | Tabla de seis columnas | Lista con horas, tardanzas y faltas | hecho |
| Editar turno, Nuevo horario, Agregar cierre, Cambiar un turno | Llenarlo | A 320 la hora se cortaba; al deslizar se perdía lo escrito | Hoja completa, «Cancelar» arriba, guardar fijo abajo y pregunta antes de descartar; las horas, una bajo otra en 320 | hecho |
| Ausencias | Aprobar o rechazar | El filtro se salía del margen; tres botones iguales por solicitud | Filtro a lo ancho; en lo pendiente, solo Aprobar y Rechazar | hecho |
| Ausencias · Turnos | Cambiar un turno | Formulario siempre abierto y botones pequeños | Hoja para el cambio; botones a lo ancho | hecho |
| Registrar ausencia | Llenarla | Nada | — | no hacía falta |
| Niveles | Ver qué pide cada nivel | Descripción cortada y fotos que quitaban espacio | Se lee entera; tocar abre sus reglas | hecho |
| Fila de turnos | Ordenar quién sigue | Título largo; la numeración crecía al volver a pintar | Título corto, numeración corregida, guardar solo si cambió | hecho |
| Orden de barberos | Cambiar el orden | Sin «Atrás» y descripción larga | «Atrás», línea corta, guardar solo si cambió | hecho |
| Ficha de la persona | Ver sus datos y cambiarlos | Tablas de permisos y de servicios cortadas; pie de guardar pequeño | Listas: qué puede hacer y qué precio propio tiene; pie a lo ancho | hecho |
| Ficha · pestañas | Cambiar de tema | La tira se desliza y esconde las últimas | Nada: es de `ThemaTabs` | hecho (24 dic): la tira se desvanece por donde sigue |
| Crear miembro | Darlo de alta | Tarjetas de rol muy altas | Nada: es de `CardSelection` | hecho (24 dic): `CardSelection` va en fila |
| Cargar miembros | Pegar la lista | Nada: es tarea de computadora, pero cabe | — | no hacía falta |
| Activar en la sucursal | Encender o apagar a alguien | El rol se repetía en cada fila y partía los nombres | El rol sale solo en el filtro | hecho |

## Web: configuración

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Índice | Encontrar un ajuste | Pistas cortadas | Se leen enteras | hecho |
| Pie de guardar (todas) | No perder el cambio | El botón se salía de su caja a 375 | Dos botones a lo ancho | hecho |
| Sucursales, Cierres, Impuestos, Pasarelas, Cupones, Dispositivos | Cambiar uno o sumar otro | Botón arriba, lápiz y papelera por fila; direcciones cortadas | Botón redondo; tocar edita; solo queda borrar, en rojo | hecho |
| Sus formularios | Llenarlos | En Impuestos, el nombre de la tasa no cabía a 320 | El nombre ocupa su línea | hecho |
| Recordatorios y avisos | Apagar un aviso | Cuatro públicos en una tira; interruptores fuera de su fila | Un campo para el público; interruptores bajo el aviso; encender o apagar todo, en el «⋯» | hecho |
| Permisos por rol | Ver qué puede un rol | Tabla cortada y cinco roles en una tira | Un campo para el rol y una lista de lo que puede | hecho |
| Propinas | Cambiar las opciones | Campos que no cabían | Reparten el ancho | hecho |
| Facturación | Descargar una factura | Tabla cortada | Lista | hecho |
| Mis preferencias | Elegir el formato de hora | Tira apretada | Un campo | hecho |
| Personalización | Cambiar el aspecto | Ofrecía dónde va la barra de acciones, que ahí no existe | Escondido bajo 1024 px | hecho |
| Reserva en línea | Cambiar cómo se reserva | A 320 una tira se desliza | Nada: es de `ThemaTabs` | hecho (24 dic): la tira se desvanece por donde sigue |
| Empresa, Negocio, Marketing, Nómina, Comisiones, Precios, Tarifa de tarjeta, Inicio de sesión, Eliminar cuenta | Cambiar un dato | Nada propio: campos en una columna | Reciben el pie de guardar nuevo | no hacía falta |
| Tarjeta de tratamiento de datos | Firmarlo o descargarlo | Botones pequeños | — | hecho (24 dic): los botones se tocan en 44 px |

## App

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Caja | Cuánto entró y qué falta | La tira de estados con margen a mano; la carga pintaba filas sin bloque | Token de margen; la carga usa el mismo bloque que la lista | hecho |
| Caja · cuenta, cierre, movimiento, vender | Cobrar y cuadrar | Nada | — | no hacía falta |
| Inicio | Cómo va el día y qué no espera | Nada: cobrado, por atender y lo que sigue | — | no hacía falta |
| Mi pago y Estado de cuenta | Cuánto llevo o cuánto debo | Nada: el saldo ya va primero | — | no hacía falta |
| Más | Abrir lo que no tiene pestaña | Nada | — | no hacía falta |

Lo que la app no tiene y se abre en la web: Servicios, Productos, Gastos, Nómina, Equipo y Configuración. No se construyó.

## Notas

- Ventanas abiertas una por una a 375 y 320 px después de traer `movil-hojas`: Caja (4), catálogo (5), gastos y proveedor, nómina (4), equipo (8),
  configuración (5), borrar la cuenta y personalización.
- «Algo no cuadra» (reclamar un pago) y las confirmaciones de borrar servicio, producto, gasto e impuesto, y de desactivar a una persona, abiertas a 375 y 320 px.
- **Hecho por `movil-hojas`** (`4feff704`): en el menú «⋮» de una fila, tocar una opción cancelaba: el área de «Cancelar» cubría la hoja (`compact-sheets.css`, `::after` sin `position: relative`).
- En claro a 375 px y en escritorio a 1440 px: siete ventanas abiertas; en escritorio siguen siendo cajón o ventana.
- En escritorio cambia una cosa: en Configuración › Permisos, quien solo puede mirar ya puede elegir el rol. Antes el bloqueo de los campos
  también apagaba las pestañas.
- La numeración de «Fila de turnos» fallaba también en escritorio.
- Los patrones están en la doc: «En móvil» de Botones, Formularios, Módulo, Filtrar y Tableros, y la ficha de `ModuleShell`.
