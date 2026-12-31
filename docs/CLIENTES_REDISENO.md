# Clientes — rediseño del módulo

Propuesta del 2026-11-17 para rehacer el módulo de Clientes de arriba abajo. Sale de cruzar cuatro fuentes:

- **Lo que hay hoy en Thema**: `src/features/customers/`, `src/features/marketing/`, `src/mocks/customers/` y el
  informe `docs/investigacion-modulos/03-clientes.md` con su estado en `estado-por-modulo.md`.
- **La llamada con Gilbert del 2026-11-17**: cómo se reparte la clientela, «nuevo para el barbero», el ritmo y las fugas.
  El acuerdo fue rediseñar Clientes con su gestión en un submenú.
- **Los artefactos de Gilbert**: *Barberlytics Clients* (2026-10-27, el más reciente y el que coincide con la llamada),
  *Client Retention Engine*, *BarberOS Agent*, *Owner Goals*, *Doctrine v1*, *New Client Meta Ad* y *Strategy Report*.
- **Las decisiones ya tomadas en el repo**: la barra flotante concentra las acciones, nada de caja dentro de caja, y la
  operación va primero, con piezas del sistema.

Es una propuesta para revisar con Gilbert antes de construir. Las reglas que todavía se contradicen entre artefactos
están en §7 con una opción por defecto.

---

## 1. La idea en una frase

Hoy Clientes es un **directorio con avisos**. El rediseño lo vuelve **el sistema con el que la barbería sigue al 100 %
de su clientela**. Cada cliente lleva cuatro datos separados:

- en qué **etapa** está: cuántas visitas ha completado;
- de quién es la **relación**: de la barbería o de un barbero;
- cómo va contra **su propio ritmo**;
- qué **restricciones** tiene.

Con eso, el módulo responde cuatro preguntas, una por sección:

| Sección | La pregunta | Quién la usa | Cada cuánto |
|---|---|---|---|
| **Clientes** (la lista) | ¿Quién es y en qué está? | Todos (el barbero, solo los suyos) | A cada rato |
| **Seguimiento** | ¿A quién le escribo o llamo hoy, y funcionó? | Dueño, administrador, recepción; el barbero, lo suyo | Cada día o cada semana |
| **Retención** | ¿La barbería gotea? ¿A quién vuelven los clientes? | Dueño y administrador | Cada mes |
| **Campañas** | ¿Qué le mando a un grupo y qué dejó? | Dueño y administrador | Cuando hay campaña |

Además, la **ficha del cliente** (`/clientes/:id`) se ordena con los mismos cuatro datos.

### Por qué cuatro secciones y no una

- **Seguimiento es trabajo y la lista es consulta.** Juntarlos es lo que hoy deja el aviso «En riesgo: 12» en un
  diagnóstico sin salida. El artefacto pone la franja de hoy *como* cola de trabajo, y Gilbert la pidió como «una
  lista de los que hoy están afuera de su ventana».
- **Retención es lectura del dueño, con cohortes fijas.** Si comparte pantalla con la lista, sus cifras acaban
  recalculándose con los filtros, que es uno de los errores que señala el artefacto («Perdidos» daba «vuelve el 100 % de 3»).
- **Campañas ya existe** (`/clientes/campanas`) y es otra cosa: un mensaje a un grupo elegido a mano, frente al
  seguimiento uno a uno que sale del ritmo de cada cliente.

**Hecho en Clientes 2 (2026-11-18):** Lista, Seguimiento y Retención son **pestañas de página** de una sola pantalla
(`Customers2Header`, `ThemaTabs` `page`), cada una con su URL; el menú tiene una sola entrada. Antes de ese cambio:
en el menú, **Clientes pasa a ser un grupo** con sus cuatro hijos. `src/app/navigation.ts` ya admite `children`, así
que el menú no se alarga. Barbero y recepción solo ven los hijos que les tocan.

### Lo que sale del módulo

Gilbert y Elkin lo acordaron en la llamada:

- **El reparto de clientes sin cita** (walk-ins, sin preferencia) va en **Equipo**, que es manejo de barberos en el día
  a día. Ya existe `features/team/LineupPage.tsx`; le faltan los modos de la llamada (menos ocupado hoy, por turnos,
  «el que arma su clientela»), el tope por día, las habilidades y la pausa. Si el orden es una regla fija, va en
  Configuración.
- **La calibración del equipo** (In demand, Developing, Needs attention, la nota del barbero frente a la del dueño)
  va en **Equipo**, junto a los niveles (`LevelsPage`).
- **Las reglas del seguimiento** van en **Configuración › Clientes y seguimiento**, con un enlace desde Seguimiento.

---

## 2. Lo que tenemos y lo que hace con ello el rediseño

| Pieza de hoy | Dónde vive | Qué pasa con ella |
|---|---|---|
| 8 segmentos en una sola columna (nuevo, retenido, frecuente, VIP, en riesgo, perdido, recuperado, bloqueado) | `types.ts` (`customerSegmentSchema`) | **Se reemplaza** por etapa, relación, condición y restricciones. Mezclaba cuatro datos: un VIP que va tarde perdía el VIP |
| Segmentos repartidos con un hash en la demo | `lifecycleOf` en `mocks/customers/seed.ts` | **Se borra.** El estado se calcula de las visitas completadas de la agenda |
| Historial sintético de la ficha, aparte de la agenda | `historyOf` en `mocks/customers/seed.ts` | **Se unifica**: una sola fuente de visitas, la agenda. Hoy las visitas, el valor y la última visita de la ficha salen de este historial inventado y no de la agenda; `isOwnClient` ya tuvo que juntar las dos fuentes para que «sus clientes» coincidiera |
| Pulso (% que vuelve, valor de vida, % a la deriva) | `customerPulse` en `customersHome.tsx` | **Cambia**: tres cifras de toda la tienda que nunca filtran. La segunda visita se mide sobre una cohorte madura de 90 días |
| Avisos: en riesgo, le toca, cumpleaños, falla seguido | `CUSTOMER_ALERTS` y `groupFilter.ts` | **Se mueven a Seguimiento** como motivos de la cola. En la lista queda una franja que lleva a Seguimiento |
| «Le toca volver» | `overdue.ts` (la usan Clientes y Métricas) | **Se absorbe** en la condición: Le toca, Tarde y Se está yendo |
| Reactivación: el dueño aprueba y sale por WhatsApp | `ReactivationDrawer.tsx` y `mocks/customers/rhythm.ts` | **Crece hasta ser Seguimiento**: cola, aprobación por tanda, dejados fuera y por qué, resultados con grupo de control |
| WhatsApp 1 a 1 y a varios | `CustomerWhatsAppDialog`, `CustomerBulkWhatsAppDialog` | **Se queda**; desde Seguimiento sale firmado por el barbero |
| Grupos guardados y etiquetas | `CustomerGroupsBar`, `CustomerTagDialog` | **Se queda** en la lista; los grupos ganan los filtros nuevos (relación y condición) |
| Campañas a grupos con vista previa y resultados | `features/marketing/CampaignsPage.tsx` | **Se queda** como sección propia del grupo Clientes |
| Ficha: Resumen, Cortes, Citas, Pagos, Invitados, Productos | `CustomerProfilePage.tsx` | **Se reordena** en 5 pestañas (§4) y una cabecera con los cuatro datos |
| Ficha 360: membresía, paquetes, regalo, permiso, mensajes, reseñas, lista de espera | `CustomerRelationship.tsx` | **Se reparte**: lo que tiene a favor va a Fidelidad; mensajes y permisos, a su pestaña |
| Próxima visita con huecos reales | `CustomerNextVisit.tsx` | **Se queda** en el Resumen, dentro de la tarjeta «Su ritmo» |
| Cortes con fórmula y fotos | `CustomerCutsTab`, `loyalty.ts` | **Se queda** |
| Privacidad: exportar, borrar, solicitudes, permiso de salud | `CustomerPrivacy.tsx`, `PrivacyRequestsDrawer` | **Se queda**, en Mensajes y permisos |
| Importar Excel o CSV y detectar duplicados | `CustomerImportDrawer`, `customerImport/`, `importColumns.ts` | **Se queda**; lo importado entra con preferencia «desconocida» |
| Actitud y «Lo importante» en el panel de la cita | `features/calendar/ClientHighlights.tsx` | **Se queda** y suma la etapa, la relación y «nuevo para ti» |
| Riesgo de no venir | `mocks/calendar/risk.ts` | **Se muestra** también en la ficha y en la tarjeta de la cita (lo pidió Gilbert) |
| Comisión de «cliente nuevo» en nómina | `ruleOf` en `mocks/payroll/compute.ts` | **Cambia**: hoy solo existe «nuevo para la barbería»; falta «nuevo para el barbero», que según Gilbert paga distinto |
| Métricas › Clientes | `features/metrics/tabs/CustomersDashboard.tsx` | **Lee el mismo motor** y enlaza a Retención; ningún número se calcula dos veces |

