/**
 * Lo que la voz sí dice, en español: el glosario del oficio, el banco de verbos para botones y textos de
 * referencia por momento. `voice.mjs` lo expone en `VOICES.es` y de ahí lo leen la doc, el prompt, la guía
 * en Markdown, el check y el MCP. El inglés vive en `voice.lexicon.en.mjs` con los mismos ids.
 *
 * Los términos salen de contar los catálogos (cuáles se usan y cuáles compiten), no de memoria. Un término
 * con `avoid` hace que el check avise cuando aparece la otra palabra; `platformOnly` lo deja pasar en la
 * reserva, donde habla el cliente.
 */

export const GLOSSARY_GROUPS = [
  { id: "personas", name: "Personas" },
  { id: "agenda", name: "Agenda" },
  { id: "dinero", name: "Dinero" },
  { id: "clientes", name: "Clientes y fidelización" },
  { id: "negocio", name: "Negocio y catálogo" },
];

export const GLOSSARY = [
  // Personas
  { id: "cliente", group: "personas", term: "Cliente", means: "Quien se corta en la barbería.", use: "Siempre para la persona. «Clientela» cuando se habla de todos a la vez.", also: ["clientela"] },
  { id: "barbero", group: "personas", term: "Barbero", means: "Quien atiende en la silla, por comisión, salario o renta.", use: "«Su barbero» es el que suele atender a un cliente." },
  { id: "equipo", group: "personas", term: "Equipo", means: "Todos los que trabajan en la barbería: barberos, recepción y administración.", use: "Para hablar de todos; para una persona, su rol o su nombre." },
  { id: "dueno", group: "personas", term: "Dueño", means: "Quien tiene la barbería y lo ve todo.", use: "En permisos va con los otros roles: Dueño, Administrador, Recepción, Barbero." },
  { id: "recepcion", group: "personas", term: "Recepción", means: "Quien recibe y cobra sin cortar.", use: "Como rol y como lugar: «lo cobra recepción».", avoid: ["recepcionista"], match: "\\brecepcionistas?\\b" },

  // Agenda
  { id: "cita", group: "agenda", term: "Cita", means: "Un rato con un barbero en la agenda, con uno o varios servicios.", use: "Lo que queda en la agenda, la haya hecho el equipo o el cliente.", notThis: "No es «reserva»: la reserva es lo que hace el cliente desde su celular.", avoid: ["reservación", "booking"], match: "\\b(reservaci[oó]n|reservaciones|booking)\\b" },
  { id: "reserva", group: "agenda", term: "Reserva en línea", means: "La página donde el cliente se agenda solo.", use: "«Reservar» es el verbo del cliente; el equipo «agenda»." },
  { id: "agenda", group: "agenda", term: "Agenda", means: "Las citas de un día o una semana, de un barbero o de la sucursal.", use: "«Su agenda», «la agenda del sábado».", notThis: "«Calendario» es el nombre del módulo, no lo que se mira." },
  { id: "sin-cita", group: "agenda", term: "Sin cita", means: "Quien llega sin haber agendado y espera en la fila.", use: "«La fila sin cita», «3 sin cita esperando».", avoid: ["walk-in"], match: "\\bwalk-?ins?\\b" },
  { id: "lista-espera", group: "agenda", term: "Lista de espera", means: "Clientes que quieren una hora llena; se les avisa si se libera.", use: "Para una hora futura.", notThis: "No es la fila sin cita: la fila es hoy y en la barbería." },
  { id: "turno", group: "agenda", term: "Turno", means: "Las horas que trabaja un barbero en un día.", use: "«Su turno empieza a las 9».", notThis: "No es una cita. En la fila sin cita, «tu turno» sí vale con el cliente." },
  { id: "hueco", group: "agenda", term: "Hueco", means: "Un rato libre entre citas.", use: "En la plataforma. Con el cliente que reserva: «hora libre».", also: ["hora libre"], avoid: ["espacio libre", "espacio disponible", "slot"], match: "\\b(espacios? (libres?|disponibles?)|slots?)\\b" },
  { id: "llego", group: "agenda", term: "Llegó", means: "El cliente ya está en la barbería.", use: "«Carlos llegó» al avisar en el kiosco o en recepción.", avoid: ["check-in"], match: "\\bcheck-?in\\b" },
  { id: "en-silla", group: "agenda", term: "En silla", means: "Lo están atendiendo ahora.", use: "El estado entre «Llegó» y el cobro." },
  { id: "no-vino", group: "agenda", term: "No vino", means: "Tenía cita, no llegó y no avisó.", use: "En la agenda y con el barbero. «Inasistencias» en métricas y ajustes.", notThis: "Si avisó, es una cancelación.", also: ["faltó", "inasistencias"], avoid: ["no se presentó"], match: "\\bno se present[oó]\\b" },
  { id: "ausencia", group: "agenda", term: "Ausencia", means: "Días u horas en que un barbero no trabaja: vacaciones, incapacidad, una diligencia.", use: "Es de la persona y pasa por aprobación.", notThis: "No es un bloqueo: el bloqueo es un rato de la agenda." },
  { id: "bloqueo", group: "agenda", term: "Bloqueo", means: "Un rato de la agenda que no se puede reservar: almuerzo, reunión, limpieza.", use: "«Bloquear un rato»." },

  // Dinero
  { id: "cobrar", group: "dinero", term: "Cobrar", means: "Recibir el pago de una cita, una visita o una venta.", use: "Lo hace la barbería: «Cobrar cita», «Cobrar $ 45.000».", notThis: "«Pagar» es del cliente: en la reserva y en sus mensajes.", avoid: ["pagar cita"], match: "\\bpagar (la )?(cita|visita)\\b", platformOnly: true },
  { id: "caja", group: "dinero", term: "Caja", means: "El dinero del día en la sucursal: se abre, se anotan movimientos y se cierra cuadrada.", use: "«Cerrar la caja», «cuadrar la caja»." },
  { id: "propina", group: "dinero", term: "Propina", means: "Lo que deja el cliente para el barbero, aparte del precio.", use: "Es del barbero: se dice así." },
  { id: "comision", group: "dinero", term: "Comisión", means: "El porcentaje del servicio o del producto que gana el barbero.", use: "Con la cifra: «40 % de comisión»." },
  { id: "renta", group: "dinero", term: "Renta de silla", means: "Lo que paga un barbero independiente por usar una silla; lo que cobra es suyo.", use: "«Renta» a secas cuando ya se sabe de qué silla.", notThis: "«Arriendo» es el del local, una categoría de gasto.", also: ["renta"], avoid: ["alquiler de silla", "arriendo de silla"], match: "\\b(alquiler|arriendo) de (la )?silla\\b" },
  { id: "nomina", group: "dinero", term: "Nómina", means: "Lo que se le paga a cada persona del equipo en un periodo: comisión, salario, propinas y ajustes.", use: "«Liquidación» es el detalle de una persona.", also: ["liquidación", "salario", "sueldo"] },
  { id: "saldo", group: "dinero", term: "Saldo a favor", means: "Dinero que el cliente ya pagó y puede usar en otra visita.", use: "«Lo que tiene a su favor» en la caja.", also: ["a su favor"] },
  { id: "paquete", group: "dinero", term: "Paquete", means: "Varias visitas o servicios pagados por adelantado a un precio.", use: "«Le quedan 3 del paquete»." },
  { id: "membresia", group: "dinero", term: "Membresía", means: "Un plan que el cliente paga cada mes a cambio de visitas o beneficios.", use: "«Tu membresía» con el cliente.", notThis: "«Cliente frecuente» describe a alguien; la membresía es lo que contrató." },
  { id: "cortesia", group: "dinero", term: "Cortesía", means: "Un servicio o un producto que la barbería regala.", use: "«Cortesía de su membresía»." },
  { id: "devolucion", group: "dinero", term: "Devolución", means: "Dinero que vuelve al cliente después de cobrar.", use: "«Devolver» como verbo.", avoid: ["reembolso"], match: "\\breembolsos?\\b" },
  { id: "recibo", group: "dinero", term: "Recibo", means: "El comprobante que recibe el cliente al pagar.", use: "«Enviar recibo».", notThis: "«Factura» solo para la factura legal y el plan de Barberlytics." },
  { id: "tarjeta-regalo", group: "dinero", term: "Tarjeta de regalo", means: "Un saldo que alguien compra para regalarlo.", use: "Con el monto: «Tarjeta de regalo de $ 80.000».", avoid: ["gift card"], match: "\\bgift ?cards?\\b" },
  { id: "cupon", group: "dinero", term: "Cupón", means: "Un código de descuento que lleva una campaña.", use: "«Tiene un cupón del 15 %».", avoid: ["código promocional", "promo"], match: "\\b(c[oó]digos? (promocional|promocionales|de descuento)|promos?)\\b" },

  // Clientes y fidelización
  { id: "ficha", group: "clientes", term: "Ficha", means: "Todo lo de un cliente, un barbero, un servicio o un producto en un solo lugar.", use: "«Abrir ficha», «en su ficha».", avoid: ["perfil del cliente"], match: "\\bperfil del cliente\\b" },
  { id: "ritmo", group: "clientes", term: "Ritmo", means: "Cada cuánto vuelve un cliente, sacado de sus visitas.", use: "«Viene cada 3 semanas»." },
  { id: "estados", group: "clientes", term: "Le toca · Tarde · Se está yendo · Perdido", means: "Dónde está cada cliente según su ritmo, en ese orden.", use: "Con esas palabras, que cualquiera entiende.", avoid: ["churn"], match: "\\bchurn\\b" },
  { id: "seguimiento", group: "clientes", term: "Seguimiento", means: "Las tareas para que un cliente vuelva: llamar, escribir, agendar.", use: "«Por hacer» y «Resultados»." },
  { id: "campana", group: "clientes", term: "Campaña", means: "Un mensaje a un grupo de clientes, con o sin cupón.", use: "«Crear campaña»." },
  { id: "recordatorio", group: "clientes", term: "Recordatorio", means: "El mensaje automático antes de la cita.", use: "«Le llega el recordatorio un día antes»." },
  { id: "resena", group: "clientes", term: "Reseña", means: "Lo que el cliente publica en Google.", use: "«Pedir reseña».", notThis: "«Calificación» es la nota que deja en Barberlytics después de la cita." },

  // Negocio y catálogo
  { id: "barberia", group: "negocio", term: "Barbería", means: "El negocio entero, con sus sucursales.", use: "«Tu barbería».", notThis: "«Empresa» solo para los datos legales y la facturación." },
  { id: "sucursal", group: "negocio", term: "Sucursal", means: "Cada local de la barbería.", use: "La del selector de la cabecera. «En el local» vale para decir «en persona»." },
  { id: "servicio", group: "negocio", term: "Servicio", means: "Lo que se ofrece en la silla: corte, barba, tinte.", use: "«Servicios» en el catálogo y en la cita.", notThis: "«Corte» es un servicio concreto, no un sinónimo de servicio." },
  { id: "producto", group: "negocio", term: "Producto", means: "Lo que se vende: cera, champú, aceite.", use: "«Productos» en el catálogo y en la caja." },
  { id: "venta", group: "negocio", term: "Venta", means: "Lo que se cobra por productos, con o sin cita.", use: "«Venta sin cita»." },
  { id: "kiosco", group: "negocio", term: "Kiosco", means: "La tablet de la entrada donde el cliente avisa que llegó.", use: "«Activa el kiosco con su código»." },
];

