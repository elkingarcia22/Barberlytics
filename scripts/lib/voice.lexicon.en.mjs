/**
 * Lo que la voz sí dice, en inglés: la misma forma y los mismos ids que `voice.lexicon.mjs`, escrita como
 * se habla en una barbería en inglés. Las diferencias son a propósito: «no-show» y «walk-in» son la
 * palabra natural, y «book» es el verbo del cliente y también del equipo.
 */

export const GLOSSARY_GROUPS = [
  { id: "personas", name: "People" },
  { id: "agenda", name: "Schedule" },
  { id: "dinero", name: "Money" },
  { id: "clientes", name: "Clients and loyalty" },
  { id: "negocio", name: "Shop and catalog" },
];

export const GLOSSARY = [
  // People
  { id: "cliente", group: "personas", term: "Client", means: "Whoever gets their hair cut at the shop.", use: "Always for the person, never «customer» or «user».", also: ["clients"] },
  { id: "barbero", group: "personas", term: "Barber", means: "Whoever works the chair, on commission, salary or chair rent.", use: "«Their barber» is the one who usually sees a client." },
  { id: "equipo", group: "personas", term: "Team", means: "Everyone who works at the shop: barbers, front desk and admin.", use: "For everyone; for one person, their role or name." },
  { id: "dueno", group: "personas", term: "Owner", means: "Whoever owns the shop and sees everything.", use: "In permissions it sits with the other roles: Owner, Admin, Front desk, Barber." },
  { id: "recepcion", group: "personas", term: "Front desk", means: "Whoever greets and charges without cutting.", use: "As a role and as a place: «front desk charges it».", avoid: ["receptionist"], match: "\\breceptionists?\\b" },

  // Schedule
  { id: "cita", group: "agenda", term: "Appointment", means: "Time with a barber on the schedule, with one or more services.", use: "What ends up on the schedule, whether the team or the client made it.", notThis: "Not «booking»: the booking is what the client does from their phone.", avoid: ["reservation"], match: "\\breservations?\\b" },
  { id: "reserva", group: "agenda", term: "Online booking", means: "The page where clients book themselves.", use: "«Book» is the verb for both the client and the team." },
  { id: "agenda", group: "agenda", term: "Schedule", means: "The appointments for a day or a week, for a barber or the branch.", use: "«Their schedule», «Saturday's schedule».", notThis: "«Calendar» is the module's name, not what you look at." },
  { id: "sin-cita", group: "agenda", term: "Walk-in", means: "Whoever comes in without booking and waits in line.", use: "«The walk-in line», «3 walk-ins waiting»." },
  { id: "lista-espera", group: "agenda", term: "Waitlist", means: "Clients who want a full time; they hear if it frees up.", use: "For a future time. One word.", notThis: "Not the walk-in line: the line is today, at the shop.", avoid: ["wait list"], match: "\\bwait lists?\\b" },
  { id: "turno", group: "agenda", term: "Shift", means: "The hours a barber works in a day.", use: "«Their shift starts at 9».", notThis: "Not an appointment. In the walk-in line, «your turn» is fine with the client." },
  { id: "hueco", group: "agenda", term: "Free slot", means: "Open time between appointments.", use: "«Fill the free slots on Saturday». With the client who books: «open time».", also: ["gap", "open time"] },
  { id: "llego", group: "agenda", term: "Arrived", means: "The client is at the shop.", use: "«Carlos arrived», after the kiosk or the front desk.", also: ["checked in (at the kiosk)"] },
  { id: "en-silla", group: "agenda", term: "In the chair", means: "Being seen right now.", use: "The status between «Arrived» and checkout." },
  { id: "no-vino", group: "agenda", term: "No-show", means: "Had an appointment, didn't come and didn't say.", use: "On the schedule, in metrics and in settings.", notThis: "If they let you know, it's a cancellation.", also: ["didn't show up"] },
  { id: "ausencia", group: "agenda", term: "Time off", means: "Days or hours a barber doesn't work: vacation, sick leave, an errand.", use: "It belongs to the person and needs approval.", notThis: "Not a block: a block is time on the schedule." },
  { id: "bloqueo", group: "agenda", term: "Block", means: "Time on the schedule nobody can book: lunch, a meeting, cleaning.", use: "«Block some time»." },

  // Money
  { id: "cobrar", group: "dinero", term: "Charge", means: "Take payment for an appointment, a visit or a sale.", use: "The shop does it: «Charge appointment», «Charge $45».", notThis: "«Pay» is the client's: in booking and in their messages.", avoid: ["pay appointment"], match: "\\bpay (for )?(the |this )?(appointment|visit)\\b", platformOnly: true },
  { id: "caja", group: "dinero", term: "Register", means: "The day's money at the branch: it opens, takes entries and closes balanced.", use: "«Close the register». «Drawer» is fine for the physical cash.", also: ["drawer"] },
  { id: "propina", group: "dinero", term: "Tip", means: "What the client leaves for the barber, on top of the price.", use: "It's the barber's: say so." },
  { id: "comision", group: "dinero", term: "Commission", means: "The share of a service or product the barber earns.", use: "With the figure: «40% commission»." },
  { id: "renta", group: "dinero", term: "Chair rent", means: "What an independent barber pays to use a chair; what they charge is theirs.", use: "«Chair renter» for the barber.", notThis: "«Rent» on its own is the shop's lease, an expense category.", also: ["chair renter"], avoid: ["booth rent", "booth renter"], match: "\\bbooth rent(ers?|al)?\\b" },
  { id: "nomina", group: "dinero", term: "Payroll", means: "What each team member gets paid in a period: commission, salary, tips and adjustments.", use: "«Payout» is one person's breakdown.", also: ["payout", "salary"] },
  { id: "saldo", group: "dinero", term: "Balance", means: "Money the client already paid and can use on another visit.", use: "«What they have on file» at checkout.", also: ["credit", "on file"] },
  { id: "paquete", group: "dinero", term: "Package", means: "Several visits or services paid up front at one price.", use: "«3 left in their package»." },
  { id: "membresia", group: "dinero", term: "Membership", means: "A plan the client pays monthly for visits or perks.", use: "«Your membership» with the client.", notThis: "«Regular» describes someone; a membership is what they signed up for." },
  { id: "cortesia", group: "dinero", term: "Courtesy", means: "A service or product the shop gives away.", use: "«Courtesy from their membership». «On the house» in client messages.", also: ["on the house"] },
  { id: "devolucion", group: "dinero", term: "Refund", means: "Money that goes back to the client after charging.", use: "«Refund» as a noun and a verb." },
  { id: "recibo", group: "dinero", term: "Receipt", means: "The proof of payment the client gets.", use: "«Send receipt».", notThis: "«Invoice» only for the legal invoice and the Barberlytics plan." },
  { id: "tarjeta-regalo", group: "dinero", term: "Gift card", means: "A balance someone buys to give away.", use: "With the amount: «$80 gift card»." },
  { id: "cupon", group: "dinero", term: "Coupon", means: "A discount code that comes with a campaign.", use: "«They have a 15% coupon».", avoid: ["promo code", "discount code", "voucher"], match: "\\b(promo codes?|discount codes?|vouchers?)\\b" },

  // Clients and loyalty
  { id: "ficha", group: "clientes", term: "Profile", means: "Everything about a client, barber, service or product in one place.", use: "«Open profile», «on their profile»." },
  { id: "ritmo", group: "clientes", term: "Rhythm", means: "How often a client comes back, taken from their visits.", use: "«Comes every 3 weeks»." },
  { id: "estados", group: "clientes", term: "Due · Late · Slipping away · Lost", means: "Where each client stands by their rhythm, in that order.", use: "In those words, which anyone gets.", avoid: ["churn"], match: "\\bchurn(ed|ing)?\\b" },
  { id: "seguimiento", group: "clientes", term: "Follow-up", means: "The tasks that bring a client back: call, message, book.", use: "«To do» and «Results»." },
  { id: "campana", group: "clientes", term: "Campaign", means: "A message to a group of clients, with or without a coupon.", use: "«Create campaign»." },
  { id: "recordatorio", group: "clientes", term: "Reminder", means: "The automatic message before the appointment.", use: "«They get the reminder a day before»." },
  { id: "resena", group: "clientes", term: "Review", means: "What the client posts on Google.", use: "«Ask for a review».", notThis: "A «rating» is the score they leave in Barberlytics after the appointment." },

  // Shop and catalog
  { id: "barberia", group: "negocio", term: "Shop", means: "The whole business, with its branches.", use: "«Your shop». «Barbershop» the first time or in marketing.", notThis: "«Company» only for legal and billing details.", also: ["barbershop"] },
  { id: "sucursal", group: "negocio", term: "Branch", means: "Each location of the shop.", use: "The one in the header picker. In booking the client says «location»." },
  { id: "servicio", group: "negocio", term: "Service", means: "What's offered in the chair: haircut, beard, color.", use: "«Services» in the catalog and on the appointment.", notThis: "«Haircut» is one service, not a synonym for service." },
  { id: "producto", group: "negocio", term: "Product", means: "What's sold: wax, shampoo, oil.", use: "«Products» in the catalog and at checkout." },
  { id: "venta", group: "negocio", term: "Sale", means: "What's charged for products, with or without an appointment.", use: "«Walk-in sale»." },
  { id: "kiosco", group: "negocio", term: "Kiosk", means: "The tablet at the door where clients say they've arrived.", use: "«Set up the kiosk with its code»." },
];

