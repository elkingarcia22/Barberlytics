# La vista del barbero: su cartera, su ciclo y su estado

Diseño del 2026-12-02 para la Fase 9 del [plan de la reunión con Gilbert](PLAN_REUNION_GILBERT_2026-12-01.md). Solo
diseño: no se ha tocado código. Parte de lo que ya existe —el motor de clientes, Retención, Seguimiento y
`JourneyLoop`— y de la investigación [14 · Experiencia del barbero](investigacion-modulos/14-experiencia-del-barbero.md).

## 1. Qué pidió Gilbert

- «Me gustaría verlo en la vista del barbero, para que él vea el **gamification** de este loop.»
- «Esto va a estar bueno para el **scorecard** del barbero»: a quién volvieron sus clientes —con él pidiéndolo, con
  él sin pedirlo, con otro, no volvieron—. «Eso nos habla mucho del servicio del barbero.»
- Un **estado del barbero**, como la condición del cliente: «necesita atención, necesita improvement, está en
  demanda… entonces uno ya sabe quién es quién».
- **Reacciones automáticas** también para los barberos: el mismo motor de reglas y resultados, «un feedback loop:
  que uno haga esta acción, los resultados, qué nos vino, cuál es el valor».
- La idea de fondo: el dueño ayuda al barbero a **retener la relación**; la barbería trae el tráfico y el barbero lo
  convierte en cliente suyo. Que el barbero entre y diga «ya sé lo que tengo que hacer hoy».

## 2. Qué ve hoy el barbero

| Dónde | Qué ve | Qué le falta para esto |
|---|---|---|
| Entra a `/calendario` (`ROLE_HOME`) | Su columna, sus citas, cobrar | Nada de su cartera ni de cómo va |
| Clientes (`scope: "own"`) | Sus clientes (los ganados y los que lo prefieren), sin dinero | Cómo le va con ellos en conjunto |
| Seguimiento | Solo sus casos, sin cifras; llama, agenda, pausa (no escribe) | Qué le funcionó a él |
| Retención | **No la ve** (solo dueño y administrador) | Toda su versión de la cartera |
| `/mi-pago` | «Lo que llevo» (comisión) o «Mi negocio» (renta) | Nada de fidelidad |

El dueño, en cambio, ya tiene la cartera de cada barbero en Retención: clientes suyos, siguen viniendo, se le
alejan, nuevos con él, volvieron con él, se fueron con otro y llegaron de otro (Fase 8).

## 3. La propuesta: «Mi cartera»

Una pantalla del barbero, **`/mi-cartera`**, en su menú junto a «Mi pago». Responde en este orden:

1. **Mi estado hoy** — una sola etiqueta con su porqué (§4).
2. **Lo que toca hoy** — 1 a 3 acciones concretas con sus clientes, sacadas de Seguimiento (§6).
3. **Mi ciclo** — su `JourneyLoop`: sus clientes por etapa (nuevo con él → retenido → recurrente → VIP) y abajo los
   suyos que se alejan, se pierden y vuelven.
4. **Mi scorecard** — la fidelidad de su cartera (§5).
5. **Mis logros** — los hitos del ciclo, sin ranking contra compañeros (§7).

Se ve igual para comisión y renta. Al de renta, además, cada cifra puede llevar su valor en dinero (es su negocio);
al de comisión, no (decisión 2).

El dueño ve **la misma pantalla de cualquier barbero** desde el panel del barbero en Retención («Ver como lo ve él»),
para que la conversación con él sea sobre lo mismo.

## 4. El estado del barbero

Tres estados que se ganan con datos que ya calcula el motor. Un barbero está en uno solo; si cumple varios, gana el
que pide moverse primero (atención > mejora > demanda). Sin datos suficientes, no lleva estado.

| Estado | Cuándo (propuesta) | Qué le dice |
|---|---|---|
| **Necesita atención** | Se le aleja o se le pierde más del 30 % de su cartera, **o** se le fue con otro más del 20 % (`SWITCH_WARN_SHARE`) | «Se te están yendo clientes: aquí están y qué hacer con cada uno» |
| **Puede mejorar** | Su «volvieron con él» queda 10 puntos o más por debajo del de la barbería (hoy `BARBER_GAP_POINTS` = 20 en Retención) | «De tus nuevos, vuelve el X %; en la barbería, el Y %» |
| **En demanda** | Lo piden por nombre en más de la mitad de sus citas **y** su agenda va llena (ocupación alta) **y** ganó clientes en el periodo | «Te piden por nombre: tu agenda es tuya» |
| Sin etiqueta | Lo demás | Solo las cifras |

- Mínimo de datos: 5 clientes ganados o 5 nuevos maduros; con menos, «Aún aprendiendo tu cartera».
- Lo calcula el motor (`barberStateOf`), igual para el dueño y el barbero, así los dos leen lo mismo.
- **El estado del barbero no sale a otros barberos.** Al dueño le sirve para la conversación; al barbero, para saber
  qué hacer.

## 5. El scorecard de fidelidad

De sus clientes nuevos maduros (primera visita con él hace 90 a 180 días, la cohorte madura que ya usa Retención),
a dónde volvieron en sus primeros 90 días. Es `returnedToOf` del motor, ya calculado:

