# Vaho en móvil: plan de trabajo

21 dic 2026. Sigue a `docs/MOVIL_INVESTIGACION.md` (qué tecnología y por qué). Este documento dice
**cómo se hace**: por partes, cada pieza investigada antes de construirla y aprobada antes de pasar a
la siguiente.

## La idea en cuatro frases

1. **Primero se mira todo de una pasada, luego se profundiza.** Las 256 piezas se clasifican en una
   matriz antes de investigar ninguna a fondo; así se sabe el tamaño real del trabajo y el orden.
2. **Se trabaja por olas, no por familias.** Cada ola es un grupo de piezas que dependen unas de otras
   (no se puede hacer una lista con filas deslizables sin tener antes la hoja de acciones).
3. **Cada pieza pasa por el mismo protocolo:** investigar → proponer → aprobar → construir → probar en
   iOS y Android → documentar. Nada se construye sin que tú hayas visto la propuesta.
4. **Pronto, una pantalla real.** Después de las piezas base se arma una pantalla de producto entera
   para comprobar que el sistema funciona junto, antes de escalarlo a las 256.

## El protocolo de cada pieza

Cada componente tiene su ficha de investigación en `docs/movil/piezas/<id>.md`, con estas diez partes.
Es lo que hace que el trabajo sea cuidadoso y no una traducción de web a móvil.

| # | Parte | Qué se responde | De dónde sale |
|---|---|---|---|
| 1 | **Uso real** | ¿Dónde se usa hoy en el producto, con qué props, cuántas veces? | CodeGraph y `ai-tools/CODEMAP.md` (quién la llama) |
| 2 | **Tarea en el teléfono** | ¿Qué hace la persona con esto en el teléfono, de pie, con una mano, en la barbería? | La app elegida (barbero, dueño o cliente) |
| 3 | **Lo que dice cada sistema** | Cómo resuelven Apple (HIG) y Google (Material 3) esta misma necesidad | Las guías oficiales |
| 4 | **Referentes** | Cómo lo hacen 3–5 apps buenas: del sector (Fresha, Booksy, Square Appointments, Vagaro) y de fuera (Calendario de Apple, Google Calendar, Things, Linear, Revolut…) | Capturas de las apps en iOS y Android |
| 5 | **Decisión de clase** | ¿Igual, se transforma, nativa del sistema o solo una plataforma? Y por qué | Lo anterior |
| 6 | **API móvil** | Props iguales a web, props que cambian, props nuevas; qué no tiene sentido en móvil | El contrato de web |
| 7 | **Estados** | Vacío, carga (skeleton), error, sin conexión, teclado abierto, letra grande del sistema, modo oscuro, pantalla pequeña (SE) y tablet | Lista fija, se revisan todos |
| 8 | **Accesibilidad** | Qué lee VoiceOver y TalkBack, orden del foco, blanco táctil (44 pt / 48 dp), contraste, reducir movimiento | Lista fija |
| 9 | **Tacto** | Gestos (y su alternativa visible), háptico (cuál y cuándo), animación (qué se mueve y cuánto dura) | Tokens de motion y hápticos |
| 10 | **Diferencias iOS / Android** | Solo donde de verdad difieren; si no, «igual en los dos» | 3 y 4 |

Al final de la ficha: **propuesta** (boceto o prototipo vivo) y **preguntas abiertas** para ti.

### Cuándo una pieza está terminada

- [ ] Ficha de investigación aprobada por ti.
- [ ] Construida en `packages/native`, con tokens (ningún color, radio ni espacio suelto).
- [ ] Probada en simulador de iPhone y emulador de Android, claro y oscuro, letra grande y pantalla pequeña.
- [ ] Prueba con Testing Library; si es interactiva, un flujo en Maestro.
- [ ] VoiceOver y TalkBack recorridos a mano.
- [ ] Pestaña Móvil de su ficha en la doc, con capturas de iOS y Android.
- [ ] `npm run catalog`, `npm run check` y la verificación del paquete móvil en verde.
- [ ] En `main` y subida.

## Las fases

### Fase 0 · Preparar el terreno (1 semana)

No se escribe ningún componente todavía.

