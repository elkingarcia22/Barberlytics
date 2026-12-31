/**
 * Cómo le dice la gente a cada pantalla y a cada ajuste. No se pintan: solo sirven para encontrarlos.
 * Van en español y en inglés juntas, porque en una misma barbería se escribe de las dos formas.
 *
 * Si una búsqueda razonable no encuentra algo, su palabra se suma aquí.
 */
export const SCREEN_WORDS: Readonly<Record<string, string>> = {
  inicio: "inicio home tablero dashboard ventas vendí ingresos facturación indicadores números estadísticas ocupación resumen reportes sales revenue metrics reports",
  mipago: "mi pago ganancias comisión sueldo cuánto llevo renta liquidación earnings pay",
  micartera: "mis clientes fieles portfolio",
  calendario: "agenda citas cita turnos turno reservas agendar día semana appointments appointment schedule bookings",
  clientes: "clientela contactos personas customers clients",
  fidelizacion: "lealtad fidelidad volver loyalty",
  equipo: "barberos barbero empleados personal colaboradores usuarios staff team barbers users",
  servicios: "cortes barba menú carta precios catálogo combos services menu",
  productos: "inventario existencias stock pomadas ceras champú tienda retail products inventory",
  gastos: "egresos compras facturas arriendo expenses costs",
  nomina: "pagos al equipo comisiones sueldos salarios liquidación payroll wages commissions",
  transacciones: "caja cobros pagos ventas recibos reembolsos efectivo tarjeta transactions payments receipts refunds sales",
  docs: "vaho componentes design system",
  configuracion: "ajustes preferencias opciones settings",
  ayuda: "soporte guías artículos manual tutorial preguntas help support",
  // Las pantallas que cuelgan de un módulo y no salen en el menú.
  "clientes-seguimiento": "recuperar perdidos no vuelven mensajes por aprobar tareas llamar follow-up win back",
  "clientes-lista": "todos los clientes base de datos importar exportar list",
  "clientes-barberos": "cartera por barbero clientela de cada barbero",
  "clientes-metricas": "retención regresan vuelven cohortes retention churn",
  "fidelizacion-satisfaccion": "encuestas calificaciones reseñas opiniones quejas estrellas surveys reviews ratings satisfaction",
  "fidelizacion-momentos": "cumpleaños aniversario primera visita agradecer birthday moments",
  "fidelizacion-campanas": "promociones marketing descuentos difusión whatsapp masivo campaigns promotions",
  "fidelizacion-metricas": "resultados de fidelización loyalty metrics",
  "equipo-horarios": "horario turnos jornada horas shifts working hours schedule",
  "equipo-ausencias": "vacaciones permisos incapacidad días libres descanso time off holidays vacations",
  "equipo-niveles": "categorías junior senior master levels",
  "equipo-orden": "columnas del calendario orden de barberos barbers",
  "equipo-fila": "sin cita walk-in turno siguiente lineup",
};

export const SETTING_WORDS: Readonly<Record<string, string>> = {
  negocio: "dirección teléfono barbería empresa zona horaria redes business profile address",
  identidad: "logo isologo imagen nombre marca brand",
  sucursales: "sedes locales tiendas puntos locations branches",
  cierres: "horario festivos feriados apertura cerrado hours holidays closures",
  agendamiento: "reserva política cancelación anticipo depósito booking cancellation deposit",
  "centro-notificaciones": "whatsapp sms correo notificaciones confirmación mensajes reminders notifications",
  mensajes: "sms saldo paquete historial enviados correos whatsapp messages balance log texts",
  empresa: "nit rut razón social fiscal legal company",
  precios: "divisa pesos dólares currency prices",
  impuestos: "iva tasas tax taxes vat",
  propinas: "tip tips",
  "tarifa-tarjeta": "comisión tarjeta crédito recargo card fee surcharge",
  dispositivos: "terminal datáfono pos lector devices terminals",
  pagos: "stripe pasarela cobrar en línea gateway online payments",
  cupones: "descuentos códigos promoción coupons discounts",
  marketing: "referidos cumpleaños reseñas automáticos referrals automated messages",
  comisiones: "porcentaje barbero commissions percentage",
  nomina: "quincena semana fecha de pago ciclo payroll pay cycle",
  preferencias: "mi cuenta mis datos preferencias formato de hora idioma avisos notificaciones sonido sincronizar calendario google apple outlook my account preferences language time format notifications calendar sync",
  "inicio-sesion": "contraseña clave código acceso correo de respaldo login password sign in",
  "agendamiento-online": "página de reservas widget enlace booking page link",
  permisos: "roles accesos qué puede ver permissions access",
  facturacion: "plan suscripción factura tarjeta billing subscription invoice",
  "eliminar-cuenta": "eliminar cerrar cuenta delete account",
  personalizacion: "tema color colores modo oscuro claro apariencia tipografía letra idioma inglés theme dark mode appearance language font",
};

/** Palabras que valen lo mismo en cualquier resultado: un servicio, un producto o un ajuste. */
export const SHOP_SYNONYMS: readonly (readonly string[])[] = [
  ["celular", "telefono", "movil", "phone"],
  ["corte", "cortes", "haircut", "cut"],
  ["barba", "beard", "afeitado", "afeitada", "shave"],
  ["pelo", "cabello", "hair"],
  ["champu", "shampoo"],
  ["pomada", "cera", "gel", "pomade", "wax"],
  ["tinte", "color", "coloracion", "dye"],
  ["nino", "ninos", "infantil", "kids"],
  ["degradado", "desvanecido", "fade"],
  ["combo", "paquete", "bundle"],
];

/** Lo que se quiere hacer, no lo que se busca: ayuda, pero no hace falta que esté («cambiar logo» es el logo). */
export const ACTION_WORDS: readonly string[] =
  "cambiar editar ver abrir ir buscar crear agregar anadir nuevo nueva configurar ajustar quitar borrar poner mostrar change edit see open go find create add new set configure remove show".split(" ");

/** «cliente andrés» busca a Andrés solo entre los clientes. */
export const KIND_WORDS: Readonly<Record<string, "customers" | "team" | "services" | "products" | "appointments">> = {
  cita: "appointments",
  citas: "appointments",
  appointment: "appointments",
  appointments: "appointments",
  cliente: "customers",
  clienta: "customers",
  client: "customers",
  customer: "customers",
  barbero: "team",
  barbera: "team",
  barber: "team",
  servicio: "services",
  service: "services",
  producto: "products",
  product: "products",
};