/**
 * Qué verbo va en un botón según lo que se quiere hacer. `use` es el de siempre; `also`, los que valen en
 * otro caso; `avoid`, los que no (el check avisa si un botón empieza por uno de ellos). Un `avoid` como
 * `{ word, use }` remite a uno de los `also` en vez de al principal.
 */
export const VERBS = [
  { id: "agendar", action: "Poner una cita en la agenda", use: "Agendar", when: "El equipo, desde la agenda o la ficha.", also: [{ verb: "Reservar", when: "El cliente, en la reserva en línea." }, { verb: "Reagendar", when: "Mover una cita que ya existe." }], avoid: ["Programar", "Bookear"] },
  { id: "cobrar", action: "Recibir el pago", use: "Cobrar", when: "Una cita, una visita o una venta.", also: [{ verb: "Pagar", when: "Solo el cliente, en la reserva." }], avoid: ["Pagar"] },
  { id: "crear", action: "Hacer algo que no existía", use: "Crear", when: "Una campaña, una regla, una plantilla, una cuenta.", also: [{ verb: "Añadir", when: "Sumar algo a lo que ya existe: un servicio a la cita." }, { verb: "Agendar", when: "Si lo nuevo es una cita." }], avoid: ["Agregar", "Generar"] },
  { id: "guardar", action: "Quedarse con los cambios", use: "Guardar", when: "Un formulario o una edición.", also: [{ verb: "Terminar de editar", when: "Salir de un modo de edición que guarda solo." }], avoid: ["Salvar", "Grabar"] },
  { id: "ver", action: "Mirar algo", use: "Ver", when: "Mostrar más sin salir de donde estás: el detalle, todos, menos.", also: [{ verb: "Abrir", when: "Ir a la ficha completa, a otra pantalla o a otra app: «Abrir ficha», «Abrir en WhatsApp»." }], avoid: ["Visualizar", "Consultar"] },
  { id: "quitar", action: "Sacar algo", use: "Quitar", when: "Sacarlo de una lista sin destruirlo: de la lista de espera, un bloqueo.", also: [{ verb: "Borrar", when: "Destruirlo para siempre: una nota, un gasto." }, { verb: "Archivar", when: "Ocultarlo sin borrarlo." }, { verb: "Desactivar", when: "Dejar de ofrecerlo sin perderlo: un servicio, un barbero." }], avoid: ["Eliminar", "Suprimir", { word: "Inactivar", use: "Desactivar" }, { word: "Deshabilitar", use: "Desactivar" }] },
  { id: "anotar", action: "Dejar constancia", use: "Anotar", when: "Algo que ya pasó: una llamada, una respuesta, un movimiento de caja.", also: [{ verb: "Registrar", when: "Sumar a una lista que se lleva: un gasto, una entrada de inventario." }], avoid: ["Loguear"] },
  { id: "cerrar", action: "Dar algo por terminado", use: "Cerrar", when: "La caja, el día, un turno, un panel.", also: [{ verb: "Terminar", when: "Una tarea en curso: editar, un gasto fijo." }, { verb: "Cancelar", when: "Anular una cita, o salir de un formulario sin guardar." }], avoid: ["Finalizar"] },
  { id: "enviar", action: "Mandarle algo a alguien", use: "Enviar", when: "Un recibo, un enlace, una campaña, un ticket.", also: [{ verb: "Escribir", when: "Abrir una conversación: «Escribir por WhatsApp»." }, { verb: "Llamar", when: "Por teléfono." }], avoid: ["Remitir"] },
  { id: "deshacer", action: "Volver atrás", use: "Deshacer", when: "Justo después de una acción, en el aviso.", also: [{ verb: "Intentar de nuevo", when: "Cuando algo falló." }], avoid: ["Revertir", "Reintentar"] },
  { id: "exportar", action: "Sacar datos a un archivo", use: "Exportar", when: "Una lista o un reporte.", also: [{ verb: "Descargar", when: "Un archivo que ya existe: un recibo, un logo." }, { verb: "Importar", when: "Traer datos de un archivo." }], avoid: ["Bajar"] },
];

