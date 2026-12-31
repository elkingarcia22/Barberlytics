# Auditoría · Pantallas de clientes

Clientes, Fidelización y Métricas en la web por debajo de 1024 px, recorridas a 375 y 320 px con dueño y con barbero, y sus
pantallas en la app. La lista se cerró antes de cambiar nada. El alto es el de la pantalla entera a 375 px, antes.

A qué se viene con el teléfono en la mano, y por eso qué va primero:

- **Clientes y Seguimiento**: a encontrar a alguien o a ver a quién llamar. Primero la lista.
- **Ficha**: a saber qué hacer con quien está en la silla. Primero lo que sigue y lo que hay que tener en cuenta.
- **Métricas y tableros**: a ver cómo va, en un minuto. Primero la cifra; el detalle, por partes.
- **Campañas**: a ver si la última funcionó o a sacar otra. Primero la lista y el botón de crear.

Ninguna pantalla se sale por los lados, ni a 320.

## Web · Métricas

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Negocio (5199) | Ver cómo va el mes | Descripción, resumen de la semana, pestañas y cuatro filas de controles: 580 px antes de la primera cifra. Luego, diez pantallas seguidas | Sin descripción. Periodo y «Filtros» en una fila; día, semana, sucursal y barbero en la hoja. Primero las cuatro cifras, luego el resumen de la semana y el tablero por partes: Ventas, Citas, Catálogo y Dinero. Mide 1737 | hecho |
| Clientes (2219), Barberos (2766), Marketing (2765) | Ver la cifra de ese tema | El resumen de la semana se repetía en todas; los mismos cuatro controles | Los mismos filtros en una hoja; el resumen de la semana ya no se repite. Miden 1709, 2257 y 2255 | hecho |
| Agente IA (3172) | Leer lo que encontró | El resumen de la semana delante | Empieza por lo que encontró | hecho |
| Barbero: Negocio (4292), Clientes (1811), Barberos (1098) | Ver lo mío | Descripción y tres filas de controles | Igual que el dueño, con lo suyo. Miden 1996, 1709 y 996 | hecho |

## Web · Clientes

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Lista (2010) | Encontrar a alguien | Tres cifras apiladas antes de la lista; solo el nombre se podía tocar, y mide 20 px | Las cifras van en una línea que abre su hoja; la fila entera abre el vistazo | hecho |
| Seguimiento › Resultados y Por hacer (2564) | Ver a quién llamar | Descripción, avisos y tres cifras antes de la lista; el cambio entre Resultados y Por hacer escondido en «Filtros» | Resultados y Por hacer a la vista, con su cifra; cifras en una línea; fila entera. El dueño sigue abriendo en Resultados: lo decidió el usuario el 1 dic | hecho |
| Seguimiento con barbero | Ver los míos | Tres renglones de aviso de solo lectura antes de la lista | El aviso baja al final | hecho |
| Por barbero (1803) | Comparar al equipo | Cifras primero y una tabla cortada por la derecha | Primero lo urgente, luego las cifras en una línea y una fila por barbero que abre su cartera | hecho |
| Métricas › Clientela (4289), Hoy (2219), Nuevos (1666), Camino (1274) | Ver una sola respuesta | Pestañas, fichas de sección y tres o cuatro selectores apilados | La vista se elige en un selector, junto a «Filtros». Una línea dice sucursal, periodo y corte. Clientela va por partes. Miden 1326, 1935, 1426 y 1034 | hecho |
| Métricas › Nuevos: tendencia | Ver si mejora mes a mes | La leyenda, en dos líneas, pisaba los meses | El eje le deja sitio y los meses van cortos | hecho |
| Métricas › Nuevos: tabla de cohortes | Ver si vuelven los que llegaron cada mes | Cinco columnas: había que deslizar de lado para llegar a «Siguen viniendo» | El mes va encima de sus cuatro porcentajes, que ocupan todo el ancho, miden 44 px y abren a esas personas. Se compara hacia abajo. Sin «Personalizar» ni pantalla completa: ya no queda nada fuera | hecho |
| Métricas › Seguimiento (1926) | Ver si llamar sirve | Cuatro selectores apilados | El mismo selector y los cuatro filtros en la hoja | hecho |
| Mi cartera, con barbero (1966) | Ver mi clientela | Cuatro cifras apiladas y una descripción de tres renglones | Las cuatro cifras son filas que abren a esas personas; sin descripción | hecho |

