# Plan: lo que salió de la reunión con Gilbert (2026-12-01)

Revisión de Clientes (Lista, ficha, Seguimiento y Retención) con Gilbert. Aquí va **lo que se decidió**, **lo que
falta decidir con él** y **el orden para construirlo**, contrastado con lo que ya hay en `main`.

## 1. Lo que quedó claro

| # | Tema | Qué se dijo / qué se acordó | Hoy en `main` |
|---|---|---|---|
| 1 | Navegación | Lista · Seguimiento · Retención como pestañas, no como submenú. Gilbert de acuerdo. | Hecho |
| 2 | Etapa vs. condición | La etapa es el camino bueno (nuevo → retenido → recurrente → frecuente → VIP); la condición es la que avisa (tarde, se está yendo, perdido). | Hecho |
| 3 | «Le toca» | Gilbert no entendió qué significa: «de pronto tenemos que cambiar la condición». | Falta renombrar |
| 4 | Vistazo (cajón desde la lista) | Le gustó que cambie según el momento del cliente. Pidió ver **cada cuánto viene** (su frecuencia, el «AIVF»: se mide en días y se muestra en semanas). | Solo el lente de perdido trae `rhythmBefore` |
| 5 | Métricas de la ficha | **KPIs arriba (unos 8) y el resto abajo**: «nadie quiere hacer scroll». Hay que elegir los 8 con Gilbert. | Falta |
| 6 | Actitudes | Historial de reportes con **comentario de qué pasó**, para tener contexto. | Hay historial (`ProfileConduct`); el reporte no pide comentario |
| 7 | Datos y privacidad | Exportar, pedir permiso, borrar. | Hecho (`CustomerPrivacy`) |
| 8 | Seguimiento = configuración + resultados | El dueño **configura reglas** (motivo → después de cuántos días → qué se hace), el sistema lo hace y él **mira resultados**; lo manual queda para lo que no funcionó. Primero manual; con confianza, automático. | Reglas generales (`FollowUpRulesDrawer`: quién firma, espera, intentos, apartados), no por motivo; todo manual |
| 9 | Resultados arriba | «El resultado es muy importante… deben ir arriba». | Resultados es la 2.ª pestaña |
| 10 | Escalada | Entre más crítico, más fuerte: tarde → recordatorio; se está yendo → promoción (ej. 10 %); perdido → cita de regalo; sin segunda visita → regla propia. | Un mensaje por motivo |
| 11 | Pregunta de contexto | Que el mensaje pueda preguntar «¿te estás dejando crecer el pelo? ¿estás de vacaciones?», para no insistir de más. | Falta |
| 12 | Escalada por días, no por ciclos | Con ritmo de 10 semanas, perdido a 3× serían 30 semanas: demasiado. Después de **Tarde**, que avance por días (ej. +10 se está yendo, +20 perdido), con **tope de 90 días**. Configurable por barbería. | 1,3× / 2× / 3× el ritmo; 45 y 90 días si aprende su ritmo |
| 13 | «Día de aniversario» | Para cada cliente, el día en que cruza cada umbral. Cada día el dueño ve **quiénes cruzan hoy** (3 o 20). | Por hacer muestra a los que pasaron su ventana, no «cruzó hoy» |
| 14 | Los que tardan mucho | Un ~20 % tarda más de 60 días: quiere **una regla para ellos** también. | Falta |
| 15 | Qué funciona | El sistema dice qué acción funciona mejor por motivo (descuento, recordatorio, cita gratis) y cuánto dinero recuperó. | Resultados cuenta volvieron y lo que dejaron, no por tipo de acción |
| 16 | Rango en Retención | «¿Esto necesita rango?» y «¿retención comparada con qué?». Sin definir. | Periodo en meses (`RETENTION_MONTHS`) y sede |
| 17 | Vistas de cohortes | Mapa de calor **y** línea de tendencia (trayectoria), por mes, barbero, sede u origen. | Mapa de calor con esas vistas; falta tendencia |
| 18 | Camino como loop | Dos loops: el camino feliz y el negativo (se aleja → perdido → recuperado → vuelve al camino), que se lean como uno. | Embudo lineal (`StageFunnel`) |
| 19 | Clientes que cambian de barbero | Ver **a quién se fueron y de quién vinieron**; un % es sano, otro no. | El motor cuenta cambios (`SWITCHES_TO_LOSE`); la pantalla no lo muestra |
| 20 | Lado del barbero | Scorecard de fidelidad (volvió pidiéndolo, sin pedirlo, con otro, no volvió), el loop con gamificación y un estado del barbero: necesita atención, necesita mejorar, en demanda. Reglas automáticas para barberos. | Falta |
| 21 | Visión | «Service as a Software»: vender el resultado; probar valor a 30/60/90 días; luego precios por barbero. | Fuera de este plan |

Pendiente de Gilbert: mandar la grabación y dejar comentarios en lo publicado.

## 2. Lo que hay que decidir con Gilbert antes de construir

