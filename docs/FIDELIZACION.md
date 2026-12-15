# Fidelización: qué trajo cada visita y qué dejó cada momento

Decidido el 2026-12-10. Seguimiento es para **rescatar** (los que se están yendo). Fidelización es para lo que
hacemos **por gusto** y qué efecto tuvo: las campañas y los momentos de las reglas (cumpleaños, gracias por la
primera, aniversario, hito de visitas, se le vence, incumplido).

## Un toque y lo que trajo

Un *toque* es cualquier contacto que salió hacia un cliente: un seguimiento por su ritmo, un momento o una campaña
(`GET /customers-v2/:id/touches`). La regla (`src/features/customers2/touches.ts`, `broughtByOf`):

- Una visita que se **reservó** dentro de los 14 días de un toque la trajo ese toque (sin cita: cuenta la hora de llegada).
- Si hubo varios, gana el último antes de reservar. Cada toque trae a lo sumo una visita, la primera.
- Las canceladas no cuentan.

En la ficha, cada visita traída lleva su insignia («Por campaña», «Por su cumpleaños», «Por seguimiento») y su
detalle dice qué la trajo y con qué (cupón o acción). El historial filtra «Solo las que trajimos».

Las campañas de demostración sacan sus reservas de la misma agenda de cada cliente (`visitLedger`), así la pestaña
Campañas y la ficha cuentan lo mismo.

## Cada momento con su meta

«Volvió en 14 días» es la vara del rescate, no la de un momento. Cada momento se mide con la suya
(`MOMENT_GOALS`), desde el día del mensaje:

| Momento | Meta | Plazo |
|---|---|---|
| Cumpleaños | Que venga (y use el regalo) | 30 días |
| Se le vence | Que lo use antes de que se venza | 30 días |
| Gracias por la primera | Que haga su segunda visita | 60 días |
| Aniversario | Que siga viniendo | 90 días |
| Hito de visitas | Que siga viniendo | 90 días |
| Incumplido | Que venga y no vuelva a faltar | 90 días |

Se compara con los **apartados** del mismo momento (a quienes no se les escribió). Con menos de 8 apartados ya
medidos no se compara. Con 5 puntos o más de diferencia «Ayuda»; entre −5 y 5, «Vendrían igual».
`GET /customers-v2/follow-ups/moments` lo devuelve por momento, con cada acción probada.

En la demo, los momentos del último año se colocan en su fecha de verdad sobre la agenda de cada cliente y se
apartan algunos para medir (más entre los que no venían).

## Dónde se ve

- **Clientes › Fidelización** (antes Campañas, `/clientes/fidelizacion`): tres vistas.
  - **Campañas**: cada campaña, su progreso y «Lo que funcionó».
  - **Momentos**: cada momento con su meta, frente a los apartados.
  - **Todo junto** (`?seccion=todo`, `GET /customers-v2/touches/summary`): cuántas visitas trajo en el último año el
    seguimiento, los momentos y las campañas; qué etapa responde más; cuántos responden a promociones, con enlace a
    la lista filtrada.
- **Ficha › Visitas**: la insignia y «La trajo» en el detalle.
- **Ficha › Métricas › Lo que le mandamos y lo que hizo**: tres tarjetas (campañas, momentos, seguimiento) con cuántas
  lo trajeron de las que le llegaron en el último año, y si responde a promociones junto al título. Tocar una abre el
  cajón con cada toque y lo que hizo («Vino el…», «Aún en plazo», «No vino»), filtrado por esa clase; si lo trajo,
  tocarlo abre esa visita encima.
- **Lista › Filtros › Promociones** (`?promos=responde|ignora`; también en grupos y campañas): responde quien vino por
  alguna campaña o momento del último año; no responde quien recibió dos o más y ninguna lo trajo.

Las felicitaciones de cumpleaños y las gracias que manda Automatizaciones también dejan su toque (momento, sin
apartados) en cuanto salen.

## Pendiente

- «Lo que funcionó» de Campañas aún no suma los momentos.
- Las automatizaciones no apartan a nadie: su efecto solo se compara a través de las reglas.