**Lo que no existe y se crea**: el motor de estado (§3), «nuevo para el barbero», la relación de la barbería o del
barbero, el ritmo con su ventana, la cola con responsable, pausa y registro de contacto, los resultados con grupo de
control, el informe de retención y el reparto por barbero.

---

## 3. El motor: una sola regla para todo el producto

La lista, la ficha, Seguimiento, Retención, Métricas, el panel de la cita y nómina leen **lo mismo**. El motor va en
`src/features/customers/engine/`, en TypeScript puro y sin React, igual que `overdue.ts`, para que lo usen tanto la app
como el servidor de prueba. Se calcula sobre **visitas completadas** de la agenda: una visita cobrada de servicio. Una
reserva no es visita, ni tampoco una cancelación o una inasistencia.

### 3.1 Etapa: cuántas veces vino

| Visitas completadas | Etapa |
|---|---|
| 0 | Sin visitas todavía |
| 1 | Nuevo |
| 2 | Retenido |
| 3 a 5 | Recurrente (el «Frecuente» de hoy; el artefacto lo llama *Repeat*, BL-131) |
| 6 o más | VIP |

### 3.2 Relación: de la barbería o del barbero

Gilbert lo explicó en la llamada y coincide con la regla BL-130 del artefacto.

- **De la barbería**: walk-ins, sin preferencia, nuevos, y también quien lleva 10 citas pero no ha mostrado
  preferencia por nadie.
- **Del barbero** (*barber earned*): el barbero se ganó la relación. Pasa con **3 visitas** en las que el cliente
  **lo pidió a él** y él lo atendió.
  - Una visita sin preferencia con el mismo barbero no suma ni resta.
  - Una visita sin preferencia con otro barbero reinicia la cuenta.
  - Pedir a otro barbero empieza la cuenta con ese otro.
  - Si otro barbero lo cubrió porque el suyo no estaba, el crédito se queda con el suyo.
  - Se pierde con 2 cambios pedidos a otro barbero en las últimas 5 visitas (propuesta, ver §7).
- **En pantalla nunca hay contador** («2 de 3»; decisión DEC-032). Se ve qué visitas pidieron a qué barbero, no la cuenta.

La agenda ya guarda lo que hace falta: `requestedBarberId`, distinto de `barberId`, y `walkIn`. Falta un tercer valor
para la preferencia, «desconocida», que es la que llevan lo importado y lo histórico.

### 3.3 Nuevo para la barbería y nuevo para el barbero

Es una capa encima de la etapa:

- **Nuevo en la barbería**: su primera visita completada.
- **Nuevo para {barbero}**: tiene 2 o más visitas en la barbería y como mucho 1 con ese barbero. Se quita después de
  la segunda visita con él.

Gilbert lo pidió por dos razones: **cambia la comisión** y le dice al barbero que tiene la oportunidad de ganarse a
ese cliente. Se ve en la tarjeta de la cita, en la ficha y en nómina.

### 3.4 Ritmo y condición: cómo va contra sí mismo

- **El ritmo** se conoce desde la **3.ª visita**: es la mediana de los últimos 8 intervalos, quitando los que pasan de
  2 veces la mediana. Se muestra en semanas («cada 3–4 semanas»). Antes de la 3.ª visita no hay ritmo: el cliente está
  **«Aprendiendo su ritmo»**.
- **La condición** compara los días desde su última visita con su ritmo. Con 3 visitas o más (desde el 2026-12-01,
  tras la reunión con Gilbert: después de «Tarde» se cuenta por días, no por ciclos, y nadie pasa de 90 días sin
  quedar perdido; antes eran 2 y 3 veces su ritmo, y con ritmo de 10 semanas se perdía a las 30):

| Condición | Desde su última visita | Ritmo de 3 semanas | Qué se hace |
|---|---|---|---|
| Al día | Menos de su ritmo | 0–20 días | Nada |
| Le toca | Desde su ritmo | 21 días | Nada automático; si llama o pasa por caja, se le ofrece su hueco de siempre |
| Tarde | Desde 1,3 veces su ritmo | 27 días | Seguimiento: «tu hora de siempre» |
| Se está yendo | 14 días después de Tarde | 41 días | Seguimiento: un saludo, siempre aprobado por el dueño |
| Perdido | 30 días después de Tarde, o 90 días sin venir pase lo que pase | 57 días | Recuperar: otro mensaje, otro momento |

- Los umbrales salen de una sola función, `thresholdsOf` (`src/features/customers/engine/engine.ts`), con los
  números en `DEFAULT_ESCALATION` (`rules.ts`); la usan el motor, la línea de «Su momento», «Cada cuánto vuelve» y el
  historial. Siguen siendo los valores por defecto: cuando las reglas pasen a Configuración, cada barbería pondrá los
  suyos. En «Por hacer», el filtro **«Cruzaron hoy»** deja a quienes hoy pasaron un umbral.

- **Con 1 o 2 visitas**, la condición va por días: **Tarde a los 45 días** sin volver, que es cuando arranca la campaña
  para que vuelva (Gilbert: «si esperamos a que vengan tres veces, de pronto nunca regresan»), y **Perdido a los 90**.