1. **Los 8 KPIs de la ficha.** Propuesta, de lo que ya calcula `NumbersMosaic`: cada cuánto viene, días desde su
   última visita, visitas, valor de vida, ticket promedio, cumple sus citas, vuelve a reservar, reserva en línea.
   Abajo: visitas mes a mes, cuándo viene, cómo reserva, cómo paga, servicios, a su favor, referidos, mensajes.
2. **El nombre de «Le toca».** Opciones: «Ya le toca volver», «En su fecha», «Por volver».
3. **Los días de la escalada por defecto.** Propuesta: Tarde al pasar 1,3× su ritmo (como hoy); Se está yendo a +14
   días; Perdido a +30; tope: perdido a los 90 días sin venir, pase lo que pase.
4. **La regla de los que tardan mucho** (> 60 días): ¿acción propia o los mismos pasos con otros días?
5. **Contra qué se compara la retención**: el periodo anterior igual (propuesto), el mismo del año pasado o una meta.

## 3. Fases

Cada fase se cierra como siempre: `npm run check` y `npm run verify`, claro/oscuro y 375 px, commit y a `main`.

### Fase 1 — Ajustes rápidos (hecha el 2026-12-01)

- Seguimiento abre en **Resultados**, primera pestaña. «Por hacer» es `?vista=por-hacer`; un enlace que ya filtra la
  cola (`?motivo=`, `?responsable=`, `?pausados=1`…) sigue abriendo la cola.
- Vistazo: **«Viene: cada X semanas»** en los lentes cuyo encabezado no lo decía (bloqueado, con cita, cumpleaños).
- Ya estaban en `main`: el comentario al reportar una actitud (con «Otro» es obligatorio) y su historial en el Perfil;
  orden, filtro por columna, fechas y panel de filtros en las dos tablas de Seguimiento. La rama
  `respaldo/seguimiento-columnas` quedó obsoleta.

### Fase 2 — Métricas de la ficha en dos niveles (hecha el 2026-12-01, con la propuesta)

- Arriba, «Sus números» con las 8 cifras de la propuesta de la decisión 1 (`ProfileKpiStrip`): cada cuánto viene,
  sin venir, visitas, valor de vida, ticket promedio, cómo cumple sus citas, vuelve a reservar y reserva en línea. En
  escritorio caben sin scroll, en 4 columnas; en celular van en una. Sin permiso de dinero son 6.
- Debajo, «El detalle» (`NumbersMosaic`) sin repetir ninguna: cómo terminaron sus citas (anillo) y sus visitas mes a
  mes; antelación y servicios junto a lo que se le escribió; y la fidelidad (membresía, a su favor, a quién trajo).
- **Pendiente con Gilbert**: confirmar o cambiar las 8. Cambiarlas es tocar solo `ProfileKpiStrip.tsx`.

### Fase 3 — El motor: escalada por días (hecha el 2026-12-01, con los días propuestos)

- `thresholdsOf` en el motor: le toca a su ritmo, tarde a 1,3 veces, **se está yendo a +14 días, perdido a +30, tope
  de 90 días**; quien aprende su ritmo sigue con 45/90. Lo usan el motor, «Su momento», «Cada cuánto vuelve», el
  historial y el «volvió después de perdido». Cuando varios umbrales caen el mismo día por el tope, se muestra el más
  grave.
- En `DEFAULT_ESCALATION` (`rules.ts`), listos para venir de Configuración; la pantalla para cambiarlos va con la
  Fase 4.
- En «Por hacer», filtro **«Cruzaron hoy»** (`?cruzaron=yes`).
- Textos de ayuda (condición, motivo, reglas de Retención) dicen la regla nueva. §3.4 de `CLIENTES_REDISENO.md`
  actualizada.
- **Pendiente con Gilbert**: confirmar los días, y la regla de los que tardan mucho (decisión 4): con ritmo de 10
  semanas ahora pasan de «le toca» a perdido a los 90 días, sin «tarde» entre medias.

### Fase 4 — Reglas por motivo (hecha el 2026-12-01)

- En el drawer «Reglas» de Seguimiento, **«Qué hacer con cada motivo»** (`FollowUpPlaysEditor`): para tarde, sin
  segunda visita, se está yendo y perdido, qué se le manda (recordatorio, descuento de 10/15/20 % o corte de regalo),
  cuándo (al entrar, a los 3 o a los 7 días), si sale **automático** y si **pregunta por el pelo o un viaje**.
- Por defecto, la escalada de la reunión: tarde → recordatorio; sin segunda visita y se está yendo → 10 %; perdido →
  corte de regalo. Nada automático hasta que el dueño lo encienda («primero manual; con confianza, automático»).
- Lo que sale solo no pasa por «Por hacer»: queda en el caso como «Automático», con su texto y lo que llevaba, y arriba
  de Seguimiento se lee «Hoy salieron N solos». Respeta la franja legal de promociones, el grupo para medir y la espera
  entre mensajes.
- La vista previa y el envío suman al mensaje el descuento o el regalo y la pregunta de contexto. La respuesta nueva
  **«Aún no (pelo o viaje)»** pausa el caso un mes.
