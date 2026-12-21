# Voz y tono: cómo hacerla más robusta

Investigación del 2026-12-21. Sigue a `docs/VOZ_Y_TONO.md` (la voz aprobada y lo construido). Aquí se
mide lo que tenemos contra cómo lo resuelven otros sistemas y se proponen fases.

**Estado (2026-12-21):** fase 1 entera, fase 2.1–2.2 y la voz en inglés (5.1) hechas y aplicadas a toda la
app (ver §6 y §7). Quedan la 2.3, la 3 (necesita el juego de oro etiquetado a mano), la 4 (personas) y 5.2–5.3.

## 1. Lo que tenemos hoy

Una fuente, `scripts/lib/voice.mjs`, y cuatro lugares que la leen: la página de la doc, `ai-tools/VOZ.md`
(publicado en `/vaho/voz.md`), la regla `palabra-vetada` de `npm run check` y la herramienta
`revisar_texto` del MCP. `reviewText()` revisa con expresiones regulares: vocabulario, palabras vetadas,
género, emojis, «por favor», exclamaciones por momento, frases de más de 25 palabras y reglas de botón.

**Dónde es frágil:**

| Hueco | Qué pasa hoy | Dato |
|---|---|---|
| El check no sabe el momento | Solo los catálogos de `booking/` llevan momento («reserva»). Una clave de botón no se revisa como botón, un error no se revisa como error. | 5.794 claves en 15 catálogos `es` |
| Solo avisa | `palabra-vetada` es siempre aviso. Nada en la voz bloquea un commit. | 12 avisos de «solicitud» viven ahí sin decidir |
| Reglas que no corren | La frase de 25 palabras y las reglas de botón solo corren en el probador y el MCP. | 613 cadenas pasan de 60 caracteres |
| Plurales a mano | Existe `_plural` en `createLocaleValue.ts`, pero muchos textos dicen «cita(s)». | 36 «(s)/(es)» en los catálogos |
| Sin excepciones con nombre | No hay forma de decir «aquí "solicitud" es el término de la ley». O se cumple o se avisa siempre. | — |
| Las expresiones no entienden | La regex ve «Eliminar» pero no ve un error que culpa al usuario, un mensaje sin salida o un tono frío en un logro. | — |
| Texto fuera de catálogo | Las pantallas pasan por `t()`, pero nada impide un literal nuevo en JSX. | 3 literales hoy en `src/features` |
| El inglés | `en.ts` no sigue la voz y nada lo revisa. | — |
| No se mide si se entiende | No hay ninguna prueba con personas: sabemos que el texto cumple reglas, no que se entiende. | — |

## 2. Qué hacen otros