## Web · Ficha del cliente

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Resumen (3469) | Qué hago con esta persona | «Para atenderlo» muy abajo; el botón de agendar cortado por los dos lados | Primero lo que sigue, luego «Para atenderlo» y después su ritmo; el botón dice «Agendar a esta hora» | hecho |
| Métricas (5969) | Ver su ritmo y su gasto | Una tarjeta con tres selectores antes de la primera cifra; ocho cifras en columna | «Filtros» en una fila y el detalle por partes; un enlace a «Su ritmo» abre esa parte. Mide 3176. Las ocho cifras de a dos las lleva `movil-datos` | hecho |
| Visitas (1216) | Encontrar una cita | Buscador, fecha y «Filtros» apilados | Buscador y «Filtros» en una fila; la fecha entra en la hoja | hecho |
| Perfil (2710) | Leer y corregir un dato | Direcciones cortadas junto a su acción | Se queda igual | hecho (24 dic): `PanelField` baja de línea si no se abre |
| Cortes (771) y Fidelidad (1855) | Leer la fórmula, ver su plan | Renglones de la fórmula cortados; la pestaña elegida queda fuera de la vista | Se queda igual | hecho (24 dic): la fila enseña servicio y fecha, y la fórmula entera se lee al abrirla; la pestaña elegida queda a la vista |

## Web · Fidelización y campañas

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Satisfacción (1940) | Ver quién quedó molesto | Descripción cortada; solo se tocaba el nombre | Sin descripción; fila entera y texto corto | hecho |
| Momentos (2492) | Ver a quién escribir | Lo mismo que Seguimiento | Lo mismo que Seguimiento | hecho |
| Métricas (7962) | Ver si volvieron | Cuatro selectores en una tarjeta y dieciséis pantallas seguidas | Un botón «Filtros»; las cifras y un tema a la vez: Opiniones, Volvieron, Campañas. Mide 4008 | hecho |
| Campañas (1046) | Sacar una campaña | Sin botón redondo: crear no estaba a la vista. Cifras antes de la lista | Botón redondo «Nueva campaña»; cifras en una línea; fila entera. Mide 787 | hecho |
| Página de una campaña (3350) | Ver si funcionó | Sin «Atrás»: no había cómo volver | «Atrás» en la cabecera y las dos pestañas dentro de la página | hecho |

## Web · Ventanas

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Filtros de la lista, de Seguimiento y de las métricas | Acotar lo que veo | En las métricas no había hoja | Una sola hoja, que los quita todos a la vez | hecho |
| Por atender | Ver qué urge | Se abre en la misma pantalla y baja la lista | Un tema abre una pantalla con sus casos y «Volver»; la lista no se mueve (lo hizo `movil-hojas`) | hecho |
| Vistazo, caso, personas de una cifra, cartera de un barbero, satisfacción, visita, fórmula, solicitudes de datos | Mirar a alguien | Se miran, pero eran hojas altas | Una pantalla con «Volver»; lo de dentro (una cita, una lista) vuelve un paso | hecho |
| El mensaje de una regla | Ver y ajustar el texto | Una hoja baja encima de otra | Una pantalla con «Volver» a las reglas | hecho |
| Crear y editar cliente, nota, actitud, invitado, fórmula, Nueva campaña, Condiciones, Importar, Reglas, Configurar | Llenar algo | Hoja con ✕: se podía perder lo escrito | Hoja completa con «Cancelar» y un botón abajo. Si hay algo escrito, pregunta antes de cerrar | hecho |
| WhatsApp a uno o a varios, etiquetas y anotar una solicitud | Una o dos preguntas | Cerrar perdía el texto | Hoja al alto de lo que tiene, con «Cancelar»; con texto propio, pregunta antes de cerrar | hecho |
| Borrar datos, bloquear y borrar cliente | Confirmar | Nada | Se queda en un aviso centrado: interrumpe a propósito | no hacía falta |
| Configurar fidelización (320) | Elegir cuándo sale la encuesta | Las opciones de tres o más se cortaban y había que deslizarlas | En el teléfono son un selector | hecho |
| Revisar los mensajes | Leerlos antes de enviarlos | El botón de IA aplastaba el texto a una palabra por línea | El botón va en su propia línea | hecho |
| Anotar respuesta (320) | Decir qué contestó | Las opciones se salían por la derecha | Caben en la hoja | hecho |
| Satisfacción de un cliente (320) | Ver cómo califica | La tendencia tapaba la nota | La nota baja a su propia línea si no cabe | hecho |
| Visita (320) | Ver esa cita | La fecha larga empujaba el cajón de lado | Fecha corta: «dom, 29 de nov, 9:00 a. m.» | hecho |
| Detalle de una gráfica (métricas, fidelización, campaña, ficha) | Ver qué hay detrás | Ya abre una hoja y no otra pantalla. En una campaña, «Ver detalle» estrecha el texto | | hecho (24 dic): la cabecera de `ChartCard` baja las acciones de línea |