- **No se hizo**: cambiar en pantalla los días de la escalada (siguen en `DEFAULT_ESCALATION`); la regla de los que
  tardan mucho (espera la decisión 4); mover las reglas a Configuración.

### Fase 5 — Qué funciona (hecha el 2026-12-01)

- Arriba de Resultados, **«Qué funciona»** (`WhatWorksCard`, `whatWorksModel`): por motivo, de los casos cerrados,
  qué porcentaje volvió con cada acción y cuánto dejaron, contra los apartados para medir («Sin mensaje»). Con 4 casos
  o más dice en una línea qué conviene («Con “Van tarde” funciona mejor recordatorio que descuento: 89 % contra
  60 %»). Sigue el filtro de fecha. Solo para quien gestiona.
- Cada caso guarda lo que llevaba (`action`) y si salió solo (`auto`).
- En la ficha, «Lo que se le escribió» dice la acción de cada mensaje y **«Lo que le ha funcionado»** a ese cliente.
- La demo trae un año de seguimientos pasados, colocados sobre las visitas reales de cada cliente, para que haya
  con qué comparar.
- Arreglo en el motor: una reserva de meses después ya no marca como «volvió» un caso cerrado.

### Fase 6 — Retención: comparación y tendencia (hecha el 2026-12-02, con la comparación propuesta)

- Junto a la sede y los meses, **«Comparar con»** (`?comparar=`): el mes pasado (por defecto), hace 3 meses o el
  inicio del periodo (6 o 12 meses). Mueve las píldoras de «Siguen viniendo» (puntos), «Se están alejando» y
  «Perdidos» (clientes, en rojo si suben). `pulseOf(report, compare)`.
- En «¿Vuelven los nuevos?», **Mapa de calor | Tendencia** (`?forma=tendencia`): por mes de primera visita, qué parte
  volvió a los 30, 60 y 90 días y qué parte sigue viniendo, con los filtros de barbero y origen del mapa.
- **No se hizo**: un rango de fechas libre. El informe se arma por cierres de mes (6 o 12), y el rango libre necesita
  que el servidor calcule la clientela a una fecha cualquiera. Queda para cuando Gilbert confirme la decisión 5.

### Fase 7 — El camino como loop (hecha el 2026-12-02)

- Componente nuevo del sistema, **`JourneyLoop`** (`src/components/data-display/`, documentado en
  `/docs#/component/journey-loop`): arriba el camino de etapas con qué parte pasa a la siguiente; abajo el ciclo de
  quien se sale y vuelve, unidos en un solo dibujo. En celular cuenta lo mismo en dos listas. Sirve para la ficha y el
  barbero (Fase 9).
- En Retención reemplaza al embudo lineal (`StageLoop` en lugar de `StageFunnel`): Nuevo → Retenido → Recurrente →
  VIP; Se están alejando → Perdidos → Recuperados, que vuelven al camino. La etapa donde más se pierde va marcada y
  cada parada abre a sus personas; debajo, quiénes se quedaron en cada etapa.

### Fase 8 — Cambios de barbero (hecha el 2026-12-02)

- Regla en el motor, `barberSwitchOf`: un cliente se cambió de A a B si antes se cortaba con A (2 de sus últimas
  visitas) y ahora con B (lo pidió por nombre o sus dos últimas fueron con B), en los últimos 90 días. Una visita con
  otro sin pedirlo es que lo cubrió, no un cambio.
- En la cartera por barbero, columnas **«Se fueron con otro»** (cuántos y qué parte de los suyos) y **«Llegaron de
  otro»**. Por encima del 20 % (`SWITCH_WARN_SHARE`) va en tono de aviso y el barbero entra en «Necesita atención».
- En el panel del barbero, **«Cambios de barbero»**: con quién se fueron sus clientes y de quién le llegaron, cada
  grupo con su lista.
- La demo trae cambios recientes: uno de cada cuatro clientes frecuentes pidió a otro barbero en sus dos últimas
  visitas (`visitLedger.ts`).
- **Pendiente con Gilbert**: el 20 % como límite de lo sano.

### Fase 9 — El lado del barbero (diseño escrito el 2026-12-02)

- Diseño en [BARBERO_VISTA.md](BARBERO_VISTA.md): «Mi cartera» (`/mi-cartera`) con su estado (necesita atención,
  puede mejorar, en demanda), lo que toca hoy, su ciclo con `JourneyLoop`, el scorecard de fidelidad y logros del
  ciclo sin ranking entre barberos; avisos automáticos para el barbero con el resultado de cada acción.
- **Fase 1 hecha el 2026-12-02**: `/mi-cartera` con su ciclo, su fidelidad y los cambios de barbero; el dueño la
  abre desde Retención con «Ver como lo ve él».
- En cuatro fases propias. Las siguientes esperan cinco decisiones de Gilbert (si el barbero escribe, si ve dinero, ranking, si sabe
  con quién se fue su cliente y los umbrales del estado) y que la sesión traiga `memberId`.

### Después (fuera de este plan)

- Prueba de valor a 30/60/90 días, precios por barbero, agente de WhatsApp que anote las respuestas solo.
