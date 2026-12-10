# Seguimiento: un caso por cliente (2026-11-27)

Reemplaza la mecánica de §4.2 de `CLIENTES_REDISENO.md` («Hoy» + «Resultados» por tanda). Estado: **hecho el
2026-11-27** con las tres recomendaciones (ver «Cómo quedó» al final).

## El problema

- **Dos pantallas que no se hablan.** «Hoy» es una lista de personas y «Resultados» son tarjetas por tanda: lo que
  se hace en una no se ve en la otra.
- **La persona desaparece.** Al aprobar la tanda, el cliente sale de Hoy (pasa a «Dejados fuera: escrito hace
  poco») y nadie ve en qué quedó *esa* persona: si respondió, si reservó o si hay que llamarla.
- **Todo es por tanda.** Para escribirle a uno hay que «aprobar una tanda» de uno. La tanda es un concepto del
  sistema, no del dueño.
- **Hay cuatro sitios.** Llamadas pendientes, la cola, dejados fuera y resultados. Cada uno con su propia lógica.

## La idea

**Cada cliente que entra a seguimiento abre un caso, y el caso tiene un estado.** Las dos pestañas muestran a las
mismas personas en momentos distintos de su caso, y las acciones son las mismas para uno o para varios.

### Estados

| Estado | Pestaña | Cómo se entra | Cómo se sale |
| --- | --- | --- | --- |
| **Por contactar** | Por hacer | El motor ve que pasó su ventana sin cita | Se le escribe o se le llama → Esperando; se pausa; se descarta |
| **Pausado** | Por hacer (filtro) | Alguien lo pausa hasta una fecha | Llega la fecha → Por contactar |
| **Esperando** | Resultados | Salió el mensaje o se hizo la llamada | Reserva o viene → Volvió; pasan 14 días → No volvió |
| **Volvió** | Resultados | **Automático**: la agenda tiene una cita suya posterior al contacto, o vino | Cierra el caso (con lo que dejó) |
| **No volvió** | Resultados | **Automático**: pasaron 14 días sin cita | Cumplida la espera de las reglas, abre un caso nuevo (2.º intento o llamada) |
| **Apartado** | Resultados (solo dueño) | 1 de cada 5 al abrir el caso, para medir | Igual que Esperando, pero sin contacto |
| **Descartado** | Ninguna (ficha) | «No quiere», bloqueado o queja | A mano |

Dentro de **Esperando** se registra la **respuesta**: confirmó, quiere otra hora, no va, sin respuesta. «No va» cierra
el caso como No volvió sin esperar la ventana.

### Reglas que lo hacen robusto

1. **Un caso abierto por cliente.** Nunca dos a la vez; si ya hay uno, las acciones lo actualizan.
2. **Volvió y No volvió no se marcan a mano**: los pone la agenda y el reloj. Así la cifra no depende de que alguien se
   acuerde.
3. **Cada contacto queda en la línea de tiempo del caso** (quién, por qué canal, qué dijo, qué respondió).
4. **El apartado se decide al abrir el caso**, no al enviar. Así medir funciona igual si se escribe a uno o a
   cincuenta. El dueño puede «incluirlo de todos modos»: deja de contar para medir.
5. **Las acciones valen para uno y para varios**, con la misma barra: seleccionar 1 o N y elegir.

## Pantalla

`/clientes/seguimiento` con dos vistas de la misma tabla (`ThemaTabs` de vista, la de hoy):

- **Por hacer**: Por contactar (y Pausados en un chip). Chips por motivo, filtros y orden como ya están.
  Acciones (fila, selección o pantalla):
  - **Escribir** → drawer de revisión con el borrador de cada uno (es el de hoy, para 1 o N);
  - **Llamar** → registrar cómo fue;
  - **Agendar**;
  - **Pausar**;
  - **Descartar**.
  Desaparecen «Llamadas pendientes» (una llamada es una fila con canal «llamar») y «Dejados fuera» (se convierte en
  el chip Pausados y en el motivo dentro de la ficha).