export const VERBS = [
  { id: "agendar", action: "Put an appointment on the schedule", use: "Book", when: "The team or the client.", also: [{ verb: "Reschedule", when: "Move an appointment that already exists." }], avoid: ["Schedule"] },
  { id: "cobrar", action: "Take payment", use: "Charge", when: "An appointment, a visit or a sale.", also: [{ verb: "Pay", when: "Only the client, in booking." }], avoid: ["Pay"] },
  { id: "crear", action: "Make something that didn't exist", use: "Create", when: "A campaign, a rule, a template, an account.", also: [{ verb: "Add", when: "Put something into what already exists: a service on the appointment." }, { verb: "Book", when: "If the new thing is an appointment." }], avoid: ["Generate"] },
  { id: "guardar", action: "Keep the changes", use: "Save", when: "A form or an edit.", also: [{ verb: "Done editing", when: "Leave an edit mode that saves on its own." }], avoid: ["Submit", "Apply changes"] },
  { id: "ver", action: "Look at something", use: "See", when: "Show more without leaving where you are: details, all, fewer.", also: [{ verb: "Open", when: "Go to the full profile, another screen or another app: «Open profile», «Open in WhatsApp»." }, { verb: "View", when: "In client booking, where it's the usual word." }], avoid: ["Visualize", "Check out"] },
  { id: "quitar", action: "Take something out", use: "Remove", when: "Take it off a list without destroying it: from the waitlist, a block.", also: [{ verb: "Delete", when: "Destroy it for good: a note, an expense." }, { verb: "Archive", when: "Hide it without deleting it." }, { verb: "Deactivate", when: "Stop offering it without losing it: a service, a barber." }], avoid: ["Erase", "Eliminate", { word: "Disable", use: "Deactivate" }] },
  { id: "anotar", action: "Keep a record", use: "Log", when: "Something that already happened: a call, a reply, a register entry.", also: [{ verb: "Record", when: "Add to a list you keep: an expense, a stock delivery." }], avoid: ["Register"] },
  { id: "cerrar", action: "Call something done", use: "Close", when: "The register, the day, a shift, a panel.", also: [{ verb: "End", when: "Something ongoing: a recurring expense." }, { verb: "Cancel", when: "Call off an appointment, or leave a form without saving." }], avoid: ["Finalize", "Terminate"] },
  { id: "enviar", action: "Send something to someone", use: "Send", when: "A receipt, a link, a campaign, a ticket.", also: [{ verb: "Message", when: "Start a conversation: «Message on WhatsApp»." }, { verb: "Call", when: "By phone." }], avoid: ["Dispatch"] },
  { id: "deshacer", action: "Go back", use: "Undo", when: "Right after an action, in the toast.", also: [{ verb: "Try again", when: "When something failed." }], avoid: ["Revert", "Retry"] },
  { id: "exportar", action: "Get data into a file", use: "Export", when: "A list or a report.", also: [{ verb: "Download", when: "A file that already exists: a receipt, a logo." }, { verb: "Import", when: "Bring data in from a file." }], avoid: [] },
];