- **Recuperado** es una marca, no una etapa. Se pone cuando vuelve después de estar Perdido, y se vigila un ciclo. Si
  se pierde otra vez durante ese ciclo, pasa directo a Perdido.
- **Agendado no es un estado.** Un cliente con cita por delante conserva su condición y lleva la línea «Próxima: jue
  20». Además sale de la cola de seguimiento. Esto arregla el «booked» que Gilbert no entendía y el caso de Antonia en
  el artefacto, que estaba agendada y aun así seguía en riesgo.
- **Las palabras del motor no salen a la pantalla** (DEC-013): nada de «pre-churn» ni «1,3×», y al cliente jamás se le
  dice que va tarde.

### 3.5 Restricciones

Van aparte y no tocan la etapa:

- **Bloqueado**: con motivo, quién y cuándo, que hoy no se guardan.
- **Sin mensajes**: no dio permiso, escribió STOP (`smsStop`) o se retiró.
- **Pago por adelantado**: por inasistencias, según Configuración.
- **Solo en línea**: el interruptor que ya existe.

### 3.6 Las cifras de toda la tienda

Las cifras de toda la tienda nunca filtran, y cada una lleva la etiqueta «Toda la barbería»:

- **Vuelven una segunda vez**: de los nuevos de una cohorte madura de 90 días, cuántos volvieron.
- **Valor de vida promedio** de quienes ya vinieron. Recepción no lo ve.
- **Al día**: qué parte de los que tienen ritmo está Al día o Le toca.

---

## 4. Las pantallas

Todas con piezas del sistema. El molde de la lista es el mismo de Equipo: `DataListBlock` y la barra flotante
(`DataListActionRail`).

### 4.1 Clientes: la lista (`/clientes`)

De arriba abajo:

1. **«Dónde está cada cliente»**: `OptionTile` por etapa, con su recuento y una línea que dice qué significa. Debajo,
   en pequeño: «Solo visitas completadas; una reserva no es visita». La etapa elegida va en la URL (`?etapa=`).
   **Cambio del 2026-11-18**: arriba ya no hay tarjetas ni pestañas de etapa. La etapa, la condición, la relación y la
   sede se filtran dentro de su columna (`FilterSortHeader` con `single`), y todas las columnas ordenan
   (`?orden=visits&dir=desc`; quien nunca vino o no tiene ritmo va al final). Todos los filtros viven además en un
   panel flotante («Filtros», como en la agenda) a la derecha del buscador de la tabla (`filters` de `DataListBlock`,
   `BookFiltersPanel`, con `Field` + `SingleSelect`: el `Select` básico abre su lista detrás de un panel flotante); el
   botón dice cuántos hay puestos. Sin títulos sueltos sobre las cifras ni fila de etiquetas.
   **Primera vista (2026-11-18)**: Cliente, Condición (solo la etiqueta), Próxima cita, Última visita, Etapa,
   Relación y Visitas. Sede, valor de vida, ritmo y etiquetas se encienden desde la configuración (`tableId`
   `clientes-2-lista-v2`, para que nadie herede las columnas de antes). Las marcas (recuperado, nuevo para el barbero,
   restricciones) salieron de la fila: están en el vistazo y en la ficha.
   Los filtros no se repiten: etapa, condición y relación (con «De {barbero}», que escribe relación y barbero) se
   filtran en su columna; el panel flotante solo tiene lo que no tiene columna a la vista (sede, origen,
   restricción, recuperados, y el motivo o la etiqueta que lleguen de la franja o de un grupo).
   **Al tocar un cliente** se abre un vistazo en un cajón normal (`BookProfilePeek`, `DrawerShell` `lg`, `?ver=<id>`):
   etapa, relación y condición, avisos (bloqueado, salud), su ritmo con cuándo se le espera, última visita, próxima
   cita y última fórmula, cuatro cifras y «Lo que toca» con los huecos para agendar; las flechas de la cabecera
   recorren la lista tal como se ve. El pie abre **la ficha completa como pantalla normal** (`/clientes/:id`, con migas
   y la barra de acciones). Desde 2026-11-25; antes la ficha entera salía en un modal a pantalla completa.
   **Resumen (2026-11-27)** es la primera pestaña y la que abre la ficha (`ProfileSummary`, `?pestana=resumen`): lo
   de cada pestaña que pide actuar ya, sin quitarlo de su sitio y con el lenguaje de Métricas. Arriba la franja de «Lo
   que toca» con los huecos para agendar; luego **Su momento y lo que viene** completo como en Métricas (su ritmo a
   escala, su etapa con el anillo y de quién es cliente) y, debajo, su próxima cita y su última visita como hojas de
   agenda (fecha en grande, cuánto falta o cuánto hace, hora, servicio y barbero con su foto); cómo cumple sus citas y
   su valor de vida quedan solo en Métricas. Después, mitad y mitad, dos paneles con los campos del panel de la cita
   (`PanelField`): **Para atenderlo** (quién es —etapa, relación, condición y marcas—, actitud reportada, alergias y
   medicamentos, último corte con foto, última nota y etiquetas) y **Antes de escribirle** (promociones, seguimiento y
   último contacto); a lo ancho, **A su favor** (membresía, paquetes y saldo) si tiene algo. Cada bloque lleva «Ver en…»
   a su pestaña. Métricas deja de ser la que abre.
   **Fidelidad y contacto (2026-11-25)** sigue el molde del resumen y de Visitas (`ProfileLoyalty`): cuatro cifras con
   su gráfica (membresía con su anillo, lo que tiene a su favor, a cuántos trajo y cuánto se le escribe por mes); a la
   izquierda la membresía como tarjeta de sellos con paquetes, saldo, tarjetas de regalo y la tarjeta guardada en filas,
   los referidos con sus invitados y «Lo que se le escribió» (avisos de citas y seguimiento en una sola línea, con
   «Pausar un mes», sus reseñas y la lista de espera); a la derecha sus permisos y su privacidad. Alejandro García
   (`cli_029`) trae datos de ejemplo de todo eso en el mock.
   **Fidelidad (2026-12-14)**: la pestaña deja de llamarse «Fidelidad y contacto». Sus permisos (promociones) y Datos y
   privacidad pasan a Perfil, al final de la columna de la persona, debajo de la actitud: son de la persona, no de su
   fidelidad. En Fidelidad quedan lo que tiene a su favor y lo que se le escribió a la izquierda, y referidos e
   invitados a la derecha.
   **Satisfacción (2026-12-14)**: pestaña nueva de Clientes (`/clientes/satisfaccion`, dueño y administrador), sobre la
   referencia de Figma «Client Satisfaction CSAT & NPS» y rehecha con piezas del sistema (`features/customers2/satisfaction/`).
   Arriba, cuatro cifras del plazo (30, 90 o 180 días) frente al anterior: calificación promedio con el CSAT en anillo,
   recomendación (NPS) con la barra de promotores, neutrales y detractores, cuántos contestan la encuesta y cuántas malas
   esperan a alguien. En medio, «Lo que más mencionan» (lo que gusta y lo que molesta, de los comentarios) y «Por
   barbero»; los dos filtran la lista. Abajo, las respuestas con vistas (Todas, Por atender, Recomiendan, Neutrales, No
   recomiendan) y filtro de estrellas. El cajón de cada una: su calificación y comentario, la visita, si fue a dejar su
   reseña en Google y, si fue mala, «Qué hacemos»: un borrador de disculpa de Clipper según lo que le molestó (se edita,
   se copia o se abre en WhatsApp) y los pasos «Ya lo contacté» → «Dar por resuelto» con una nota. La encuesta y la
   invitación a Google les llegan a todos, contentos o no (sin filtrar reseñas). Se ve la sede de la cabecera.
   **Fidelización sale de Clientes (2026-12-14)**: Fidelización y Satisfacción son ahora su propio ítem del menú
   (`/fidelizacion`, docs/FIDELIZACION.md) con Resumen, Satisfacción, Momentos y Campañas y un cajón «Configurar»
   (encuesta y momentos). Clientes queda con Lista, Seguimiento, Por barbero y Métricas; sus reglas del seguimiento,
   con «Según su ritmo» y «Falla seguido». **Desde el 2026-12-15 las reglas van en un cajón** (`FollowUpRulesDrawer`,
   `?reglas=1`) como Configurar de Fidelización: pestañas «Por motivo» y «General», cada una una lista; tocar un
   motivo o una parte de General la abre como página del cajón con «Volver». Antes era un modal a pantalla completa
   con la lista y el detalle lado a lado.
   **La ficha nueva alcanzó a la vieja (2026-11-18)**: aviso de actitud, datos del cliente (`CustomerContactCard`,
   «cliente desde» = primera visita), huecos reales para agendar (`CustomerNextVisit slotsOnly`, desde la fecha del
   motor), cómo cumple sus citas con ticket, «vuelve a reservar» y anticipación (`profileStatsOf`, sobre las mismas
   visitas), y en Visitas cómo llegó y cómo pagó cada una (en vez de las pestañas Citas y Pagos).
   Arriba de las pestañas, los tres datos con su pregunta y qué significan (`BookProfileFacts`: «Cuántas veces vino»,
   «De quién es cliente», «Cómo va con su ritmo», y «Además» si hay marcas); en el modal, avatar y acciones van en la
   cabecera junto a las flechas, y en el celular se pliegan en «Más» (`useMediaQuery`).