- **Resultados**: todos los casos contactados o apartados del periodo, con su estado como badge. Encima, la franja de
  cifras:
  - contactados;
  - cuántos volvieron y su %;
  - los apartados que volvieron, para comparar;
  - lo que dejaron (solo dueño).

  Chips por estado (Esperando, Volvió, No volvió, Apartados) y filtro de fecha. Acciones: **Registrar respuesta**,
  **Agendar**, **Llamar**, **Volver a escribir**.
- **Drawer del caso** (clic en cualquier fila de las dos vistas): motivo, siguiente paso, la línea de tiempo del caso
  y las acciones del estado en que está. Sigue el lenguaje de `PanelCard`/`PanelField`.

## Roles

| | Dueño / admin | Recepción | Barbero |
| --- | --- | --- | --- |
| Escribir | Sí | No | No |
| Llamar, agendar, pausar, registrar respuesta | Sí | Sí | Solo los suyos |
| Resultados | Todo, con dinero | Todo, sin dinero | Solo los suyos, sin cifras |
| Apartados | Los ve | No | No |

## Decisiones (tomadas el 2026-11-27)

1. **Dos vistas**, con chips de estado en Resultados.
2. **El apartado al abrir el caso**, no al enviar.
3. **El barbero no escribe** por ahora; quedaría como regla en Configuración.

## Qué cambia en el código

- Mock (`src/mocks/customers/followUps.ts`): `cases` pasa de `{ status: "calling" }` a un caso con estado, respuesta,
  `heldOut` y fechas; `GET /follow-ups` devuelve los casos con su estado, y Volvió/No volvió se derivan al leer.
  `POST /follow-ups/contact` (1 o N), `PATCH /follow-ups/:clientId` (respuesta, pausa, descarte).
  `/follow-ups/results` deja de agrupar por tanda.
- Pantalla: `FollowUpsPage` con las dos vistas sobre `DataListBlock`; se retiran `FollowUpCalls`, `FollowUpLeftOut`
  y las tarjetas de `FollowUpResults`; drawer nuevo del caso.
- Contrato en `docs/API_CONTRACT.md` y las pruebas de `followUps.test.tsx` y `mocks/customers/followUps.test.ts`.

## Cómo quedó (2026-11-27)

- **Sin estado guardado para Volvió / No volvió**: `followUpCasesOf` (`src/features/customers/engine/followUpCases.ts`)
  agrupa los contactos de cada cliente en casos (ventana de 14 días desde el primero) y los cruza con la agenda. Lo
  único que se guarda es lo que alguien hizo: mensajes, llamadas, respuestas, pausas y descartes.
- **El apartado**: al pedir la cola (`openCases`), de cada cinco que entran por su ritmo, uno, contando y no por
  sorteo, en un orden que sale de un hash: así siempre hay con qué comparar y nadie se aparta dos veces en el mismo
  ciclo. Los de «falla seguido» y «cumpleaños» no se apartan (son operación, no promoción).
- **Por hacer**: la tabla de siempre (el motivo se filtra en su columna, como dejó `main` el mismo día) y un botón
  «Pausados». Escribir abre el panel de revisión con lo marcado; a los de llamada no se les escribe y se dice por qué.
- **Resultados**: cifras (contactados, volvieron, sin mensaje, lo que dejaron), chips por estado, fecha de contacto y
  tabla con contacto, respuesta, estado y lo que dejó. La barra anota la respuesta de uno o de varios.
- **Panel del caso** (`FollowUpCaseDrawer`, `?caso=<id>`): siguiente paso, motivo, responsable, cómo, la línea de
  tiempo y las acciones del punto en que está, con un solo botón principal y «Más acciones» en la cabecera.
- **No se hizo «Volver a escribir»** desde Resultados: quien no volvió regresa solo a «Por hacer» pasada la espera de
  las reglas (`againAt`), y desde ahí se le escribe.
- **Sin flujo de WhatsApp real**: las respuestas se anotan a mano. Cuando llegue el agente de WhatsApp, anotará él.