- **Herramientas:** instalar Xcode (simulador de iPhone) y Android Studio (emulador). Hoy esta máquina
  no tiene ninguno de los dos. Mientras tanto se puede probar en tu teléfono con una *development
  build* de Expo. Comprobar que la versión de Node cumple la del SDK de Expo vigente.
- **Fijar versiones:** SDK de Expo, NativeWind, rn-primitives, Expo UI, Reanimated. Leer las notas de
  cada una; Expo UI y Native Tabs cambiaron de import entre SDK 54 y 58.
- **Monorepo:** crear `packages/` y `apps/` sin mover la web de sitio. La web debe seguir en verde.
- **Decisiones tuyas** (abajo): qué app va primero, paridad o subconjunto.

**Sale:** una app vacía que abre en iPhone y Android, y la web intacta.

### Fase 1 · La matriz de paridad (1 semana)

Una pasada por las 256 piezas, sin investigar a fondo. Para cada una:

| id | familia | clase propuesta | ¿la necesita la primera app? | depende de | esfuerzo (S/M/L) | ola |
|---|---|---|---|---|---|---|

- Se genera desde `ai-tools/catalog.json` (no a mano) y se completa pieza por pieza.
- Las de atmósfera, comentarios y doc se marcan aparte: muchas serán «solo web» o «después».
- Se suma la lista de **piezas nuevas solo móvil** (hoja inferior, deslizar fila, etc.).

**Sale:** `docs/movil/MATRIZ.md` y la página «Paridad» en la doc. **Aquí revisas tú** la
clasificación entera antes de seguir: es la decisión que más trabajo ahorra o cuesta.

### Fase 2 · Fundamentos compartidos (2 semanas)

Lo que no es pantalla, en paquetes que usan las dos plataformas:

| Pieza | Trabajo | Cuidado |
|---|---|---|
| Tokens | `tokens.css` → JSON (formato DTCG) que genera el CSS de hoy **idéntico** y el tema móvil | Prueba que compara el CSS generado con el actual: cero diferencias |
| Temas | `buildTokens`, presets y «Personalizado» a `packages/themes`; salida para NativeWind | Los 10 presets se ven iguales en web y en móvil (captura lado a lado) |
| Tipografía | Las cinco parejas de Personalización como fuentes de la app; escala que respeta la letra grande del sistema | Cifras tabulares igual que en web |
| Iconos | Registro concepto → Hugeicons compartido; paquete de React Native | Mismo icono para el mismo concepto en las dos |
| Motion y hápticos | Tokens de duración y curva para Reanimated; tokens nuevos de háptico (éxito, aviso, error, selección) | Reducir movimiento del sistema apaga lo mismo que `motion-reduce:` |
| Núcleo | Zod, cliente de API, query, i18n, voz, `lib` sin DOM a `packages/core` | Los 6 archivos que tocan `window`/`localStorage` pasan por un adaptador |
| Datos de demo | MSW en modo React Native con el mismo seed | La app de demo enseña la misma barbería que la web |

Investigación aparte en esta fase: **Fundamentos › Móvil** (blancos táctiles, zona del pulgar, áreas
seguras, navegación, gestos, teclado, permisos, sin conexión). Es la página que toda pieza cita.

**Sale:** una pantalla de prueba en el teléfono con el tema, las letras y los iconos de Vaho, y la
página de Fundamentos › Móvil en la doc.

### Fase 3 · La doc preparada para dos plataformas (1 semana)

Antes de la primera pieza, para que cada una nazca documentada:

- `DocEntry` gana `platforms` y `mobile` (boceto en la investigación).
- Pestañas **Web · Móvil** en la ficha; selector de plataforma en la cabecera (en la URL).
- Estado por plataforma junto al nombre.
- La app `native-demo`: cada ficha abrible en el teléfono por QR.
- El catálogo, el MCP (`buscar_piezas` con plataforma) y `npm run check` aprenden de móvil.

**Sale:** una ficha de prueba (Botón) con su pestaña Móvil completa, de punta a punta.

### Fase 4 · Olas de componentes

Cada ola sigue el mismo ciclo, en este orden:

1. **Investigación** de todas sus piezas (las fichas de 10 partes). Se puede repartir: un agente
   investiga cada pieza en paralelo y yo reviso y unifico.
