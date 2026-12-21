# Voz y tono de Barberlytics

> Investigación y propuesta del 2026-12-21. **Estado: aprobada y construida el 2026-12-21** (en `main`).
> Lo hecho y lo pendiente está en §6, «Estado del trabajo».

Barberlytics existe para que las barberías y sus barberos crezcan, y para que ese crecimiento se vea
en números. La voz tiene que servir a eso: que quien lee una acción, un aviso o una respuesta de
Clipper sienta que le habla siempre la misma persona, alguien que conoce el oficio, que está de su
lado y que le dice lo siguiente que conviene hacer.

---

## 1. Lo que hacen otros

### Sistemas de contenido

| Fuente | Qué tomamos |
|---|---|
| [Mailchimp](https://styleguide.mailchimp.com/voice-and-tone/) | La voz no cambia; el tono se ajusta a cómo llega quien lee. Rasgos con «es / no es». Humor seco y solo si no hay duda: ante la duda, serio. |
| [Shopify Polaris](https://shopify.dev/docs/apps/design/content/voice-and-tone) ([errores](https://polaris.shopify.com/content/error-messages)) | *Merchant-first*: en la tarea diaria, estorbar lo menos posible. El éxito rutinario se confirma sin celebrar. Errores sin «inválido» ni códigos: qué pasó y cómo se arregla. Botón = verbo + sustantivo, **un solo término por acción en toda la app**. El rojo, solo cuando hay dinero o acceso en riesgo. |
| [Atlassian](https://atlassian.design/foundations/content/voice-tone) | Tres principios con «significa / no significa». Antes de escribir: ¿cómo se siente y en qué punto está? En error o bloqueo, práctico y sin humor; el guiño solo cuando hay orgullo o alivio, y sin repetirlo. |
| [GOV.UK](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/) | Frases de 25 palabras como máximo; palabras cortas y comunes; desconfiar de los sustantivos en -ción; voz activa; «debes» para lo legal, «necesitas» para lo administrativo, «puedes» para lo opcional. |
| [Intuit](https://contentdesign.intuit.com/voice-and-tone/) | Tono por urgencia (baja, media, alta). En dinero, funcional y específico («2 facturas vencidas hace 13 días»); celebrar solo si la noticia es buena. Cada acción dice qué pasa después. Nada de «Tenemos noticias». |

### El sector

- **Booksy** ([barberos](https://biz.booksy.com/es-us/lp/barberos), [inasistencias](https://biz.booksy.com/es-es/funcionalidades/proteccion-contra-ausencias), [plantillas](https://biz.booksy.com/es-es/blog/plantillas-gratuitas-de-confirmacion-y-recordatorio-de-citas)): tutea, habla del oficio, pone al barbero al mando («Tu silla, tus reglas»). Plantilla de barbería sin emoji: datos exactos + «¡Te esperamos!».
- **Fresha** ([inasistencias](https://www.fresha.com/blog/never-have-a-no-show-at-your-salon-or-spa-again-with-fresha), [mensajes automáticos](https://www.fresha.com/help-center/knowledge-base/marketing/103992-types-of-automated-messages)): la inasistencia es un costo del negocio, no una falta moral; el dueño puede perdonar el cargo. Su catálogo de mensajes sirve de lista de chequeo.
- **Square** ([confirmaciones](https://squareup.com/help/us/es/article/6729-customer-confirmations-with-square-appointments)): tutea en su ayuda en español y da textos de política listos para copiar.
- **Squire** ([qué decir tras una inasistencia](https://getsquire.com/business-edge/what-to-say-when-a-client-no-shows)): primer mensaje cálido enseguida (lo grosero es el silencio) y un segundo, más suave, a los 3–5 días.

**Patrón:** tú, frases cortas, el dueño pone las reglas y la plataforma se encarga. Con quien
reserva, datos exactos (servicio, barbero, día y hora) y el enlace para cambiar la cita.

### Público hispanohablante (Colombia)

- **Tú.** Nequi, Bancolombia, Platzi, Booksy y Square tutean en Colombia. En la barbería el
  «usted» también es trato de confianza, pero en la interfaz el estándar digital es el tú.
- **Género.** La [guía de la ONU](https://www.un.org/es/gender-inclusive-language/) recomienda
  colectivos y reformular («la clientela», «quien atiende»); @, x y e no son normativas.
- **Cifras.** `Intl` con `es-CO` da «$ 45.000» y «3:30 p. m.»: se sigue Intl, sin decimales en COP,
  días y meses en minúscula.
- **Público mayormente masculino.** Funciona el registro de Booksy: oficio, seguridad y control.
  Sin diminutivos («ratico», «cortecito»), sin exclamaciones en serie, sin emojis en SMS.

### De la guía a reglas que una IA aplica

- **Prompt de sistema** ([Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/multishot-prompting)):
  rasgos «es / no es», matriz de tono, reglas mecánicas con su porqué, glosario, 3–5 pares
  antes/después por momento en `<examples>` y un autochequeo al final. Decir qué hacer, no solo qué evitar.
- **Linters:** [Vale](https://docs.vale.sh/checks/substitution) separa *substitution* (un mapa
  malo → bueno: el glosario) de [*existence*](https://docs.vale.sh/checks/existence) (lo prohibido).
  alex y write-good solo sirven en inglés. Aquí, una sola lista alimenta el check, el prompt y el MCP.
- **Medición:** finalización por flujo junto al tiempo y los errores; tickets por pantalla; en A/B,
  el mismo criterio de éxito en las dos variantes. Polaris e Intuit no publican el impacto de su escritura.

---

## 2. Cómo habla hoy la plataforma

Fuentes revisadas: el catálogo de la app (`src/app/i18n/**/es.ts`, ~6.200 cadenas), el del sistema
(`src/i18n/messages/es.ts`), los errores base (`src/lib/api/errors.ts`), los toasts
(`toast(…)`, `toastError`), los estados vacíos, las confirmaciones y Clipper (`src/lib/chat/`).

### Lo que ya está bien (y hay que conservar)

- **Tú, sin excepción.** No aparece «usted», «Ingrese» ni «Haga clic» en ninguna cadena. Es la base.
- **Errores con «No pudimos…».** La mayoría de los errores de pantalla ya asumen la culpa y dicen qué
  hacer: «No pudimos usar esa imagen. Prueba con otra foto.»
- **Vacíos que explican.** «Aún no hay movimientos: las ventas, entradas y conteos aparecerán aquí.»
- **Confirmaciones con nombre.** «¿Borrar a {name} del equipo?» y, debajo, lo que se pierde.
- **Clipper honesto.** «Aún no sé responder eso con certeza y prefiero no inventar.» Es el mejor
  texto de la plataforma: cálido, claro y en primera persona.
- **Sin «exitosamente», sin «Ups».** Ninguna cadena los usa.

### Dónde se rompe la voz

| # | Problema | Ejemplos reales | Por qué importa |
|---|---|---|---|
| 1 | **Clipper habla de otro producto.** El backend de demostración responde sobre «Ventas Bogotá», «evaluaciones vencidas», «señales de rotación» y «plan de feedback para líderes». | `src/lib/chat/demoBackend.ts` | Es la voz más personal de la plataforma y suena a un software de recursos humanos. Rompe la promesa de «alguien que conoce mi barbería». |
| 2 | **Los errores base hablan como máquina.** | «Conflicto», «Datos inválidos», «Error del servidor», «Respuesta inesperada», «Demasiadas solicitudes», «No encontrado» (`errors.ts`) | Son los títulos que más se ven (todo `toastError` pasa por ahí) y contradicen la regla que la propia doc enseña en Idioma › Redacción. |
| 3 | **Dos verbos para lo mismo.** | «¿Borrar…?» (32) y «¿Eliminar…?» (14); «Reintentar» (4) frente a «Inténtalo de nuevo» (3) e «Inténtalo otra vez» (1) | Quien usa la app no sabe si «eliminar» es más grave que «borrar». |
| 4 | **Dos palabras para el mismo lugar.** | «sucursal» (53) y «sede» (23), a veces en la misma pantalla | El dueño de tres locales tiene que traducir. |
| 5 | **Anglicismos sueltos.** | «Enviar feedback», «Adjuntos de tu feedback», «Link» (junto a «Enlace de pago»), «Ticket promedio» | No es grave en Colombia, pero la plataforma no decide: dice «Enlace» y «Link», «comentario» y «feedback». |
| 6 | **Éxitos mudos o eufóricos, sin término medio.** | «Creado», «Enviado», «Listo» a secas, junto a «¡Listo!», «¡Meta cumplida!», «¡Tarjeta enviada!» | Unos parecen un log; los otros, una fiesta. No hay una regla de cuándo se celebra. |
| 7 | **Éxitos que no dicen a quién ni qué sigue.** | «Recordatorio enviado» y, en otro sitio, «Recordatorio enviado a Carlos Rojas»; «Cita agendada» | El segundo es mejor. Falta el remate que lleva al crecimiento: «…Le llega a las 9:00». |
| 8 | **Género por defecto en terceros.** | «Llámalo o revisa su número» (4 veces, sin «Llámala»), «pídele al dueño» | El 90 % de la clientela es de hombres, pero cuando se sabe quién es, se usa el nombre: «Llama a {client}». |
| 9 | **Tecnicismos de producto.** | «Seguimiento mensual» como traducción de *check-in*; «Eliminar mi usuario» (la persona no es un «usuario») | La plataforma se nombra a sí misma, en vez de nombrar lo que hace el barbero. |
| 10 | **Frases largas donde se lee entre cortes.** | 613 cadenas pasan de 60 caracteres; varias ayudas encadenan tres ideas con «:» y «;» | El barbero lee con las manos ocupadas. Una idea por frase. |

---

## 3. Propuesta

### 3.1 La personalidad: un colega de oficio que lleva bien las cuentas

Una sola voz para todo: la de Barberlytics. Clipper es esa misma voz cuando habla en primera persona.
Cuatro rasgos:

| Rasgo | Es | No es |
|---|---|---|
| **Del oficio** | Habla como un barbero con años de silla que también lleva el negocio. Dice «cita», «silla», «corte», «propina», «turno». Tutea, de igual a igual. | Compinche ni de barrio: nada de «parce», «bro», «crack», «máquina». Tampoco un consultor que dice «optimizar el *funnel*». |
| **Claro como una cuenta** | Da la cifra exacta y de dónde sale. Dice lo malo sin rodeos y lo bueno sin inflarlo. | Frío ni contable. No esconde una mala semana ni la adorna. |
| **Siempre un paso adelante** | Cada aviso termina en lo siguiente que conviene hacer. Celebra los logros con la cifra que los prueba. | Motivación de póster («¡Eres increíble!»), presión ni culpa («Estás perdiendo clientes»). |
| **Breve, que hay gente en la silla** | Una idea por frase, el verbo primero, lo importante al principio. | Seco ni robótico: «Creado» no es una frase. |

**Prueba rápida:** ¿lo diría así un buen administrador de barbería, de pie junto a la caja, a un
barbero que está atendiendo? Si suena a banco, a app de citas médicas o a vendedor, no es la voz.

### 3.2 Mapa de tono por momento

La voz no cambia; el tono sube o baja según cómo llega quien lee. Tres perillas: **calidez**,
**energía** y **detalle**.

| Momento | Cómo llega quien lee | Tono | Fórmula | Hoy → Propuesta |
|---|---|---|---|---|
| **Éxito rutinario** | Atendiendo, con prisa | Calidez media, energía baja, detalle mínimo | Qué quedó + con quién. Sin «¡!». | «Cita agendada» → «Cita de Carlos agendada para las 3:30 p. m.» |
| **Error** | Frustrado, con el cliente al frente | Calidez alta, energía baja, detalle útil | Qué no pasó + por qué si se sabe + qué hacer. Culpa nuestra («No pudimos»), nunca suya. | «Conflicto · Alguien más cambió este dato.» → «Alguien cambió esta cita hace un momento · Recarga para ver la última versión.» |
| **Espera** | Mirando la pantalla | Neutral | Qué está pasando, en gerundio, con «…». Si tarda, cuánto falta. | «Exportando reporte…» (bien) · «Calculando…» → «Calculando a quién le llega…» |
| **Dinero** | Atento, desconfiado | Calidez baja, detalle alto | Cifra exacta, formato del país, de dónde sale. Nunca redondear ni adornar. | «Cobro registrado» → «Cobro de $ 45.000 registrado · Efectivo» |
| **Cliente que no vino** | Molesto (perdió el turno) | Calidez media, energía media | Sin juzgar al cliente ni al barbero. El hecho + qué hacer para la próxima. | «Hubo {n} citas a las que no vino nadie: confirma a tiempo las de riesgo alto.» → «{n} clientes no vinieron esta semana. Confirmar las citas con riesgo un día antes ayuda a que no se repita.» |
| **Logro del barbero** | Orgulloso | Calidez alta, energía alta (el único con «¡!») | La cifra que lo prueba + lo que significa. Una exclamación, no tres. | «¡Meta cumplida!» → «¡Meta cumplida! 120 servicios este mes, 14 más que en noviembre.» |
| **Clipper (IA)** | Curioso o con una duda | Calidez alta, primera persona | «Yo» para Clipper; dice de dónde sale cada dato; propone, no impone; admite lo que no sabe. | Demo de RR. HH. → «Esta semana vinieron 38 clientes nuevos; 9 ya reservaron la segunda visita. ¿Les preparo un mensaje a los otros 29?» |
| **Vacío** | Empezando, o sin datos | Calidez alta, energía media | Por qué está vacío + qué lo llena + la acción. «Aún no», no «No hay». | «No hay datos para mostrar» → «Aún no hay citas este día · Cuando agendes una, aparece aquí.» |
| **Borrar** | Dudando | Neutral, preciso | Pregunta con el verbo y el nombre + qué se pierde + botón con el mismo verbo. | «¿Eliminar esta nota?» → «¿Borrar esta nota? · Se pierde lo que escribiste.» Botón: «Borrar nota» |
| **Cliente que reserva** | De paso, en el celular | Calidez alta, la voz de la barbería | Habla en nombre de la barbería («te esperamos»), no de Barberlytics. | «¡Listo, {name}! Tu cita está confirmada» (bien) |

### 3.3 Reglas de gramática

1. **Tú, siempre.** Con dueños, barberos y clientes. Nunca «usted», «vos» ni voseo.
2. **Quién habla.** La plataforma usa «nosotros» solo para asumir un fallo («No pudimos guardar»).
   Clipper usa «yo». En la reserva, el «nosotros» es la barbería («Te esperamos»).
3. **Género.** A quien lee no se le marca género («Bienvenido» → «Te damos la bienvenida» o
   «Hola, {name}»). A un tercero se le nombra: «Llama a {client}», no «Llámalo». Los roles en
   etiquetas usan la forma de la RAE (el genérico): «Barberos», «Clientes». Nada de @, x, e ni barras.
4. **Cifras y dinero.** Siempre con `formatNumber` del idioma activo (`style: "currency"` para dinero): «$ 45.000»
   (COP sin decimales), «58 %» con espacio, cifras tabulares. Nunca un número escrito a mano en una
   frase con formato propio. Los números se escriben con cifra, también del 1 al 9 («3 citas»).
5. **Fechas y horas.** Con `formatDate`/`formatRelativeTime`. Relativo hasta 6 días («mañana», «el
   jueves»); fecha corta desde ahí («23 dic»). Horas en 12 h con «a. m./p. m.» si así las da Intl.
6. **Botones.** Verbo en infinitivo + objeto, 24 caracteres como máximo (`boton-largo` ya lo
   vigila): «Agendar cita», «Enviar recordatorio». En una confirmación, el botón repite el verbo de
   la pregunta («Borrar nota»); nunca «Sí», «Aceptar» ni «OK».
7. **Títulos y etiquetas.** Mayúscula solo al inicio («Ticket promedio», no «Ticket Promedio»). Sin
   punto final en títulos, botones ni etiquetas; con punto en las frases de ayuda.
8. **Exclamaciones.** Solo en logros y en la bienvenida o el cierre de la reserva. Una por mensaje.
9. **Longitud.** Una idea por frase, 25 palabras como máximo (GOV.UK). Título de aviso: 40 caracteres. Descripción: 1 frase, 2 como
   mucho. Ayuda bajo un campo: 1 frase.
10. **Emojis.** No en la interfaz. En los mensajes que la barbería manda a sus clientes, los decide la
    barbería en su plantilla.

### 3.4 Vocabulario

**Una palabra para cada cosa** (la de la izquierda; las de la derecha se reemplazan):

| Usar | En vez de | Nota |
|---|---|---|
| Borrar | Eliminar, Suprimir | «Quitar» queda para sacar algo de una lista sin destruirlo; «Archivar», para ocultar sin borrar. |
| Sucursal | Sede, Local, Tienda | Es la dominante y la del selector de la cabecera. Decidido en §5. |
| Cliente | Usuario, Consumidor, Paciente | «Usuario» no se usa nunca para personas. |
| Equipo / Barbero | Staff, Empleado, Recurso | «Profesional» solo si la barbería tiene otros oficios. |
| Cita | Reserva, Turno, Booking | «Reserva» es la acción del cliente («Reservar en línea»); lo que queda en la agenda es una cita. |
| No vino | No-show, Inasistencia (en botones y estados) | «Inasistencias» se admite en métricas y ajustes. |
| Comentarios | Feedback | |
| Enlace | Link | |
| Correo | Email, E-mail, Correo electrónico | «Correo electrónico» solo en la etiqueta de un formulario largo. |
| Inténtalo de nuevo | Reintentar, Inténtalo otra vez, Vuelve a intentarlo | En un botón: «Intentar de nuevo». |
| Guardar | Salvar, Aplicar (salvo filtros) | |
| Agendar | Crear cita, Programar, Bookear | |
| Promedio por visita | Ticket promedio | Decidido en §5. |

**Prohibidas en la interfaz:**

- Palabras de máquina: «error» (como título), «inválido», «fallo», «conflicto», «servidor»,
  «solicitud», «parámetro», «exitosamente», «correctamente», «procesando».
- Muletillas: «Ups», «Oops», «Vaya», «Por favor» (salvo con el cliente que reserva), «Simplemente»,
  «Solo tienes que», «Fácil».
- Jerga regional: «parce», «bro», «crack», «máquina», «chimba», «bacano».
- Presión y culpa: «Estás perdiendo», «No te lo pierdas», «Última oportunidad», «Deberías».
- En Clipper: «Como modelo de lenguaje», «Soy solo una IA», «¡Claro que sí!».

### 3.5 Cómo se mide si la voz ayuda a crecer

La voz es parte del producto; se mide como el producto. Por momento:

| Momento | Señal | Dónde ya existe o dónde se mide |
|---|---|---|
| Reserva en línea | Tasa de reservas terminadas; abandono por paso | Flujo de `/reservar` |
| Recordatorios y «no vino» | Inasistencias por semana antes y después del cambio de texto; respuestas a la confirmación | Métricas › Inasistencias |
| Mensajes a clientes | Tasa de respuesta y de vuelta en Seguimiento y campañas | Fidelización › Campañas |
| Errores | Reintentos que terminan bien; comentarios del botón de la cabecera que citan un error | `FeedbackDialog`, `toastError` |
| Clipper | Sugerencias aceptadas / vistas; votos «El tono no encaja» | `chat.feedback.tone` ya existe |
| Toda la app | % de cadenas que pasan `revisar_texto`; palabras vetadas en `npm run check` | Nuevo (ver §4) |

Las pruebas A/B se hacen en los textos que tocan dinero o vuelta del cliente (recordatorio,
mensaje de reactivación, cierre de la reserva), uno a la vez.

---

## 4. Construcción (después del visto bueno)

1. **Página en la doc: Fundamentos › Voz y tono**, junto a Idioma. Idioma se queda con la mecánica
   (`t()`, formatos, plurales); Voz y tono, con la personalidad, el mapa de tono, la gramática y el
   vocabulario, y un probador: escribe un texto, elige el momento y mira qué reglas rompe. La sección
   «Redacción» de Idioma enlaza a la nueva página.
2. **Archivo para la IA: `ai-tools/VOZ.md`**, generado por `npm run catalog` desde una sola fuente
   (`src/docs/voice/voice.ts`): un prompt de sistema corto, las reglas numeradas, 2–3 pares
   antes/después por momento y el vocabulario como lista. Se publica como `/vaho/voz.md` y entra en
   `llms.txt`.
3. **Herramienta del MCP: `revisar_texto`**: recibe un texto y el momento, devuelve las reglas que
   rompe (palabras vetadas, longitud, exclamaciones, «usted», género de terceros) y una sugerencia.
4. **Regla en `npm run check`: `palabra-vetada`**, al estilo de las reglas *substitution* de Vale:
   revisa los valores del catálogo `es` y avisa (no falla) con la palabra que toca usar.
5. **Reescritura por tandas**: primero `errors.ts`, confirmaciones y toasts; luego Clipper (demo de
   barbería); luego, módulo a módulo, con la regla en modo aviso hasta que el módulo quede limpio.

---

## 5. Decisiones del usuario (2026-12-21)

1. **«Sucursal»**, no «sede».
2. **«Promedio por visita»**, no «Ticket promedio»: la que mejor se entiende.
3. **En la reserva habla la barbería** («Te esperamos»), con las mismas reglas; Barberlytics no se nombra.

---

## 6. Estado del trabajo

En `main` desde el 2026-12-21 (ramas `claude/gracious-gauss-a83bf7` y `claude/voz-y-tono`).

### Hecho

- **Fuente única: `scripts/lib/voice.mjs`** (+ `voice.d.mts`). Rasgos, 11 momentos con antes y después,
  10 reglas de gramática, vocabulario (con la expresión que lo detecta), palabras vetadas,
  `reviewText(texto, { moment })`, `voicePrompt()` y `voiceMarkdown()`. `reviewText` no lee lo que va
  entre llaves (`{link}`, `{name}`) y avisa de «por favor» salvo en el momento `reserva`. Pruebas en
  `src/docs/pages/voice/voice.test.ts`.
- **`npm run catalog`** escribe `ai-tools/VOZ.md` (prompt de sistema incluido), la menciona en
  `CATALOG.md` y `llms.txt`; `scripts/lib/voice.mjs` entra en `CATALOG_SOURCES` (la huella).
- **Publicación:** `/vaho/voz.md` en `scripts/lib/vahoPublic.mjs`; la guía «Desde fuera»
  (`src/docs/pages/guides/trabajo/FromOutside.tsx`) lista `/vaho/voz.md` y `revisar_texto`.
- **MCP:** herramienta `revisar_texto` en `scripts/mcp-server.mjs` (texto + momento; sin texto
  devuelve el prompt). `vahoTools.test.ts` cuenta las cinco herramientas y prueba `revisar_texto`.
- **`npm run check`:** regla 12, `palabra-vetada` (siempre aviso) sobre los catálogos `es`. Los de
  `src/app/i18n/booking/` se revisan con el momento `reserva`. La expresión de archivos no alcanzaba
  `src/app/i18n/es.ts`, el catálogo más grande: se corrigió y salieron 56 avisos más, ya reescritos.
- **Página de la doc: Fundamentos › Voz y tono** (`/docs#/foundations/voice`, `VoicePage.tsx` +
  `pages/voice/`): rasgos, tono por momento con perillas, probador con `reviewText`, gramática,
  vocabulario, lo vetado y «Copiar para IA» con `voicePrompt()`. Idioma › Redacción enlaza a ella
  («Cómo suena»). Revisada en claro, oscuro y 375 px, sin scroll lateral.
- **Textos reescritos:** `src/lib/api/errors.ts`; en los catálogos `es`: sede → sucursal, Eliminar →
  Borrar, Reintentar → Intentar de nuevo, link → enlace, feedback → comentarios, No asistió → No vino,
  Ticket promedio → Promedio por visita, usuario → acceso o barbero, empleado → barbero, «inválido» en
  la importación de clientes, «Llámalo», «pídele al dueño» y «Bienvenido» reformulados. «Es la sucursal
  de tu reserva» pasó a «Ya es tu sucursal» (24 caracteres). Solo el español; el inglés no se tocó.
- **Clipper:** `src/lib/chat/demoBackend.ts` habla de barbería (clientes nuevos por barbero, los que no
  vinieron con lo que no se cobró, huecos del sábado y un mensaje en borrador con a quiénes y cuántos);
  su prueba exige que cada respuesta pase `reviewText`. La conversación de muestra de la doc del chat,
  sus sugerencias y sus chips también (`chatDocsData.ts`, `chatDocsHost.tsx`, `chat.tsx`).
- **`AILoader`:** los rótulos por defecto ya no dicen «Procesando información...» ni «Error en la
  generación» (anotado en su historial).
- **Toasts:** todos pasan por `t()`. Los de borrar e inactivar en Equipo, Niveles, Proveedores y Ajustes
  de nómina suman el nombre en la descripción; los demás ya lo traían.
- **Pruebas:** las 9 que fallaban leen los textos nuevos; `e2e/` no usaba ninguno de los cambiados.

### Pendiente

1. ~~«Solicitud» en Privacidad~~: resuelto como excepción con nombre (`VOICE_EXCEPTIONS`). Lo que sigue
   para hacer la voz más robusta está en `docs/VOZ_Y_TONO_ROBUSTEZ.md`.
2. **Otras fichas de IA con ejemplos de recursos humanos:** `ai-panel.tsx`, `chip.tsx` y
   `ai-insight-card.tsx` en `src/docs/registry/ai/` (rotación, «Ventas», participación).
3. ~~El inglés~~: desde el 2026-12-21 tiene voz propia con la misma personalidad (`voice.en.mjs`) y el
   catálogo en inglés la sigue (`docs/VOZ_Y_TONO_ROBUSTEZ.md` §7).
4. ~~Frases largas~~: desde el 2026-12-21 el check corre todas las reglas con el momento de la clave
   (`docs/VOZ_Y_TONO_ROBUSTEZ.md` §6).