/**
 * Textos reales del catálogo, dos o tres por momento, para imitar en vez de partir de cero. El texto es
 * copia del catálogo; `voice.test.ts` comprueba que siga igual.
 */
export const REFERENCES = [
  { moment: "exito", key: "calendar.conduct.saved", text: "Reporte guardado en la ficha de {name}", why: "Qué se guardó y dónde quedó." },
  { moment: "exito", key: "payroll.dispute.sent", text: "Enviado: te avisamos cuando respondan.", why: "Confirma y dice qué sigue." },
  { moment: "error", key: "cfg.copyFailed", text: "No se pudo copiar. Selecciona el texto y cópialo a mano.", why: "Qué falló y cómo salir de ahí." },
  { moment: "error", key: "feedback.upload.failed", text: "No se pudieron subir. Tu comentario sigue en el formulario.", why: "Tranquiliza: no se perdió nada." },
  { moment: "espera", key: "help.searching", text: "Buscando…", why: "Un verbo y nada más." },
  { moment: "espera", key: "branding.loading", text: "Cargando la identidad de marca…", why: "Dice qué se está cargando." },
  { moment: "dinero", key: "calendar.refund.lead", text: "Se cobraron {paid}. Marca lo que se devuelve o escribe otro monto.", why: "La cifra primero, luego qué hacer." },
  { moment: "dinero", key: "transactions.register.shiftClosed", text: "Turno {shift} cerrado: la caja sigue abierta para el siguiente.", why: "Qué pasó con el dinero." },
  { moment: "dinero", key: "calendar.checkout.link.waiting", text: "Enlace enviado. Cuando pague los {amount}, regístralo con el botón de abajo.", why: "Cuánto falta y qué hacer cuando llegue." },
  { moment: "no-vino", key: "calendar.noShow.title", text: "¿Marcar que {name} no vino?", why: "El nombre y el hecho, sin culpa." },
  { moment: "no-vino", key: "calendar.noShow.hint", text: "Queda en su historial y cuenta en la tasa de cancelación.", why: "Qué consecuencia tiene marcarlo." },
  { moment: "no-vino", key: "calendar.insight.noShowRisk", text: "Ha faltado o cancelado {count} de {total} citas. Confirma antes de la hora.", why: "La cifra y lo que conviene hacer." },
  { moment: "logro", key: "metrics.goal.reached", text: "¡Meta cumplida!", why: "Corto, y la única exclamación." },
  { moment: "logro", key: "book.msg.shop.visitMilestone", text: "¡{name}, esta fue tu visita número {count}! Gracias por volver siempre a {shop}.", why: "Celebra con la cifra que lo prueba." },
  { moment: "ia", key: "clipper.action.prepaid", text: "El cliente pagó en línea: revisa la devolución en Transacciones.", why: "Avisa antes de aplicar y dice dónde mirar." },
  { moment: "ia", key: "clipper.action.blockClash", text: "En ese rato hay citas: {list}. El bloqueo no las mueve.", why: "Cuenta el choque y qué no va a hacer." },
  { moment: "vacio", key: "frontDesk.devices.empty", text: "Aún no hay kioscos. Activa uno y escribe su código en la tablet de la sucursal.", why: "Qué falta y el primer paso." },
  { moment: "vacio", key: "book.v2.journey.empty", text: "Todavía no tiene historia en la barbería.", why: "«Todavía»: va a haber." },
  { moment: "vacio", key: "transactions.emptySearch", text: "Ninguna cuenta coincide con la búsqueda.", why: "Dice que es la búsqueda, no que no haya datos." },
  { moment: "borrar", key: "calendar.waitlist.removeTitle", text: "¿Quitar a {name} de la lista de espera?", why: "El verbo justo y el nombre." },
  { moment: "borrar", key: "services.category.removeHint_plural", text: "Sus servicios no se borran: pasan a «Sin categoría» ({count}).", why: "Qué se queda y adónde va." },
  { moment: "borrar", key: "expenses.suppliers.removeHint", text: "Sus gastos se quedan con el nombre: lo que se pagó no se borra.", why: "Quita el miedo a perder cifras." },
  { moment: "reserva", key: "booking.alt.title", text: "Otros barberos que pueden atenderte", why: "Ofrece una salida, no un «no hay»." },
  { moment: "reserva", key: "booking.agenda.whatLead", text: "Puedes elegir varios: se hacen en la misma cita.", why: "Resuelve la duda antes de que llegue." },
  { moment: "reserva", key: "booking.photo.error", text: "No pudimos usar esa imagen. Prueba con otra foto.", why: "«Nosotros» cuando falla la plataforma." },
  { moment: "boton", key: "teamMember.action.doneEditing", text: "Terminar de editar", why: "Verbo y objeto." },
  { moment: "boton", key: "book.fu.action.logCall", text: "Anotar llamada", why: "El verbo del banco, corto." },
  { moment: "boton", key: "transactions.register.closeShift", text: "Cerrar turno {shift}", why: "Dice exactamente qué se cierra." },
];