## El detalle del caso (2026-12-08)

«Ver detalle» abre un panel para ver y actuar sin salir de la tabla (`FollowUpCaseDrawer` + `FollowUpCaseSections`,
lógica en `followUpCaseModel.ts`):

- **Cómo va**: el estado, qué sigue y el camino Contactado → Respondió → Volvió del seguimiento en curso, con la
  ventana («Día 4 de 14»). En el celular los pasos van en vertical.
- **Qué hacer**: las acciones que tocan, cada una con su porqué; la primera es la recomendada y lleva el único botón
  principal. Si no contesta en 3 días se sugiere llamar; si quiere otra hora, agendar (con lo que dijo); si dijo que
  no va o lleva 3 seguimientos sin volver, descartar; en la cola, escribir con lo que le ha funcionado.
- **Lo que le funciona**: de sus seguimientos anteriores, no de la media. Con menos de 2 cerrados dice que aún no se
  puede saber; si no, qué forma (llamada, mensaje o lo que llevaba) lo hizo volver y cuántas veces.
- **Sus seguimientos**: cada vez que se le buscó, cómo, el estado y lo que dejó; al abrirlo, lo que se habló.

Los seguimientos vienen del servidor (`rounds` en `GET /customers-v2/:clientId/follow-up`).

## «Por hacer»: lo que pide a una persona (2026-12-09)

Con las reglas por motivo (qué se manda, cuándo, quién firma y si sale solo) y Resultados ya robustos, «Por hacer» dejó
de ser «todos los que pasaron su ventana» y pasó a ser **lo que no se hace solo**. Cada fila trae su tarea (`task`):

| Tarea | Quién entra | Quién la ve |
| --- | --- | --- |
| **Agendar** (`reschedule`) | Contestó que sí o que quiere otra hora y todavía no tiene cita. Se ve lo que dijo. | Todos |
| **Llamar: no contestó** (`callBack`) | Se le escribió por su ritmo hace 3 días o más (`CALL_BACK_AFTER_DAYS`) y no respondió. | Todos |
| **Llamar** (`call`) | Hay que llamarlo de entrada: sin permiso de promociones, sin hueco que ofrecerle, ya no contestó varios mensajes o falla seguido. | Todos |
| **Escribir** (`write`) | Su motivo no sale solo: el dueño aprueba el mensaje. | Dueño y administrador |

- **Los mensajes por aprobar no van fila por fila**: una franja (`AttentionStrip`) arriba dice cuántos hay, con «Revisar
  y enviar» (el panel de revisión de siempre) y «Ver uno a uno» (`?tarea=write`, que los pone en la tabla). Si todos los
  motivos salen solos, la franja no aparece.
- **La tabla, de lo más urgente a lo que espera**: agendar, volver a llamar, llamar. La columna «Qué hacer» reemplaza a
  «Cómo» y filtra por tarea; debajo de cada tarea va su porqué. «Anotar llamada» (uno o varios) usa el mismo modal que
  «Anotar respuesta».
- **Salir de «Por hacer» es automático**: anotar la llamada, una cita en la agenda o el envío del mensaje la sacan; quien
  solo espera respuesta está en Resultados. Lo decide `followUpTaskOf` (`engine/followUpCases.ts`), el mismo criterio
  que el «Qué hacer» del panel del caso; volver a llamar o agendar abren el panel en el punto del caso («Esperando»).
- **El número de la pestaña es de tareas**, no de gente fuera de su ventana, y solo cuenta los mensajes para quien escribe.
- **Dónde abre**: el dueño y el administrador, en Resultados (reunión del 2026-12-01); recepción y el barbero, en «Por
  hacer», que es su trabajo del día. `?vista=resultados` o `?vista=por-hacer` lo fijan.
- **Vacía** dice «Nada pendiente» y, si las reglas mandaron mensajes hoy, cuántos salieron solos.
- La demo trae seguimientos en curso (`demoOpenFollowUps` en el mock): unos sin contestar hace días y otros que piden
  otra hora, para que se vean las cuatro tareas.