| Volvieron | Qué dice del barbero |
|---|---|
| **Con él, pidiéndolo** | Se ganó al cliente |
| **Con él, sin pedirlo** | Le fue bien, aún no es «suyo» |
| **Con otro barbero** | Volvió a la barbería, no a él |
| **No volvieron** | Se perdió la primera impresión |

Al lado, contra la barbería (la misma cifra de toda la tienda), y abajo:

- **Clientes suyos**: ganados (3 visitas pidiéndolo), con la tendencia mes a mes.
- **Se fueron con otro / llegaron de otro** (Fase 8), con nombres.
- **Siguen viniendo**: qué parte de los suyos va a su ritmo.

Cada cifra se abre a las personas detrás, como en Retención.

## 6. Reglas automáticas para el barbero

El mismo motor de Seguimiento (Fase 4), con el barbero como destinatario de un aviso en vez del cliente:

| Cuándo | Qué le llega al barbero |
|---|---|
| Un cliente suyo pasa a «Tarde» | «Juan va 5 días tarde. ¿Le escribes tú?» (si la regla del dueño deja que el barbero escriba) o «La barbería le escribirá mañana» |
| Un cliente nuevo con él no volvió en 30 días | «Tu primera visita con Pedro fue hace un mes»: un recordatorio de lo que se hizo (su fórmula) para la próxima |
| Un cliente suyo se fue con otro | Aviso discreto, sin nombre del otro barbero (decisión 4) |
| Llega a un hito del ciclo | «Carlos ya es VIP contigo» (§7) |

Y el **resultado**, como pidió Gilbert: en «Lo que toca hoy» y en Seguimiento, qué volvió después de lo que se hizo,
con lo que dejó. Así el barbero ve el valor de su acción, no solo la tarea.

Las reglas las define el dueño en Configuración (con las de Seguimiento). El barbero solo puede apagar los avisos
para sí.

## 7. El juego: logros del ciclo, no ranking

Gilbert pidió *gamification*. La propuesta es premiar **el avance de sus clientes en el ciclo**, no compararlo con
sus compañeros (un ranking empuja a robarse clientes, justo lo que mide la Fase 8):

- **Hitos por cliente**: «Pedro volvió a la 2.ª», «Ana ya es recurrente», «Luis ya es VIP contigo», «Recuperaste a
  Carlos». Se ven en «Mis logros» y como aviso.
- **Racha de cartera**: semanas seguidas sin perder un cliente suyo.
- **Su propia marca**: «Tu mejor mes de clientes ganados», contra sí mismo.
- Sin tabla de posiciones entre barberos (decisión 3).

## 8. Qué hay que construir

| Pieza | Dónde | Notas |
|---|---|---|
| `barberStateOf` y los umbrales | `src/features/customers/engine/` | Puro y probado, como `barberSwitchOf` |
| Endpoint `GET /customers-v2/me/portfolio` | Mock + `API_CONTRACT.md` | Lo de Retención recortado a su `memberId`; **el recorte en el servidor** |
| Pantalla `/mi-cartera` | `src/features/barber/` | Con `JourneyLoop` (ya existe), `MetricCard`, `CompositionDonut` para el scorecard |
| «Ver como lo ve él» | Panel del barbero en Retención | Abre `/mi-cartera?barbero=` para dueño y administrador |
| Avisos al barbero | Centro de avisos + reglas de Seguimiento | Requiere la decisión 1 |
| Hitos | Motor (`journeyOf` ya da los hitos del cliente) | Filtrados a sus clientes |

**Riesgo conocido**: la sesión aún no trae `memberId` (se usa una persona de ejemplo por rol, `DEMO_MEMBER`). Para
que esto sea de verdad, el servidor tiene que saber quién es el barbero y recortar ahí, no en la pantalla
(investigación 14, «recorte en el servidor»).

## 9. Fases

1. **Scorecard y ciclo** (hecha el 2026-12-02: `/mi-cartera`, `src/features/barber/`, endpoint
   `/customers-v2/portfolio` recortado en el servidor, «Ver como lo ve él» en el panel del barbero de Retención; sin
   dinero mientras se decide la 2) — `/mi-cartera` con su `JourneyLoop`, el scorecard y «Ver como lo ve él». Sin estado ni
   avisos. Valida que el barbero entiende y cree las cifras.
2. **Estado** — `barberStateOf`, la etiqueta en su pantalla y en la cartera del dueño en Retención.
3. **Lo que toca hoy y avisos** — las reglas automáticas para el barbero y el resultado de cada acción.
4. **Logros** — hitos, racha y su propia marca.

## 10. Decisiones para Gilbert

1. **¿El barbero puede escribirle a sus clientes?** Hoy no (Seguimiento: «el barbero no escribe»). Si sí, los avisos
   de §6 le proponen el mensaje; si no, le dicen que la barbería lo hará.
2. **¿El barbero por comisión ve dinero en su cartera?** El de renta sí (es su negocio). Propuesta: el de comisión ve
   lo que vale su cartera al año, sin el detalle de cada cliente.
3. **¿Ranking entre barberos?** Propuesta: no; solo contra sí mismo y contra la barbería.
4. **¿El barbero sabe con quién se fue su cliente?** Propuesta: ve que se fue, no con quién. El dueño sí lo ve.
5. **Los umbrales del estado** (30 % alejándose, 20 % se fueron, 10 puntos por debajo, la mitad pidiéndolo): ¿los
   fija la barbería en Configuración o van fijos?