## App

Revisada en el código; no se abrió en un teléfono ni en el simulador.

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Clientes (`(tabs)/clientes`) y sus filtros (`filtros`) | Encontrar a alguien | Nada: buscador, lista, hoja de filtros y un botón redondo | | no hacía falta |
| Mi cartera (`(tabs)/cartera`) | Ver mi clientela | Es la misma lista con otro título: no trae sus cifras ni su ciclo | | pendiente: la función no existe en la app |
| Cliente (`cliente`) | Qué hago con esta persona | Nada en lo que tiene. No trae métricas, visitas filtradas ni fidelidad | | no hacía falta |
| Métricas, Fidelización, Seguimiento, Por barbero y Campañas | Ver cómo va, a quién llamar | No existen en la app | | hecho (24 dic): en la app desde «Más», salvo «Por barbero», que son los barberos de Métricas |

## Lo que queda para las piezas generales

- `ModuleShell` quita «Atrás» cuando la pantalla tiene dos o más pestañas. Una ficha con pestañas se queda sin salida:
  en la campaña se resolvió poniendo las pestañas dentro.
- El botón «⋮» de las filas mide 28 px. **Hecho** (Hojas): se toca en 44.
- La hoja del menú «⋯» de la ficha repite «Acciones»: una vez como título y otra encima del primer grupo. **Hecho**: sale una sola vez.
- `SettingsSwitch` deja el interruptor debajo de su texto en el teléfono; en una fila se lee mejor a la derecha. **Hecho**: va a la derecha, con prueba.
- Al cancelar WhatsApp o Etiquetar en la lista se pierden los clientes marcados, también en computador. **Hecho** en el cierre: solo se sueltan cuando algo se hizo.
- Métricas › Barberos: la tabla «Detalle por barbero» se desliza de lado; repite lo que ya dicen las barras de arriba.
  **Hecho** en el cierre: son filas. La ocupación por hora tampoco se desliza ya, y las cifras van de dos en dos.
- La dona de «Cómo llegaron» (`CompositionDonut`) repetía colores y cortaba nombres. **Hecho** en el cierre: la leyenda va debajo y hay siete tonos.
- `MetricSummary` baja la cifra a 14 px por debajo de 360 px: «US$ 9.451» se partía en dos líneas.
- `DashboardSection` esconde su título dentro de `DashboardParts`: es el único cambio en una pieza que ya existía.

## Lo que no se comprobó

- La app en un teléfono o en el simulador: sus pantallas se revisaron leyendo el código.
- La letra del sistema al 130 %.
- El modo claro: seis pantallas y diez ventanas a 375 px. A 320 px, las pantallas del dueño y del barbero y catorce ventanas; las demás ventanas, solo en oscuro.