2. **Las tres cifras de toda la tienda** (`MetricCard`), cada una con «Toda la barbería».
3. **Franja de hoy** (`AttentionStrip`): «Hoy, 14 para escribir y 3 para llamar», con un botón por motivo que **lleva
   a Seguimiento** filtrado. En el celular va primero.
4. **Filtros** (`FilterBar` con chips): relación, condición, barbero, sede, restricciones, etiqueta, origen y grupos
   guardados (`CustomerGroupsBar`). Todos en la URL.
5. **La lista** (`DataListBlock`) con estas columnas: cliente (avatar, nombre, celular enmascarado, marca de salud),
   **etapa**, **relación** («De la barbería» o el nombre del barbero), **condición** (con «Próxima: …» si tiene cita),
   visitas completadas, última visita, sede y, según el rol, valor de vida. Columnas que se pueden encender: ritmo,
   origen, etiquetas, cliente desde, correo.
6. **Al tocar una fila se abre un vistazo** (`SidePanelShell`), que empuja la lista sin taparla: los cuatro datos, su
   ritmo con la próxima fecha esperada, la última visita y el siguiente paso, con **Agendar** como botón principal y
   **Escribir** o **Llamar**. Al tocar el nombre se abre la ficha completa.
7. **Barra flotante**: crear cliente, importar, descargar, y con selección: escribirles, campaña a este grupo,
   etiquetar y bloquear. La selección sustituye a las acciones de la pantalla, no se suma a ellas.

### 4.2 Seguimiento (`/clientes/seguimiento`)

> **Desde el 2026-11-27 la mecánica es otra**: un caso por cliente, «Por hacer» y «Resultados» sobre las mismas
> personas, panel del caso y acciones para uno o para varios. Ver `docs/SEGUIMIENTO_REDISENO.md`. Lo de abajo es el
> diseño original («Hoy» y resultados por tanda).

Es la cola de trabajo y el ciclo del *Client Retention Engine*: **encontrar, sugerir, aprobar, enviar, seguir y
medir**. Tiene dos pestañas (`ThemaTabs` de página): **Hoy** y **Resultados**.

**Hoy**

- **Cabecera**: cuántos hay, cuánto valen en dinero (solo el dueño) y la fecha de la tanda («Tanda del lunes»).
- **Motivos como chips** con su recuento, en el orden en que duele no hacerlo:
  1. Se está yendo
  2. Tarde
  3. Sin segunda visita (45 días)
  4. Recuperar (perdidos)
  5. Falla seguido (pedir anticipo)
  6. Cumpleaños
- **Cada fila** (`ListItem`):
  - nombre, **con quién tiene la relación** y quién es el **responsable** del seguimiento (su barbero o recepción);
  - el motivo en lenguaje llano («Venía cada 3 semanas; hace 6 que no viene»);
  - si se le puede escribir o hay que llamarlo;
  - acciones: **Escribir** (un borrador en nombre de su barbero), **Llamar**, **Agendar** (con el hueco real de su
    barbero a su hora de siempre) y **Pausar** hasta una fecha.
- **«Dejados fuera y por qué»**, plegado: ya agendado, pausado por el dueño o por su barbero, sin permiso de mensajes,
  con una queja abierta (sale como llamada), escrito hace menos de 30 días.
- **Aprobar la tanda** (dueño o administrador): lee cada mensaje, quita a quien quiera y envía. Si **a nadie se le
  puede escribir**, la acción principal crea **tareas de llamada** para sus barberos, en vez del «Aprobar y enviar a 0»
  que el artefacto señala como callejón sin salida.
- **El grupo de control**: 1 de cada 5 clientes parecidos se deja fuera al azar para medir. Nunca a un VIP, nunca dos
  veces seguidas, y se dice en pantalla.

**Resultados**

- Quién volvió dentro de los 14 días siguientes al mensaje, **contra los parecidos que se dejaron fuera a propósito**.
  Sin grupo de control solo se puede decir «volvió después del mensaje», no «volvió por el mensaje».
- Lo cobrado de esas citas.
- Las respuestas: confirmó, quiere otra hora, no va.

**Lo que ve el barbero**: solo sus clientes, lo que respondieron y un botón para agendarlos. **Nunca dinero, tasas ni
puntuaciones** (DEC-018), y las respuestas le llegan a él. **Recepción**: la cola completa para llamar y agendar, sin
dinero.

### 4.3 Retención (`/clientes/retencion`)

