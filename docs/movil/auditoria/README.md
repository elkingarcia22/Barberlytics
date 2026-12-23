# Auditoría de móvil · 22 dic 2026

Reglas: `docs/movil/REGLAS.md`. Cada frente lo lleva un chat y escribe **solo su archivo** aquí, para no pisarse.

| Frente | Archivo | Alcance |
|---|---|---|
| Cabecera, Clipper y acción principal | `cabecera.md` | Marco de la web chica, cabecera, pestañas y botón de la app |
| Espaciado y listas | `listas.md` | Margen, filas, bloques de lista y paneles |
| Campos y selección | `campos.md` | Fichas de ui, formularios, selección y fechas |
| Hojas y navegación | `hojas.md` | Overlays, avisos, navegación y todas las ventanas del producto |
| Datos y contenido | `datos.md` | Datos, gráficas, bloques, layout, media, subida, IA y atmósfera |
| Agenda | `agenda.md` | Calendario y piezas de agenda |
| Pantallas de clientes | `pantallas-clientes.md` | Clientes, Fidelización, Métricas |
| Pantallas de operación | `pantallas-operacion.md` | Caja, Servicios, Productos, Gastos, Nómina, Equipo, Configuración |

Cada archivo lleva una fila por pieza o pantalla: `| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |`,
con estado «hecho», «no hacía falta» o «pendiente: por qué». Sin filas vacías.

## Punto de partida a 375 px

- Cabecera de la web: menú, título cortado («Ca…»), búsqueda, comentarios, avisos y cuenta.
- Calendario: 159 controles, 28 en los primeros 220 px, en cuatro filas.
- Clipper: botón en la página en Configuración, Ausencias, Horas de trabajo y Crear barbero; en las demás no está. En la app,
  `AgentButton` existe y ninguna pantalla lo usa.
- Listas de la app: Clientes a sangre, Caja con margen de 16, Cuenta con 24. En la web, cada fila es una tarjeta suelta.
- Clientes › Métricas y Fidelización › Métricas: tres y cuatro selectores apilados antes del primer dato.
- Horas de trabajo: tabla de columnas que se corta a la derecha. Ausencias: el filtro de estado se sale del margen.
- Descripciones de página cortadas con «…» en casi todos los módulos.