- **Linter de prosa con niveles (Vale).** Es lo más parecido a lo nuestro: reglas en archivos, corre en
  el editor y en CI, y separa error (no se publica) de aviso. Dos prácticas que nos faltan: cada regla
  enlaza a la sección de la guía que la justifica, y las excepciones se declaran por regla y por
  alcance, nunca apagando todo ([Vale](https://raw.githubusercontent.com/vale-cli/vale/v3/README.md),
  [GitLab](https://docs.gitlab.com/development/documentation/testing/vale),
  [Fern](https://buildwithfern.com/post/automate-style-checks-vale)).
- **El texto como token (Ditto, Stash).** Cada cadena tiene un id con propósito («[Propósito] /
  [Intención] / [Función]») y el mismo id vive en Figma, en el catálogo y en el código. El id dice qué
  es el texto, y de ahí sale qué reglas le tocan
  ([Stash con Ditto](https://blog.dittowords.com/blog/stash-case-study),
  [NN/g, sistemas de contenido](https://www.nngroup.com/articles/content-design-systems/)). NN/g insiste
  en que los estándares van antes que la IA.
- **Mensajes con estructura fija (Atlassian, Polaris).** Un error dice qué pasó y qué hacer, en una o dos
  frases; Polaris pide cifras y fechas precisas y desaconseja el toast para errores
  ([Atlassian](https://atlassian.design/foundations/content/designing-messages/error-messages),
  [Polaris](https://polaris.shopify.com/content/error-messages)). Atlassian publica además su guía para
  modelos en [`llms-content.txt`](https://atlassian.design/llms-content.txt), igual que nuestro `voz.md`.
- **IA como juez, calibrada.** Google recomienda rúbrica con ejemplos, veredicto PASA/FALLA en vez de
  notas del 1 al 10 (los modelos se van al medio o inflan), razonar antes de juzgar, comparar A contra B
  y, sobre todo, ajustar el juez hasta que coincida con un juego de ejemplos etiquetados por personas
  ([Chrome, juez básico](https://developer.chrome.com/docs/ai/evals/judge-basic),
  [modelo mental](https://developer.chrome.com/docs/ai/evals/mental-model)).
- **Literales prohibidos en JSX.** `eslint-plugin-i18next` (`no-literal-string`) y `jsx-no-literals`
  marcan texto suelto en el marcado, con excepciones por componente o atributo
  ([regla](https://github.com/edvardchen/eslint-plugin-i18next/blob/HEAD/docs/rules/no-literal-string.md),
  [Biome](https://biomejs.dev/linter/rules/no-jsx-literals/)).
- **Plurales y género con ICU.** `select` por fuera, `plural` por dentro, siempre un `other`, y el cero
  dicho con palabras («No tienes citas», no «0 citas»); `Intl.PluralRules` ya trae las reglas
  ([FormatJS](https://formatjs.github.io/docs/core-concepts/icu-syntax),
  [SimpleLocalize](https://simplelocalize.io/blog/posts/pluralization-guide/)).
- **Legibilidad en español.** Fernández Huerta y Szigriszt-Pazos (escala INFLESZ) adaptan Flesch al
  español; sirven como tendencia, no como juez, y en textos de una línea dicen poco
  ([revisión en Cirugía Española](https://www.elsevier.es/en-revista-cirugia-espanola-english-edition--436-pdf-download-S2173507714001318),
  [paquete `legibilidad`](https://pypi.org/project/legibilidad/0.3/)).
- **Lenguaje claro en Colombia.** El DNP tiene una guía oficial y la Ley 1712 lo pide en la información
  pública. Es la referencia natural para Privacidad, Términos y lo legal
  ([DNP](https://dnp.gov.co/LaEntidad_/subdireccion-general-prospectiva-desarrollo-nacional/direccion-gobierno-ddhh-paz/Paginas/curso-lenguaje-claro.aspx),
  [guía de la SIC](https://sigi.sic.gov.co/SIGI/files/mod_documentos/anexos/221/GUIA%20DEL%20LENGUAJE%20CLARO.pdf)).
- **Probar con personas.** Prueba del resaltador (verde lo claro, rojo lo confuso), cloze (60 % o más
  se considera comprensible) y preguntas de comprensión; primero se mide que se entienda y después se
  compara A/B, y con usuarios reales, no con el equipo
  ([digital.gov](https://digital.gov/guides/research-collaboration/testing/content),
  [Maze](https://maze.co/guides/content-testing/methods/),
  [UX Collective](https://uxdesign.cc/testing-for-ux-writers-78158531179f)).

## 3. Propuesta, en fases

Todo sigue saliendo de `voice.mjs`. Ninguna fase duplica reglas en otro sitio.

### Fase 1 — El check sabe qué es cada texto (lo que más rinde)

1. **Momento por la clave.** Un mapa en `voice.mjs` de sufijos y prefijos de clave a momento:
   `*.action.*`, `*.cta`, `*.button` → `boton`; `*.error*`, `*.failed*` → `error`; `*.empty.*` → `vacio`;
   `*.deleted`, `*.confirmDelete*` → `borrar`; `*.success`, `*.saved` → `exito`; `clipper.*` → `ia`. El
   check pasa ese momento a `reviewText`. Con eso corren solas las reglas de botón y de exclamación que
   hoy solo ve el probador. Antes de activarlo se cuenta cuántos avisos salen y se ajusta el mapa.
2. **Niveles que bloquean.** Pasar a error en `src/app` y `src/features` (como el resto del check) solo
   lo seguro: «usted», `boton-generico`, `boton-largo`, emojis. El resto sigue de aviso.
3. **Excepciones con nombre y razón.** `VOICE_EXCEPTIONS` en `voice.mjs`:
   `{ keys: /^customers\.privacy\./, allow: ["solicitud"], reason: "Término de la Ley 1581" }`. El check
   y el MCP las leen; la página de la doc las lista. Cierra el pendiente de «solicitud».
4. **Cada hallazgo enlaza a su regla.** `reviewText` devuelve también `doc: "#/foundations/voice?r=botones"`;
   el check lo imprime y el probador abre la ficha de esa regla.

### Fase 2 — Plurales y texto fuera del catálogo

1. **Regla `plural-a-mano`**: avisa de «(s)», «(es)» y «/as» en los catálogos, y sugiere `_plural`. Las
   36 de hoy se reescriben, con el cero dicho en palabras cuando importa.
2. **Literales en JSX**: activar `no-literal-string` (modo `jsx-text-only`) en `src/features` y
   `src/app`, con excepciones para iconos, números y `data-*`. Hoy son 3; la regla evita que vuelvan.
3. **Largo real**: medir los botones contra `BUTTON_MAX` también en inglés, que es donde se rompen.

### Fase 3 — Una capa que entiende (IA como juez, calibrada)

Las expresiones no ven culpa, falta de salida ni frialdad. Para eso:

1. **Rúbrica en `voice.mjs`** por momento, con criterios PASA/FALLA, no notas: «el error dice qué pasó
   y qué hacer», «no culpa a quien lee», «el logro dice la cifra», «el borrado dice qué se pierde». Cada
   criterio con un ejemplo bueno y uno malo (los `before`/`after` que ya tenemos sirven).
2. **Juego de oro**: 60–100 textos reales del producto etiquetados a mano (pasa/falla y por qué). Una
   prueba exige que el juez coincida con las personas en el 90 % o más antes de usarlo.
3. **Dónde corre**: en `revisar_texto` del MCP (opción `profundo: true`) y en un comando aparte
   (`npm run voz:revisar -- <archivos>`) sobre lo que cambió contra `main`. Nunca en `npm run check`,
   que debe seguir sin red y sin costo.
4. **Reescritura sugerida**: el juez devuelve también la versión arreglada, y la prueba de oro comprueba
   que esa versión pasa `reviewText`.

### Fase 4 — Medir con personas

1. **Resaltador** con 5–8 dueños y barberos sobre las pantallas de más texto (Configuración, cobro,
   Privacidad). Lo marcado en rojo entra al juego de oro.
2. **Comprensión** de los mensajes de dinero y de borrado: una pregunta por mensaje («¿Qué pasa si
   tocas Borrar?»).
3. **Cloze** solo para lo legal (Privacidad, Términos), con la meta del 60 %, y la guía del DNP como
   referencia de lenguaje claro.

### Fase 5 — El inglés y la deuda

1. Decidir si el inglés sigue la misma voz (rasgos iguales, vocabulario propio) o se queda como
   traducción. Si sigue la voz, `voice.mjs` gana un bloque `en` con su vocabulario y vetadas.
2. Las fichas de IA con ejemplos de recursos humanos (`ai-panel.tsx`, `chip.tsx`, `ai-insight-card.tsx`).
3. Un tablero en la página de la doc: avisos por módulo y cómo bajan con el tiempo (sale de correr el
   check; `ai-tools/` guarda la cifra).

## 4. Decisiones (2026-12-21)

El usuario pidió seguir la recomendación en las tres primeras y dio la cuarta:

1. **«Solicitud» en Privacidad**: excepción con nombre, no bloquea, y entra en el prompt para que la IA la
   escriba bien ahí y en ningún otro sitio.
2. **Qué bloquea**: «usted» (en inglés, el registro rígido), botón genérico, botón largo, emojis y texto
   suelto en el JSX. Lo demás avisa.
3. **IA como juez**: después, no ahora. Sin el juego de oro etiquetado por personas, un juez solo suma
   opiniones. Cuando exista, corre fuera del check (MCP y comando aparte), nunca en `npm run check`.
4. **El inglés**: voz propia con la misma personalidad, los mismos principios y el mismo sistema.

## 5. Orden recomendado

Fase 1 entera (un día de trabajo, sin dependencias, cierra el pendiente de «solicitud» y hace que el
check vea lo mismo que el probador), luego Fase 2.1–2.2. La Fase 3 solo después de tener el juego de oro;
sin él, un juez de IA solo suma opiniones. La Fase 4 puede ir en paralelo cuando haya usuarios a mano.

## 6. Lo que se hizo (2026-12-21)

- **`voice.mjs`**: `momentForKey(clave, archivo)`, `reviewEntry(clave, texto)`, `BLOCKING_RULES`
  («usted», `boton-generico`, `boton-largo`, `emoji`), `RULE_GUIDE` (la sección de la doc de cada regla),
  `VOICE_EXCEPTIONS` y la regla `plural-a-mano`. El «usted» es ahora su propia regla (`usted`). Las frases
  también se cortan en «…».
- **`npm run check`**: las reglas `voz/*` leen todos los catálogos `es` con el momento de la clave y las
  excepciones; las de `BLOCKING_RULES` son error. `boton-verbo` no corre ahí: las claves `action.*` también
  nombran entradas de menú. Nueva regla `texto-suelto` (`scripts/lib/ui-literals.mjs`): texto escrito en el
  JSX de `src/features`, `src/app` y `src/help`; deja pasar siglas, formatos y teclas de `<Kbd>`.
- **Aplicado a la app**: 0 hallazgos de voz y 0 textos sueltos. 4 botones largos reescritos («Orden de los
  sin cita», «Activar en esta sucursal», «Cerrar otras sesiones»; el motivo de bloqueo de reservar ya no se
  lee como botón), 11 frases partidas, 15 plurales pasados a `_plural` en español e inglés, uno
  con dos cifras reformulado sin plural y una clave sin uso borrada, y Identidad de marca, el logo, las páginas 403/404, el error de ruta, la
  carga de sesión y «Sin asignar» del tablero pasados al catálogo (`src/app/i18n/shell/brandPages.*.ts`).
- **«Solicitud» en Privacidad**: excepción con nombre (término de la Ley 1581). Cierra el pendiente.
- **Doc**: grupo «En el código › Cómo se revisa» (qué bloquea, qué avisa, el momento por la clave y las
  excepciones); en el probador cada hallazgo lleva a su regla («Ver la regla», cambia de grupo con
  `goToDocSection`). `ai-tools/VOZ.md` suma «Cómo se revisa».
- **MCP**: `revisar_texto` acepta `clave`.

## 7. La voz en inglés (2026-12-21)

- **`scripts/lib/voice.en.mjs`**: los mismos 4 rasgos, 11 momentos y 10 reglas (mismos ids), escritos en
  inglés de oficio, con su vocabulario (Client, Branch, Team/barber, Delete, Try again, Average per visit),
  sus palabras vetadas («invalid», «successfully», «oops», «you're losing»…), su registro rígido («kindly»,
  «the user», «utilize») en el papel del «usted», y sus reglas de género, «please», «!» y botones. Solo
  `voice.mjs` lo importa: `VOICES`, `voiceFor`, `localeForFile` y `reviewText`/`reviewEntry`/`voicePrompt`/
  `voiceMarkdown` con `locale`.
- **Admitido en inglés a propósito**: «no-show», «feedback», «email» y «link» (la palabra natural). En la
  reserva, «location» (excepción: el cliente llama así a cada local); en lo legal, «processing» (data
  processing agreement); «processing time» en la fórmula del cliente (término del oficio).
- **Check**: las reglas `voz/*` corren también sobre `en.ts` y `*.en.ts`. Salieron 110 hallazgos en ~9.700
  textos; todos reescritos (Location → Branch en la plataforma, Average ticket → Average per visit, Retry →
  Try again, user/customer/staff → client/team/barber, «Invalid…» → «Check the…», «please» fuera de la
  reserva, 3 botones largos y 4 frases largas). Con eso, «Vas perdiendo» → «Te falta cubrir» en español
  (la lista solo tenía «estás perdiendo»; ya tiene las dos).
- **Catálogo y MCP**: `npm run catalog` escribe `ai-tools/VOICE.md`, publicado en `/vaho/voice.md`;
  `revisar_texto` acepta `idioma: "en"` (sin texto devuelve el prompt en inglés).
- **Doc**: selector Español / English en la página; empieza en el idioma de la doc y cambia rasgos,
  momentos, probador, reglas, vocabulario, el juego, lo vetado, las excepciones y «Copiar para IA».


## 8. Lo que la voz sí dice: glosario, verbos y referencias (2026-12-21)

El vocabulario solo decía qué no escribir (11 reglas de «esto, no aquello»). A la IA le faltaba de dónde
escoger: no sabía que la reserva y la cita no son lo mismo, ni qué verbo va en el botón de cobro. Se sumó
la otra mitad, en `scripts/lib/voice.lexicon.mjs` y su gemelo `voice.lexicon.en.mjs` (mismos ids):

- **Glosario del oficio** (44 términos en 5 grupos: personas, agenda, dinero, clientes, negocio). Cada uno
  dice qué es, cuándo va, con cuál se confunde (`notThis`) y qué variantes valen. Los términos salen de
  contar los catálogos, no de memoria. Los que compiten con otra palabra llevan `avoid` + `match`, y el check
  avisa con `voz/glosario`; `platformOnly` los deja pasar en la reserva («Pagar» es del cliente).
- **Banco de verbos** (11 acciones): el verbo de siempre, los que valen en otro caso y los que no. Un botón
  que empieza por uno tachado avisa con `voz/verbo` y propone el bueno («Inactivar» → «Desactivar»).
- **Textos de referencia** (28, dos o tres por momento): copia de textos reales del catálogo, para imitar.
  `voice.test.ts` comprueba que sigan iguales al catálogo y que pasen la revisión.

Todo entra en el prompt (`voicePrompt`), en `VOZ.md`/`VOICE.md`, en `revisar_texto` y en la doc
(Vocabulario › Glosario del oficio y Verbos de botón; Tono por momento › Textos para imitar).

Al pasarlo por los catálogos salieron 22 casos y se corrigieron: «No se presentó» → «No vino» (9),
«Pagar cita» → «Cobrar cita» en el botón (el título ya decía «Cobrar cita»), «Recepcionista» → «Recepción»,
«Inactivar» → «Desactivar», «Reembolsos» → «Devoluciones», «Códigos de descuento» → «Cupones»; en inglés
«Receptionist» → «Front desk», «Churned» → «Lost», «booth renter» → «chair renter» y «Pay appointment» →
«Charge appointment». Cuatro textos en inglés que sirven de referencia se reescribieron («Could not copy» →
«Couldn't copy»). La guía de ayuda que dice «toca Pagar cita» no se tocó: describe producción.

«Ver ficha» y «Abrir ficha» convivían (4 y 7): quedó «Abrir ficha» (en inglés «Open profile»), porque lleva a
otra pantalla; «Ver» queda para mostrar más sin salir («Ver detalle», «Ver todos»). Se dejó sin regla, a
propósito, «sueldo» frente a «salario». Un término nuevo se suma en los dos archivos; la prueba falla si los ids no
coinciden.

## 9. El vocabulario en pestañas y la voz en todo el texto (2026-12-21)

**El vocabulario cabe en una pantalla.** El grupo Vocabulario de Voz y tono es una sola sección con cinco
pestañas: Glosario, Verbos de botón, Una palabra para cada cosa, Lo que no se escribe y Practica. El glosario y
los verbos son de lista y detalle: los términos van como fichas y el detalle queda fijo al lado; en el celular
el detalle va arriba de la lista. Los ids de las pestañas (`voice/vocabularyTabs.ts`) son alias de la sección en
`DosDocLayout`, así que «Ver la regla» del probador abre la pestaña que toca.

**El check lee la voz de todo lo escrito, no solo de los catálogos.** `proseStrings` (`scripts/lib/ui-literals.mjs`)
saca del código cada frase que alguien lee: JSX, props de texto y cadenas de datos de demo, de la doc y de los
mocks. `guessLocale` decide si es español o inglés y `reviewText` la revisa con la voz de ese idioma. Si está dentro
de un `<…Button>`, se revisa como botón. Quedan fuera:
- las claves que enseñan lo que no va (`bad`, `dont`, `wrong`, `avoid`, `antes`…) y las props técnicas;
- la línea marcada con `// voz-ignora: <por qué>`, en la misma línea o en la anterior, solo para un mal ejemplo a propósito o un nombre propio;
- los catálogos (ya tienen su revisión), lo legal, las pruebas y `src/help/guides.ts`, que cuenta producción con sus palabras de hoy.

**Lo que se corrigió.** Unos 565 hallazgos en cerca de 230 archivos:
- sede → sucursal, eliminar → borrar, reintentar → intentar de nuevo, no asistió → no vino;
- link → enlace, email → correo, feedback → comentario, usuario → la persona o quien entra;
- los «… inválido» de los mocks ahora dicen qué escribir;
- las frases largas se partieron, se quitó el «por favor» y los botones largos se acortaron;
- el lanzador y el diálogo de comentarios dicen «Comentarios» y «Enviar comentario».
