# Bloques de Calendario, Clientes y Fidelización

Revisión del 2026-12-18. Es la segunda parte de [PATRONES_MODULOS.md](PATRONES_MODULOS.md): allí se decidió
**cómo** se resuelve cada cosa; aquí, qué composiciones enteras se repetían en el código y merecen ser una
pieza de `@/components/blocks`. Un bloque entra si se repite tal cual en tres sitios o más, si tiene una
decisión dentro que nadie debería volver a tomar y si no sabe nada de barberías.

Leyenda: ✅ en el sistema y en uso · ⚠️ existía con variantes · 🛠 hecho a mano en cada módulo · 📦 ya estaba en
el sistema y creció.

## Resumen

| # | Bloque | Reemplaza | Dónde se usa | Estado |
|---|---|---|---|---|
| 1 | `ModuleShell` | 🛠 migas, título, pestañas y permiso, armados por módulo | Clientes, ficha del cliente, Fidelización, cada campaña | ✅ |
| 2 | `MetricRow` | 🛠 filas de `MetricCard`, cada una con sus columnas y su silueta | Clientes, Seguimiento, Retención, Métricas, Campañas | ✅ |
| 3 | `DashboardSection` + `DashboardGrid` | 🛠 tres copias de la sección; la rejilla de 12 escrita a mano | Retención, ficha, Métricas, Campañas | ✅ |
| 4 | `FormDrawer` | ⚠️ ocho cajones y modales con su pie, su envío y su bloqueo | Cliente, nota, fórmula, etiqueta, WhatsApp, actitud, revisar, responder | ✅ |
| 5 | `SettingsDrawer` + `SettingsIndex` | 🛠 dos cajones de ajustes con borrador | Configurar Seguimiento y Fidelización | ✅ |
| 6 | `TaskPanel` + `TaskCard` | 🛠 `SaleCard` y su cabecera, con el pie repetido | Crear cita, ventas, huecos, cobros, ausencias, horario, fila | ✅ |
| 7 | `PickerField` + `PickerList` | 🛠 listas de barbero, servicio y cliente en cada panel | Crear cita, ventas, ausencias, panel de la cita | ✅ |
| 8 | `ActionFooter` + `ActionMenu` | 🛠 tres menús de tres puntos distintos | Caso de Seguimiento, panel de la cita, `DetailDrawer` | ✅ |
| 9 | `DataListBlock` | 📦 crece con `noMatch`: los filtros no dejan nada y se quitan de un toque | Lista, Satisfacción, Seguimiento, Resultados, barberos | ✅ |
| 10 | `DetailDrawer` | 📦 su «⋮» es ahora `ActionMenu` | Todos los detalles de cifras y gráficas | ✅ |

Cada uno tiene su ficha completa en la documentación (`#/components/<id>`): tipos, anatomía, casos, estados,
escena, haz y evita, teclado y lista antes de entregar.

## Lo que decide cada bloque

- **`ModuleShell`.** Sin permiso se conserva el título y se dice por qué no se ve. Sin título solo salen las
  migas: es lo que se pinta mientras llega el nombre de una campaña.
- **`MetricRow`.** Las columnas salen de cuántas cifras hay. Una que no toca por permiso va en `false` y la
  fila se reacomoda. La misma lista sirve cargando y con datos.
- **`DashboardSection`.** No es una tarjeta: el borde es de las gráficas de dentro.
- **`FormDrawer`.** Solo envían el botón del pie y Enter. No se cierra mientras guarda. No cierra por su cuenta
  al enviar: si falla, lo escrito sigue ahí.
- **`SettingsDrawer`.** Un borrador y un guardado para todas las pestañas y páginas.
- **`TaskPanel`.** Un solo botón principal. Si falta algo, el botón dice qué.
- **`PickerField`.** Se elige en su sitio. Con candado no abre y dice por qué.
- **`ActionFooter`.** Quien lo usa ordena; el bloque decide qué se ve. Lo que no se deshace nunca queda al lado
  de la principal.

## Lo propio de cada módulo, que se queda en él

- `calendar/pickerOptions.tsx`: cómo se ve un servicio, un barbero o un cliente al elegirlo.
- `calendar/createAppointment/useCreateClosing.tsx`: el total y el texto del botón de «Crear cita».
- `customers2/Customers2Shell.tsx` y `LoyaltyShell`: las migas y pestañas de cada módulo, sobre `ModuleShell`.
- `marketing/CampaignTotalsRow`: las tres cifras que comparten la pestaña Campañas y cada campaña.

## Lo que se revisó y no es un bloque

| Candidato | Por qué no |
|---|---|
| Tarjeta con pestañas | Solo una página la usa |
| Tarjeta de siguiente acción | Dos usos y con reglas del negocio dentro |
| Lista que baja de nivel | Una pestaña de la ficha |
| Enviar a un contacto, resumen del pedido | Dependen de los tipos de la reserva. Se revisan cuando se toque ese módulo |
| Anterior y siguiente en el vistazo | Es un hueco de `DrawerShell`, no una composición |
| Seguimiento entero (por hacer y resultados) | Es un patrón; ya tiene su página |
| Pedir reseña, hilo de notas, redactar mensajes, asistente de campaña | Una sola pantalla cada uno |
| Ranking de un tablero | Ya es `BarList` |

## Qué queda

Los demás módulos (Equipo, Servicios, Productos, Gastos, Nómina, Transacciones, Configuración) siguen armando
estas composiciones a mano. Se migran cuando se trabaje en cada uno.