/** Los mismos textos que en español, por clave, en su versión en inglés del catálogo. */
export const REFERENCES = [
  { moment: "exito", key: "calendar.conduct.saved", text: "Report saved on {name}'s profile", why: "What was saved and where it went." },
  { moment: "exito", key: "payroll.dispute.sent", text: "Sent: we'll let you know when they answer.", why: "Confirms and says what's next." },
  { moment: "error", key: "cfg.copyFailed", text: "Couldn't copy. Select the text and copy it yourself.", why: "What failed and how to get past it." },
  { moment: "error", key: "feedback.upload.failed", text: "Couldn't upload them. Your comment is still in the form.", why: "Reassures: nothing was lost." },
  { moment: "espera", key: "help.searching", text: "Searching…", why: "One verb, nothing else." },
  { moment: "espera", key: "branding.loading", text: "Loading the brand identity…", why: "Says what's loading." },
  { moment: "dinero", key: "calendar.refund.lead", text: "{paid} was charged. Mark what goes back or type another amount.", why: "The figure first, then what to do." },
  { moment: "dinero", key: "transactions.register.shiftClosed", text: "Shift {shift} closed: the register stays open for the next one.", why: "What happened to the money." },
  { moment: "dinero", key: "calendar.checkout.link.waiting", text: "Link sent. When they pay the {amount}, record it with the button below.", why: "How much is pending and what to do when it lands." },
  { moment: "no-vino", key: "calendar.noShow.title", text: "Mark that {name} didn't show up?", why: "The name and the fact, no blame." },
  { moment: "no-vino", key: "calendar.noShow.hint", text: "It goes in their history and counts in the cancellation rate.", why: "What marking it does." },
  { moment: "no-vino", key: "calendar.insight.noShowRisk", text: "Missed or cancelled {count} of {total} appointments. Confirm it ahead of time.", why: "The figure and what's worth doing." },
  { moment: "logro", key: "metrics.goal.reached", text: "Goal reached!", why: "Short, and the only exclamation." },
  { moment: "logro", key: "book.msg.shop.visitMilestone", text: "{name}, that was your visit number {count}! Thanks for always coming back to {shop}.", why: "Celebrates with the figure that proves it." },
  { moment: "ia", key: "clipper.action.prepaid", text: "The client paid online: check the refund in Transactions.", why: "Warns before applying and says where to look." },
  { moment: "ia", key: "clipper.action.blockClash", text: "There are appointments in that slot: {list}. The block doesn't move them.", why: "States the clash and what it won't do." },
  { moment: "vacio", key: "frontDesk.devices.empty", text: "No kiosks yet. Set one up and enter its code on the branch's tablet.", why: "What's missing and the first step." },
  { moment: "vacio", key: "book.v2.journey.empty", text: "No history at the shop yet.", why: "«Yet»: there will be." },
  { moment: "vacio", key: "transactions.emptySearch", text: "No account matches the search.", why: "Says it's the search, not missing data." },
  { moment: "borrar", key: "calendar.waitlist.removeTitle", text: "Remove {name} from the waitlist?", why: "The right verb and the name." },
  { moment: "borrar", key: "services.category.removeHint_plural", text: "Its services are not deleted: they move to “Uncategorized” ({count}).", why: "What stays and where it goes." },
  { moment: "borrar", key: "expenses.suppliers.removeHint", text: "Their expenses keep the name: what was paid isn't deleted.", why: "Takes away the fear of losing figures." },
  { moment: "reserva", key: "booking.alt.title", text: "Other barbers who can see you", why: "Offers a way out, not a «nothing left»." },
  { moment: "reserva", key: "booking.agenda.whatLead", text: "Pick as many as you like: they're done in the same visit.", why: "Answers the doubt before it comes up." },
  { moment: "reserva", key: "booking.photo.error", text: "We couldn't use that image. Try another photo.", why: "«We» when the platform fails." },
  { moment: "boton", key: "teamMember.action.doneEditing", text: "Done editing", why: "Says what happens." },
  { moment: "boton", key: "book.fu.action.logCall", text: "Log call", why: "The verb from the bank, short." },
  { moment: "boton", key: "transactions.register.closeShift", text: "Close shift {shift}", why: "Says exactly what closes." },
];