Solo dueño y administrador. Es el informe que Gilbert mostró en la llamada («entraron 118 nuevos en 90 días, volvieron
46, los otros 72 no; eso no es un problema de mercadeo, es de proceso»), **rehecho el 2026-11-27** con el idioma de la
ficha (condición, etapa, relación) y de Seguimiento (motivos). Código en `src/features/customers2/retention/`, reglas
en `features/customers/engine/retention.ts` y `customers2/retention/retentionModel.ts`, servidor en
`mocks/customers/retention.ts`. Arriba, **sede** y **6 o 12 meses** (en la URL, `?sede=&meses=`), la fecha de corte y
«Cómo se cuenta». Responde en este orden:

1. **Lo que toca ahora** (como en la ficha): una regla (`adviceOf`, no IA) ordena por lo que está en juego —los que se
   están alejando, la segunda visita si vuelve menos del 60 % de la cohorte madura, el barbero con quien vuelven 20
   puntos menos nuevos que en la barbería (con al menos 3) y los perdidos— y da el paso: **Llevar a Seguimiento** con
   su motivo, ver quiénes o abrir la cartera del barbero. Sin nada de eso, «la clientela va a su ritmo».
2. **La clientela hoy**: el 100 % del libro. Cuatro cifras —siguen viniendo (con su curva mes a mes y la diferencia en
   puntos frente al cierre del mes pasado, calculada con `stateAt` sobre las visitas de entonces), se están alejando,
   perdidos y recuperados— y la barra por condición con los colores de «Su ritmo y lo que viene» y lo que dejaba cada
   grupo en el último año (`yearValueOf`).
3. **¿Vuelven los nuevos?**: el mapa de cohortes a todo el ancho en `HeatmapExplorer` (pieza del sistema: marco con
   «Ver por», «Filtros», «Personalizar» —columnas y bandas resaltadas—, resaltar una fila y pantalla completa). Qué
   parte volvió a los 30, 60 y 90 días y cuántos siguen viniendo, con la columna «Nuevos». Se ve **por mes** de primera
   visita, **por el barbero** que lo atendió primero, por sede o por cómo llegó (`cohortModel.ts`), y se filtra
   con la barra de Métricas (abajo); «Ver por» queda en la URL (`?verPor=`). «—» cuando nadie del grupo tuvo todavía esos
   días (`returnedWithin` devuelve `null`): no se juzga antes de tiempo. Debajo, la cohorte madura fija (90–180 días) y
   **a quién volvieron**.
4. **De la primera visita a VIP**: las cuatro etapas como camino. La conversión cuenta solo a quien ya se definió
   (pasó a la siguiente o se quedó: se está yendo o perdido); quien sigue viniendo todavía puede subir. La etapa con la
   mayor fuga va marcada y «Se quedaron aquí» abre a esas personas.
5. **Por barbero** (desde el 2026-12-08 es una pestaña propia, `/clientes/barberos`, junto a Seguimiento; `?seccion=barberos` en
   Métricas lleva allá): la cartera —clientes suyos, qué parte sigue viniendo, cuántos se le alejan y lo que dejaban,
   nuevos con él y cuántos volvieron con él frente a la barbería—, todas las columnas ordenan. El nombre abre su
   cartera en el panel lateral, con el paso a sus clientes en la lista y a su tanda en Seguimiento. Es la *barber
   equity* del Strategy Report y va con el mismo cuidado que la meta del dueño (D4).

**Filtros de Métricas** (2026-12-08, `retention/metricsFilters.ts` + `MetricsFiltersBar.tsx`). Uno solo para
Clientela, Hoy, Los nuevos y El camino, en la URL, así al cambiar de vista se queda lo filtrado. Junto a la sede y el
periodo va el **barbero** a la vista (es lo que más se mira); el resto entra en **«Filtros»** con su número: **cómo
llegó**, **etapa**, **servicio** (el que más se hace) y **lo que deja al año** (el 20 % de arriba, el medio, el 20 % de
abajo). Lo puesto se ve como chips con su cruz y «Quitar filtros». En «Los nuevos» el barbero y el servicio son los de
la **primera visita** (con quién y con qué llegó). El servidor recorta la clientela antes de contar
(`?barbero=&primerBarbero=&origen=&etapa=&servicio=&primerServicio=&valor=`) y devuelve las opciones. «Por barbero» no
lleva filtros: es la cartera entera de cada uno. Seguimiento conserva los suyos (fecha, motivo, responsable) y suma
**canal** (mensaje o llamada, `?rcanal=`).

Cada cifra abre un panel lateral con sus personas (de quien más dejaba a quien menos, con su condición y si tiene
cita) y, según el caso, **Ver en la lista** (`/clientes?condicion=…`) o **Llevar a Seguimiento** (`?motivo=…`). Un
solo panel a la vez. Métricas › Clientes conserva un resumen con las mismas cifras y enlaza aquí.

### 4.4 Campañas (`/clientes/campanas`)

La de hoy, con dos cambios: el público se elige también por **relación y condición**, y una campaña no le llega a
quien está en una tanda de seguimiento abierta. Así se cumple «nunca dos mensajes por la misma razón» (Q-017) y el
tope de una promoción cada 30 días que ya existe en `promoCap.ts`.

### 4.5 La ficha del cliente (`/clientes/:id`)

**La cabecera dice los cuatro datos de un vistazo**:

- nombre, contacto (según el permiso) y chips de etapa, relación («De Norma») y condición («Tarde · lo esperábamos
  hace 9 días»);
- las marcas: Recuperado, Nuevo para {barbero} y riesgo de no venir;
- las restricciones;
- como acción principal, **Agendar**. Escribir y lo demás van en el menú «⋮».

Debajo, el aviso **«Antes de empezar»** que ya existe: salud y actitud.

**Las pestañas pasan de 6 a 5** (`?pestana=`):

| Pestaña | Qué junta |
|---|---|
| **Resumen** | Tarjeta **«Su ritmo»**: cada cuánto viene, cuándo lo esperamos, sus últimas visitas en una línea y los huecos reales con su barbero (sale de `CustomerNextVisit`). Tarjeta **«Su relación»**: con qué barberos vino y cuáles pidió, sin contador. Además, el valor y el cumplimiento (asistió, canceló, no vino), la próxima cita, el último corte y las notas |
| **Visitas** | Citas, pagos y productos en **una sola línea de tiempo** (`Timeline`), con filtro por tipo. Hoy son tres pestañas que cuentan lo mismo desde tres lados |
| **Cortes** | Como hoy: la fórmula y sus fotos |
| **Fidelidad** | Lo que tiene a su favor: membresía con `ProgressRing`, paquetes, saldo de regalo, referidos y premios, e invitados |
| **Mensajes y permisos** | Lo que se le escribió con su resultado (entregado, respondió, reservó), sus seguimientos con fecha y responsable, el permiso de citas y el de promociones con su fecha y origen, el permiso de salud y la privacidad (exportar, borrar, solicitudes) |

#### 4.5.1 Ficha nueva (v2, en prueba junto a la actual)

Conviven las dos: un control «Ficha actual · Ficha nueva» junto a las pestañas (`?ficha=nueva`, recordado en el
navegador). La v2 (`src/features/customers2/v2/`) reordena la ficha alrededor del **recorrido** del cliente y de lo
que **viene**, y quita las pestañas dentro de pestañas.

