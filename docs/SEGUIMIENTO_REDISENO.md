# Seguimiento: un caso por cliente (propuesta, 2026-11-27)

Reemplaza la mecánica de §4.2 de `CLIENTES_REDISENO.md` («Hoy» + «Resultados» por tanda). Estado: **propuesta, sin
construir**.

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

## Decisiones abiertas

1. **Dos vistas o tres** (separar «En curso» de «Cerrados»). Recomendación: dos, con chips de estado en Resultados.
2. **El apartado al abrir el caso** en vez de al enviar. Recomendación: al abrir.
3. **Si el barbero puede escribir a los suyos.** Recomendación: no por ahora; regla en Configuración más adelante.

## Qué cambia en el código

- Mock (`src/mocks/customers/followUps.ts`): `cases` pasa de `{ status: "calling" }` a un caso con estado, respuesta,
  `heldOut` y fechas; `GET /follow-ups` devuelve los casos con su estado, y Volvió/No volvió se derivan al leer.
  `POST /follow-ups/contact` (1 o N), `PATCH /follow-ups/:clientId` (respuesta, pausa, descarte).
  `/follow-ups/results` deja de agrupar por tanda.
- Pantalla: `FollowUpsPage` con las dos vistas sobre `DataListBlock`; se retiran `FollowUpCalls`, `FollowUpLeftOut`
  y las tarjetas de `FollowUpResults`; drawer nuevo del caso.
- Contrato en `docs/API_CONTRACT.md` y las pruebas de `followUps.test.tsx` y `mocks/customers/followUps.test.ts`.