2. **Revisión contigo:** un documento por ola con las propuestas y las preguntas abiertas.
3. **Construcción** de lo aprobado.
4. **Prueba** en iOS y Android, con la lista de «terminada».
5. **Doc y a `main`.**

| Ola | Piezas | Por qué en este orden |
|---|---|---|
| **A · Esqueleto** | Pestañas de abajo, pila de pantallas, cabecera de pantalla (título grande que se pliega), hoja inferior con alturas, alerta nativa, hoja de acciones, área segura, teclado | Todo lo demás vive dentro de esto |
| **B · Primitivos** | Botón, texto, heading, icono, badge, status-badge, avatar, chip, tag, separador, skeleton, spinner, progreso, aviso (toast) con háptico | Las piezas «igual»: rápidas y ponen a prueba los tokens |
| **C · Formularios** | Campo, input, textarea, número, teléfono, OTP, checkbox, radio, interruptor, control segmentado, selects (pantalla de selección), color | Se escribe distinto con el teclado del teléfono |
| **D · Listas** | `list-item`, fila deslizable, deslizar para actualizar, carga al llegar al final, menú de fila (pulsación larga), filtros en hoja, búsqueda, estado vacío | Es la forma en que móvil reemplaza a las tablas |
| **⭐ Pantalla piloto** | Una pantalla real de la primera app (por ejemplo, «mi día» del barbero: citas de hoy, abrir una, marcarla) | Comprueba que A–D funcionan juntas. Lo que falle aquí se corrige antes de seguir |
| **E · Fechas y agenda** | Fecha, hora, rango (nativos), `day-strip`, `period-navigator`, franjas de hora, la agenda del día por barbero | La pieza más difícil del producto: la investigación más larga |
| **F · Datos y gráficas** | KPI, tarjeta de métrica, gráficas (Victory Native/Skia), anillo de progreso, línea de tiempo | «Las gráficas abren cajón»: aquí, hoja |
| **G · Paneles y bloques** | Panel de la cita, ficha del cliente, formulario largo como pantalla, `panel-card`, `panel-field`, `inline-list`, barra de acciones | Los bloques del producto, hechos de las olas anteriores |
| **H · IA y chat** | Clipper, compositor del chat, voz, tarjetas de acción, estado «pensando» | Teclado, dictado y voz del sistema |
| **I · Solo móvil** | Notificaciones, biometría, sin conexión, atajos del icono, cámara, widgets y Live Activities (módulos Swift/Kotlin) | Lo que hace que se sienta del teléfono |
| **J · Atmósfera** | Grano, halo, vapor, marca en Skia; vidrio del sistema en iOS 26 | Al final y con medida: es fondo |

### Fase 5 · La primera app

Con las olas A–G hechas ya se pueden construir las pantallas de la app elegida. Cada pantalla sigue la
receta de `nueva-pantalla` adaptada a móvil, y lo que falte se vuelve pieza del sistema, no código
suelto en la pantalla.

## Cómo se ve el avance

- **Página «Paridad»** en la doc: cada pieza con su estado web/móvil. Es el tablero del proyecto.
- **Un documento por ola** en `docs/movil/`: propuesta, decisiones tuyas, lo que quedó fuera.
- **Una nota en `visual.history`** de cada ficha cuando gana su versión móvil (sale en «Cambios»).

## Tamaño, sin promesas

Las olas A–D más la pantalla piloto son unas 50–60 piezas. Ese tramo es el que más enseña: después de
la piloto se estima el resto con datos reales y no a ojo. La matriz de la fase 1 da la primera
estimación seria.

## Lo que necesito de ti para empezar

1. **Qué app va primero:** la del barbero, la del dueño o la del cliente. Define la «tarea en el
   teléfono» de cada pieza y cuál es la pantalla piloto. Las fases 0–3 se pueden hacer sin esta decisión.
2. **Paridad o subconjunto.** Propuesta: subconjunto, con la matriz diciendo qué no va y por qué.
3. **Instalar Xcode y Android Studio** en esta máquina (o decidir probar solo en tu teléfono al
   principio).
4. **Cómo quieres revisar:** propuesta: un documento por ola con bocetos, y tú apruebas o corriges
   antes de construir.