| Pestaña | Qué tiene |
|---|---|
| **Resumen** | Arriba, **«Su momento»**: la etapa como camino de cuatro paradas (Nuevo → Retenido → Recurrente → VIP, con lo que le falta), el ritmo como regla con sus zonas y la marca de hoy, y de quién es cliente. Después, **«Lo que toca ahora»** (la regla de `nextAction.ts`) con los huecos de su barbero, y **«Lo que viene»**: cuándo se le espera, en qué fecha pasaría a tarde, a «se está yendo» y a perdido si no vuelve, cuándo subiría de etapa, cuántas visitas y cuánto valor haría en un año, y qué tan predecible es. Al final, **quién es** (narración, notas, último corte) y **sus números** (valor, ticket, cumplimiento, reserva al salir, anticipación) |
| **Recorrido** | Los hitos, del más reciente al primero: primera visita, cada etapa, cuándo se supo su ritmo, qué barbero se lo ganó o lo perdió, cuándo estuvo a punto de irse, cuándo se perdió y volvió, cancelaciones e inasistencias, hoy y su próxima cita. Al lado: «En pocas palabras», **cada cuánto vuelve** (barras de días entre visitas con su ritmo como línea; naranja el doble, rojo el triple) y con quién se corta |
| **Visitas y cortes** | Lo que deja cada mes (12 meses), cómo reserva y cómo paga, lo que pide; debajo, el historial sin filtro interno y, al lado, las fórmulas de sus cortes |
| **Fidelidad** | La misma que la ficha actual |
| **Contacto y permisos** | Sus datos de contacto (antes en el resumen), el seguimiento, lo que se le escribió y la privacidad |

Todo lo de «Recorrido» y «Lo que viene» sale de `journey.ts`, que **repite el motor visita a visita** y usa sus
mismas reglas (`engine/rules.ts`) para el futuro: no es IA ni adivina. Sin ritmo (menos de tres visitas) usa los
días de aprendizaje (45 y 90) y no le pone fecha a la siguiente etapa.

### 4.6 Fuera del módulo, con el mismo motor

- **Panel de la cita** (calendario): «Lo importante» suma la etapa, «Nuevo para ti» si el barbero de la cita es nuevo
  para el cliente, la marca Recuperado y el riesgo de no venir.
- **Nómina**: la regla de «cliente nuevo» distingue nuevo para la barbería de nuevo para el barbero (§7, decisión 6).
- **Mi pago y la portada del barbero**: «tus clientes por volver» sale de la misma condición y solo con sus clientes
  ganados y los nuevos para él.

---

## 5. Roles

| | Dueño y administrador | Recepción | Barbero |
|---|---|---|---|
| Lista | Todos | Todos, sin dinero | Los suyos: ganados, preferidos o atendidos en 12 meses (`isOwnClient`) |
| Seguimiento | Todo, y aprueba las tandas | La cola para llamar y agendar, sin dinero | Lo suyo: nombres, respuestas y Agendar |
| Retención | Sí | No | No |
| Campañas | Sí | No | No |
| Reglas del seguimiento | Sí | No | No |

Reglas que no se rompen:

- el barbero recibe **nombres**; el dueño, **números** (DEC-005);
- sin permiso no hay mensaje, y STOP siempre funciona;
- nunca dos mensajes por la misma razón;
- el mensaje de recuperación lo redacta el sistema y sale con el nombre del barbero; nunca le dice al cliente que va tarde
  ni que lo eligió un programa.

---

## 6. Datos y contrato

**En el cliente** (`customerSchema`), `segment` se reemplaza por:

- `stage` (`none | new | retained | repeat | vip`) y `completedVisits`;
- `relationship`: `{ kind: "shop" | "barber", barberId, since }`;
- `newToBarberIds`: los barberos para quienes todavía es nuevo;
- `rhythmDays` (`null` mientras aprende), `expectedAt` y `condition`: `{ kind, since }`, con estos valores:
  - `learning`, `onRhythm`, `due`, `late`, `slipping`, `lost`;
  - `kind` no lleva la proporción contra su ritmo; esa no sale del servidor;
- `wonBack` (marca con fecha), `nextAppointmentAt` y `restrictions[]`: `blocked` con motivo, `noMessages`, `prepay`,
  `onlineOnly`.

**En la visita**, que es la cita de la agenda:

- `preference` (`requested | none | unknown`);
- `requestedBarberId` y `barberId`, que ya existen; la cobertura es cuando son distintos;
- `completedAt`, que vale `null` hasta que se cobra.

**El caso de seguimiento** (nuevo):

- `{ id, clientId, reason, assigneeId, status, pausedUntil, batchId, heldOut }`;
- un registro de contactos: fecha, canal, mensaje y resultado (entregado, respondió, reservó).

**Puntas nuevas** en el servidor de prueba, documentadas en `docs/API_CONTRACT.md`:

| Punta | Para qué |
|---|---|
| `GET /customers` | Devuelve ya el estado calculado y pagina en el servidor: `page`, `branchId`, `stage`, `condition`, `relationship` |
| `GET /customers/follow-ups` | La cola, con sus motivos y los dejados fuera |
| `POST /customers/follow-ups/batch` | Aprobar la tanda |
| `PATCH /customers/follow-ups/:id` | Pausar o reasignar |
| `GET /customers/follow-ups/results` | Los resultados con grupo de control |
| `GET /reports/retention` | La cohorte, a quién volvieron, el embudo y el reparto por barbero |

`/customers/reactivation` y `overdue.ts` se retiran cuando Seguimiento los sustituya.

---

## 7. Decisiones para Gilbert

Los artefactos no coinciden en estos puntos. La propuesta construye con la opción marcada y deja el número en un
solo sitio del motor, para cambiarlo sin tocar pantallas.

| # | Qué | Opción por defecto | Lo otro que hay |
|---|---|---|---|
| 1 | Cuándo un cliente va mal | Tarde a 1,3× su ritmo, se está yendo a 2× y perdido a 3× (*Barberlytics Clients*, *BarberOS Agent*) | *Doctrine*: en riesgo a 1,25×, pre-churn a 1,5×, churn a 2× o 90 días |
| 2 | VIP | 6 visitas o más (BL-131) | *Doctrine*: el 20 % que más gasta en 12 meses. BL-14 y BL-15 dicen otra cosa |
| 3 | Cómo se mide el ritmo | Mediana de los últimos 8 intervalos, desde la 3.ª visita | *Doctrine*: promedio de las últimas 4 |
| 4 | «Le toca» (1–1,3×) | Se ve, pero no dispara mensajes | El artefacto lo cuenta como «al día» |
| 5 | Dónde se mide la conversión | En la 2.ª visita, con la 3.ª como segunda línea | *Owner Goals* la pone en la 3.ª |
| 6 | Comisión del cliente nuevo | Dos reglas en Configuración › Nómina: nuevo para la barbería y nuevo para el barbero, cada una con su porcentaje | Hoy solo existe la primera |
| 7 | Grupo de control | 1 de cada 5 por tanda | *BarberOS Agent* (Q-059): 1 de cada 10 durante 90 días |
| 8 | De qué número sale el mensaje | Del número de la tienda, firmado por el barbero; las respuestas van a su barbero (Q-057) | Desde la tienda, con las respuestas a recepción |
| 9 | Quién aprueba | El dueño aprueba cada tanda; «Tarde» puede salir solo después de 8 semanas de resultados | Q-017 y Q-058 siguen abiertas |
| 10 | Pérdida de la relación | 2 cambios pedidos a otro barbero en las últimas 5 visitas | Es una propuesta del artefacto |
| 11 | Qué cuenta como visita | Visita de servicio cobrada | Falta decidir devoluciones, ventas solo de productos e importados |
| 12 | Dinero que no volvió | Ticket promedio por los que no volvieron | El valor del primer año ($50 × visitas al año × proporción que vuelve, del anuncio de Meta) |
| 13 | Retención sana | Contra el histórico de la propia barbería; sin histórico, 55 de cada 100 | *Owner Goals*: 55 de cada 100, cifra fija |

Todas las cifras salen solo del historial de High End, que es un único dato. Conviene validarlas con una segunda
barbería antes de fijarlas.

---

## Estado

**Clientes 2 pasa a ser Clientes (2026-11-24)**: el módulo nuevo reemplaza al anterior. Vive en `/clientes`
(`/clientes/seguimiento`, `/clientes/retencion`, `/clientes/campanas`, `/clientes/:id`) y se llama «Clientes» en el
menú; las direcciones `/clientes-2/…` redirigen a las nuevas con sus filtros (`FormerClients2Redirect`). Se borraron
las pantallas viejas (`CustomersPage`, `CustomerProfilePage`) y lo que solo usaban ellas (`customersHome`,
`customerActions`, `ReactivationDrawer`), además de `customers2/BookVisits.tsx`, que ya nadie usaba. Lo que la ficha
vieja probaba (notas, permiso de salud, cliente inexistente, barbero) se probó de nuevo sobre la ficha nueva
(`customers2/profileScreens.test.tsx`). `features/customers` sigue: tiene el dominio que comparten las demás pantallas
(tipos, consultas, permisos, notas, cortes, fidelidad, privacidad, el motor). Los enlaces de otros módulos a
`/clientes/:id` (calendario, transacciones, nómina, avisos, Clipper) ahora abren la ficha nueva.


**Fase 1, primera entrega (2026-11-17)**: en el menú está **Clientes 2** (`/clientes-2`), debajo de Clientes, que no
se tocó. Ya hay:

- el motor (`src/features/customers/engine/`, con pruebas);
- `GET /customers-v2` y `GET /customers-v2/:id`;
- la lista con etapas, las tres cifras de la barbería, la franja de hoy, filtros por relación, condición y barbero, y el
  vistazo al lado;
- la ficha con cabecera de cuatro datos, su ritmo, su relación y sus visitas.

Diferencias con lo que dice la fase 1 y lo que falta:

- **El historial sale de `src/mocks/customers/visitLedger.ts`, no de la agenda.** La semilla del calendario reparte unas
  80 citas al día entre 45 clientes: con ella cada cliente vendría casi a diario. Para unificar con la agenda hace falta
  antes una semilla del calendario con clientela realista.
- **La lista no pagina en el servidor** (45 clientes); sigue el molde de Clientes.
- Quedan para cuando Clientes 2 reemplace a Clientes:
  - las marcas en el panel de la cita;
  - Métricas leyendo el motor;
  - la regla de nómina de «nuevo para el barbero»;
  - retirar `segment`.

**Fase 2 (2026-11-17)**: **Seguimiento** en `/clientes-2/seguimiento`. Clientes 2 pasa a ser un submenú con Lista y
Seguimiento. Ya hay:

- la cola por motivo, con responsable y si se le escribe o se le llama (y por qué);
- revisar la tanda con cada mensaje antes de aprobarla;
- mensajes a la cola de WhatsApp en la franja legal, firmados por su barbero si el hueco es suyo;
- llamadas pendientes que se anotan;
- pausas, y dejados fuera con su motivo;
- el grupo de control de uno de cada cinco, que espera como los demás;
- las reglas;
- la vista del barbero (lo suyo, sin dinero) y la de recepción (sin aprobar);
- el historial de seguimiento en la ficha.

Diferencias con lo que dice la fase 2:

- **Las reglas viven en un panel de Seguimiento**, no en Configuración, mientras Clientes 2 esté en prueba.
- **El texto de los mensajes no se edita**: en WhatsApp sale la plantilla aprobada por Meta y la vista previa la
  reproduce.
- **«Resultados» y los motivos «falla seguido» y «cumpleaños» quedan para la fase 4.** El grupo de control ya se guarda
  en cada tanda.
- **`ReactivationDrawer` sigue en Clientes**, que no se toca.
- **La franja de la lista cuenta a quien pasó su ventana sin cita**, aunque ya se le haya escrito; Seguimiento descuenta
  a los dejados fuera.

**Fase 3 (2026-11-17)**: la ficha de Clientes 2 ya va en sus 5 pestañas (`?pestana=`):

- **Resumen**: su ritmo, su relación, notas, último corte y etiquetas.
- **Visitas**: visitas y productos en una línea de tiempo, con filtro.
- **Cortes**.
- **Fidelidad**: membresía y saldo, referidos e invitados.
- **Mensajes y permisos**: seguimiento, mensajes y permiso de promociones, datos y privacidad.

Lo que ya existía en Clientes se reutiliza tal cual con la ficha de `/customers/:id`. En nómina entra la regla
**«nuevo para el barbero»**: el cliente ya vino a la barbería y con ese barbero como mucho una vez antes, según la agenda
del año anterior. **Está apagada por defecto**: solo cuenta si el barbero tiene su porcentaje en Equipo › Compensación.
Sin él, la visita sigue siendo recurrente y la nómina no cambia; así queda hasta que Gilbert decida el punto 6 de §7.

Diferencias con lo que dice la fase 3:

- **Las acciones de la ficha** (editar, bloquear, WhatsApp 1 a 1, borrar) siguen en la ficha actual, con el botón
  «Ficha actual».
- **Con la agenda de la demo la regla casi nunca salta**: cada cliente pasa por todos los barberos. Se prueba con citas
  creadas a propósito (`src/mocks/payroll/newToBarber.test.ts`).

**Fase 4 (2026-11-17)**: **Retención** en `/clientes-2/retencion`, solo para dueño y administrador (también en el
menú). Trae:

- la cohorte fija con lo que no volvió en dinero;
- a quién volvieron;
- el camino visita a visita;
- toda la clientela por condición;
- la tabla por barbero.

Cada cifra abre a sus personas. En Seguimiento, la pestaña **Resultados** compara, tanda por tanda, a los que recibieron
el mensaje con los apartados.

Diferencias con lo que dice la fase 4:

- **La cohorte de la demo es chica** (10 clientes de 45) y la pantalla lo dice.
- **Los resultados empiezan en cero**: en la demo el tiempo no pasa, así que una tanda recién aprobada no tiene vueltas
  hasta que se agende a alguien. No hay cifras de ejemplo.
- **Sin hacer**: los motivos «falla seguido» (pedir anticipo) y «cumpleaños» del seguimiento, y que Métricas lea el
  motor.

**Lo pendiente de la fase 4, cerrado (2026-11-18):**

- **Seguimiento** suma «falla seguido» (dos faltas o más en 60 días y una cita por delante: llamada para confirmarla o
  pedir anticipo) y «cumpleaños» (en su semana, si no lo felicita ya el mensaje automático de Configuración). Las dos van
  en las reglas.
- **Métricas › Sugerencias** cuenta los riesgos con el motor y los abre en Clientes 2, con el mismo filtro: perdidos, se
  están yendo, van tarde, nunca vinieron. «Pasaron su ventana» lleva a Seguimiento.
- **Sigue con las reglas de antes**, a propósito, porque es del módulo actual: la portada del barbero («clientes por
  volver» en Mi pago) y la reactivación de Clientes.

**Terminar el módulo antes de tocar los demás (2026-11-18).** Por pedido del usuario, primero se termina Clientes 2 y
después se lleva a los otros módulos.

Ya hay:

- **En la ficha**, las acciones en la barra flotante: crear cita, WhatsApp, nota, editar, bloquear y borrar. Ya no hace
  falta la ficha actual.
- **En la lista**, las acciones:
  - importar, descargar (con etapa, relación y condición), campañas y solicitudes de datos;
  - vistazo, ficha, agendar, nota, bloquear y borrar de un cliente;
  - WhatsApp y etiqueta a varios.
- **Filtros** por origen y por etiqueta.
- **Grupos guardados con los filtros nuevos** (etapa, condición, relación, barbero, motivo, etiqueta y origen): se
  guardan desde la lista de Clientes 2 y se aplican con un toque. Clientes no ve esos grupos, y Clientes 2 no ve los de
  segmento o aviso.
- **Campaña a lo filtrado** desde la barra de la lista: va al grupo guardado que coincide (con su nombre) o a los
  filtros sueltos, con la misma audiencia que se ve.

- **La IA de Clientes 2** (fase 5), con el mismo candado que Métricas: la IA redacta y el sistema pone las cifras.
  - **El cliente en tres líneas**, arriba del Resumen de la ficha: `/api/narrative` con `kind: "client"` y los hechos
    del motor (etapa, visitas, ritmo, condición, relación, próxima cita, faltas, valor de vida si se ve el dinero).
    Nunca van su nombre ni su contacto. Sin clave de Claude, el resumen automático dice lo mismo.
  - **Lo que toca ahora**: la siguiente mejor acción la decide una regla (`features/customers2/nextAction.ts`), no la
    IA, con el orden de Seguimiento: bloqueado, cita por delante (confirmarla si falla seguido), primera visita,
    cumpleaños y lo que sale del ritmo. El botón lleva a Seguimiento con su motivo o a crear la cita.
  - **Borradores en Seguimiento**: en «Revisar la tanda», «Redactar con IA» pide una plantilla por motivo, firma y
    hueco (no una por cliente) con marcadores `{nombre}`, `{barbero}`, `{barberia}` y `{dia}`
    (`server/narrative/messageDraft.ts`). El servidor rechaza dígitos, enlaces y marcadores ajenos o que faltan; la app
    rellena cada mensaje. «Volver a la plantilla» los deja como estaban.

Para terminar el módulo falta poco de Clientes 2 en sí: lo que sigue toca otros módulos (Métricas, la agenda de la
demo, el agente de WhatsApp) y espera a que se pida.

**La agenda de la demo con clientela realista** es un trabajo aparte, y hace falta antes de que Clientes 2 reemplace a
Clientes. Hoy `seedDay` (`src/mocks/calendar/seed.ts`) llena las horas de cada barbero sacando una y otra vez de los
mismos 45 clientes, así que cada uno vendría casi a diario. El plan:

1. **Una clientela de cientos** (unos 300 por sede): cada cliente con su ritmo, su barbero, el día en que llegó y, para
   algunos, el día en que se fue.
2. **Su calendario de visitas, fijo**: llegada + k × ritmo, con un poco de variación. Los huecos que sobran se llenan con
   gente sin cita y clientes nuevos.
3. **Clientes 2 lee la agenda** y se retira `visitLedger.ts`.
4. **Ajustar la nómina, Métricas y las pruebas** que dependen de la semilla (24 archivos tocan `db.calendar.clients`),
   en un solo cambio con la suite entera en verde.

## 8. Fases

Cada fase se prueba antes de escribir código (pruebas primero) y termina en `main`.

1. **El motor y la lista**:
   - `engine/` con etapa, relación, «nuevo para», ritmo, condición y restricciones, y sus pruebas;
   - un índice de visitas por cliente sacado de la agenda, que reemplaza el hash y `historyOf`;
   - `GET /customers` con el estado y paginado;
   - la lista nueva y el vistazo;
   - la cabecera de la ficha;
   - las marcas en el panel de la cita;
   - Métricas leyendo el motor.
2. **Seguimiento**:
   - la cola con sus motivos, dejados fuera, responsable y pausa;
   - aprobar la tanda;
   - las tareas de llamada;
   - el registro de contactos;
   - las reglas en Configuración;
   - la vista del barbero;
   - se retira `ReactivationDrawer`.
3. **La ficha completa y nómina**:
   - las 5 pestañas y la línea de tiempo de Visitas;
   - Fidelidad, y Mensajes y permisos;
   - la regla «nuevo para el barbero» en nómina, una vez que Gilbert decida el punto 6.
4. **Retención y Resultados**:
   - la cohorte fija y a quién volvieron;
   - el embudo de visitas;
   - el reparto por barbero;
   - los resultados del seguimiento con grupo de control.
5. **IA**, sobre el motor y sin inventar cifras, como ya hace la narración:
   - borradores de mensajes;
   - el cliente en 3 líneas;
   - la siguiente mejor acción;
   - el agente de WhatsApp que deja la cita hecha.

Lo que sale del módulo (el reparto de walk-ins y la calibración, ambos en Equipo) va en su propio trabajo.

### Riesgos

- **Calcular el historial completo sale caro.** La agenda de la demo se genera por día. Sacar dos años por cliente en
  cada petición repetiría la lentitud que ya tuvo la portada de Equipo. El índice de visitas se arma una vez y se
  guarda, y se invalida cuando se cobra o se cancela una cita.
- **Cambiar `segment` toca muchas pantallas**: Clientes, Métricas, campañas, grupos guardados, el CSV y las pruebas.
  Conviene hacerlo en un solo cambio, con el motor ya probado, y no a medias.
- **Idioma**: los artefactos están en inglés y la app en español. Los nombres de este documento son la propuesta en
  español; el inglés sale de `en.ts`.
