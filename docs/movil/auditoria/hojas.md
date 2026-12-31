# Hojas, avisos y navegación · auditoría

Reglas: [`REGLAS.md`](../REGLAS.md), sobre todo la 5. Medido con una prueba que abre cada pantalla y toca sus botones a 375 px en
claro y a 320 px en oscuro; lo que promete toda ventana queda en `e2e/ventanas-movil.spec.ts`.

## Cómo quedó hecho

- **Lo deciden las piezas, no las pantallas.** Por debajo de 1024 px, `Sheet`, `DrawerShell`, `ModalShell`, `Popover` y
  `DropdownMenu` son hojas y llevan `data-compact-sheet`. El aspecto y el teclado viven en `src/styles/compact-sheets.css`; la pila,
  en `src/components/ui/compact-sheet.tsx`. En escritorio no aplica ninguna regla.
- **Tres clases:** `step` (hoja; si abre otra, la nueva la reemplaza con «Volver»), `page` (pantalla, para un detalle) y `menu`
  (hoja de acciones).
- **Pie:** una línea, 48 px de alto y el principal con el ancho que sobra. Sube con el teclado (`visualViewport`).
- **Cambios sin guardar:** deslizar, tocar fuera o cancelar pregunta «¿Descartar los cambios?».

## Lo que cambió de la regla 5 al construir

- La **hoja de acciones** y la **alerta** sí salen encima de otra hoja. Duran un toque y cierran solas; esconder lo de debajo hacía
  perder de vista sobre qué se actúa. Es lo que hace el sistema en iOS y Android.
- «Cancelar» va a la **derecha** del título en la web. A la izquierda está «Volver», y juntos se confundían.

## Dónde se lee en la doc

| patrón | dónde |
|---|---|
| Hoja si se llena, pantalla si se mira | Guía «Ventanas» › En móvil; «Detalle» › En móvil; ficha `drawer-shell` |
| Un segundo paso reemplaza al primero; la alerta y el menú salen encima | Guía «Ventanas» › En móvil; fichas `drawer-shell` y `dialog` |
| Dónde va «Cancelar» y cuándo pregunta | Guía «Ventanas» › En móvil; fichas `drawer-shell` y `form-drawer` |
| Un principal en una línea; el aviso, en el cuerpo | Guía «Ventanas» › En móvil; ficha `drawer-shell` |
| El nombre se lleva el ancho en una lista de la hoja | Ficha `drawer-shell` |
| Globo, menú y alerta | Fichas `popover`, `dropdown-menu` y `confirm-dialog` |
| Buscar ocupa la pantalla | Fichas `global-search` y `command` |
| Pasos y pestañas | Fichas `stepper` y `thema-tabs` |
| Por atender, con un solo «Volver» | Ficha `attention-center` |

## Ventanas de la web

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Confirma que eres tú · `auth/StepUpHost` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Clientes de una cifra de Mi cartera · `barber/MyPortfolioPage` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Tu nombre, al comentar la reserva · `booking/comments/ReviewerNameDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Todas las ventanas de la reserva en línea · `booking/flow/BookingOverlay` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Fotos del local · `booking/flow/GalleryViewer` | Se usa igual: visor a pantalla completa | Nada | Nada | no hacía falta |
| Propina y datos de pago · `booking/flow/PaymentPanel` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Datos de prueba de la vista previa · `booking/preview/DemoHints` | Se transforma: globo a hoja | El globo se salía de la pantalla | Hoja con título y cierre, por `PopoverContent` | no hacía falta: solo sale en la vista previa del escritorio |
| Categorías (Servicios y Productos) · `catalog/CategoriesDrawer` | Se transforma: lista en hoja; crear y editar reemplazan a la lista | El nombre quedaba en «Cor…» a 320 px por la cuenta, la insignia y dos botones; el formulario tenía dos «Atrás» | La cuenta baja a la segunda línea, editar y borrar van en «⋮» y el formulario trae un solo «Volver» arriba (abierta a 375 y 320) | hecho |
| Borrar una categoría · `catalog/CategoriesDrawer` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Comentarios de la plataforma · `comments/PlatformComments` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| WhatsApp a varios clientes · `customers/CustomerBulkWhatsAppDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Crear o editar cliente · `customers/CustomerFormDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Fórmula de un corte · `customers/CustomerFormulasTab` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Quitar una fórmula · `customers/CustomerFormulasTab` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Agregar acompañante · `customers/CustomerHistoryTabs` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Quitar acompañante · `customers/CustomerHistoryTabs` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Importar clientes · `customers/CustomerImportDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Agregar nota · `customers/CustomerNoteDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Permiso y retiro de datos de salud (2) · `customers/CustomerPrivacy` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Anotar una solicitud de datos · `customers/CustomerPrivacy` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Borrar los datos del cliente · `customers/CustomerPrivacy` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Dar el permiso de promociones · `customers/CustomerRelationship` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Etiquetar a varios · `customers/CustomerTagDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Escribir por WhatsApp · `customers/CustomerWhatsAppDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Anotar o editar una fórmula · `customers/FormulaDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Solicitudes de datos · `customers/PrivacyRequestsDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Armar un grupo con condiciones · `customers2/BookConditionsDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Bloquear y borrar clientes (2) · `customers2/BookListDialogs` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Bloquear y borrar desde la ficha (2) · `customers2/BookProfileActions` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Vistazo del cliente · `customers2/BookProfilePeek` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (abierta a 375) | hecho |
| El caso de un cliente (Seguimiento y Momentos) · `customers2/FollowUpCaseDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (abierta a 375) | hecho |
| Vista previa del mensaje · `customers2/FollowUpMessageCard` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Qué contestó · `customers2/FollowUpReplyDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Revisar y enviar mensajes · `customers2/FollowUpReviewDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Configurar Seguimiento (cargando y lista) · `customers2/FollowUpRulesDrawer` | Se transforma: ajustes a hoja completa | Tres botones en el pie | «Cancelar» arriba, un «Guardar» y «Volver» en cada página (lo pone la pieza; esta no la abrí) | hecho |
| Cómo se cuenta · `customers2/retention/RetentionPage` | Se transforma: globo a hoja | El globo se salía de la pantalla | Hoja con título y cierre, por `PopoverContent` (abierta a 375) | hecho |
| Cartera de un barbero · `customers2/retention/RetentionPanels` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Satisfacción de un cliente · `customers2/satisfaction/SatisfactionDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (abierta a 375) | hecho |
| Descartar mensajes por aprobar · `customers2/useDiscardConfirm` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Anotar la actitud · `customers2/v2/ConductReportDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Con un barbero · `customers2/v2/JourneyBarbers` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Una visita · `customers2/v2/JourneyHistory` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Detalle de una métrica · `customers2/v2/MetricsDetailDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (abierta a 375) | hecho |
| Un contacto · `customers2/v2/ProfileTouches` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Visitas de una cifra · `customers2/v2/VisitListDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Un producto que lleva · `customers2/v2/VisitProducts` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Un servicio que pide · `customers2/v2/VisitServices` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Plantillas de tablero · `dashboard/DashboardPage` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Registrar o editar gasto · `expenses/ExpenseFormDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Borrar un gasto · `expenses/ExpensesPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (abierta a 375 y 320) | hecho |
| Borrar un proveedor · `expenses/SuppliersView` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Nuevo proveedor · `expenses/SuppliersView` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Configurar Fidelización · `loyalty/LoyaltySettingsDrawer` | Se transforma: ajustes a hoja completa | Tres botones en el pie | «Cancelar» arriba, un «Guardar» y «Volver» en cada página (lo pone la pieza; esta no la abrí) | hecho |
| Detalle de una gráfica de campaña · `marketing/CampaignChartDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Campaña por WhatsApp, en tres pasos · `marketing/CampaignDrawer` | Se transforma: pasos en una hoja completa | «Siguiente · 1 clientes», y «Atrás» competía con el principal | Un botón por paso, «Volver» en la cabecera y pregunta antes de salir (lo pone la pieza; esta no la abrí) | hecho |
| Quitar un ajuste · `payroll/PayrollAdjustments` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Cancelar un préstamo · `payroll/PayrollLoans` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Nómina de una persona · `payroll/PayrollMemberDrawer` | Se transforma: detalle a pantalla con «Volver» | Era una hoja casi entera, con X y un pie de varias filas | Ocupa la pantalla, con «Volver» y el pie en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Aprobar, pagar y reabrir la nómina (3) · `payroll/PayrollRunBar` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Quitar un pago de renta · `payroll/RentPayments` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Esto no cuadra · `payroll/barber/PayDisputes` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Personalización · `personalization/PersonalizationPanel` | Se transforma: panel lateral a hoja | Pie con botones de alto distinto | Hoja con asa; los botones del pie miden 48 (lo pone la pieza; esta no la abrí) | hecho |
| Crear o editar producto · `products/ProductFormDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Borrar un producto · `products/ProductProfilePage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (abierta a 375 y 320) | hecho |
| Borrar productos · `products/ProductsPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Historial de existencias · `products/StockHistoryDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes | Hoja con asa; es una lista corta para consultar, sin acciones (lo pone la pieza; esta no la abrí) | hecho |
| Mover existencias · `products/StockMovementDialog` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Recursos especiales · `services/ResourcesDrawer` | Se transforma: lista en hoja; crear y editar reemplazan a la lista | El nombre quedaba en «Cor…» a 320 px por la cuenta, la insignia y dos botones; el formulario tenía dos «Atrás» | La cuenta baja a la segunda línea, editar y borrar van en «⋮» y el formulario trae un solo «Volver» arriba (abierta a 375 y 320) | hecho |
| Borrar un recurso · `services/ResourcesDrawer` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Crear o editar servicio y combo · `services/ServiceFormDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Borrar un servicio · `services/ServiceProfilePage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (abierta a 375 y 320) | hecho |
| Borrar servicios · `services/ServicesPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Agregar o editar en Configuración (cupones, cierres, impuestos…) · `settings/SettingsListParts` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Borrar en Configuración · `settings/SettingsListParts` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (abierta a 375 y 320) | hecho |
| Borrar la cuenta · `settings/sections/DeleteAccountSettings` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Quitar el correo de respaldo · `settings/sections/LoginSettings` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Registrar ausencia · `team/AbsenceRequestDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Rechazar una ausencia · `team/AbsencesPage` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Cancelar una ausencia · `team/AbsencesPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Activar equipo en la sucursal · `team/ActivateTeamDrawer` | Se transforma: hoja completa | El nombre quedaba en una letra a 320 px | El rol baja a la segunda línea; queda el nombre y el interruptor (abierta a 375 y 320) | hecho |
| Crear miembro · `team/CreateMemberDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Editar el turno de un día · `team/EditShiftDrawer` | Se transforma: panel lateral a hoja | Pie con botones de alto distinto | Hoja con asa; los botones del pie miden 48 (lo pone la pieza; esta no la abrí) | hecho |
| Cargar miembros · `team/ImportMembersDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (abierta a 375 y 320) | hecho |
| Borrar un nivel · `team/LevelsPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Crear o editar nivel · `team/LevelsPage` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Borrar o inactivar a alguien · `team/MemberProfilePage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Salir sin crear · `team/MemberWizardPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Desactivar personas · `team/TeamHomePage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Borrar un turno · `team/WorkHoursPage` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Ajustes de un servicio · `team/forms/ServicesForm` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |
| Quitar un cierre · `team/hours/ClosuresView` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Crear horario · `team/hours/PlanDrawer` | Se transforma: formulario a hoja completa | Pie con dos botones que se partían, tapado por el teclado; al deslizar se perdía lo escrito | «Cancelar» arriba, un botón abajo que sube con el teclado y pregunta antes de descartar (lo pone la pieza; esta no la abrí) | hecho |
| Quitar un horario o plantilla · `team/hours/SchedulePlansView` | Se usa igual: confirmar es una alerta | Los botones se partían en dos líneas | `ConfirmDialog`: dos botones iguales en una línea (lo pone la pieza; esta no la abrí) | hecho |
| Reglas del nivel y subir de nivel (2) · `team/operations/LevelRules` | Se transforma: hoja al alto de su contenido | Ventana con márgenes, pie en dos filas y sin subir con el teclado | Hoja pegada abajo, «Cancelar» arriba y un solo botón (lo pone la pieza; esta no la abrí) | hecho |

### Agenda (solo inventario, la lleva otro chat)

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Cita (detalle y cobro) · `calendar/AppointmentDrawer` | Se transforma: detalle a pantalla | Se abre como hoja; el pie propio (`PanelFooter`) puede llevar dos botones; falta `compactAs="page"` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Editar un rato bloqueado · `calendar/BlockOptionsDialog` | Se transforma: hoja de acciones | Ya sale como hoja; revisar que quede un solo principal | Hereda la hoja y el pie en una línea | hecho (24 dic): mirada a 320 px, nada que cambiar |
| Asistente de la agenda · `calendar/CalendarAssistantDrawer` | La reemplaza otra: el chat de Clipper | Hoja; debería abrir Clipper con el contexto del día | Hereda la hoja y el pie en una línea | hecho (24 dic): mirada a 320 px, nada que cambiar. Clipper está en la cabecera de la cita |
| Cobrar con cita abierta, quitar bloqueo, cancelar y no llegó (3) · `calendar/CalendarPage` | Se usa igual: alerta | Heredan los dos botones en una línea; en «Cancelar la cita» revisar que los textos quepan a 320 | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Buscar en la agenda · `calendar/CalendarSearch` | Se transforma: pantalla de búsqueda | Usa `PopoverAnchor`: sigue anclado al campo | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Menú de la barra · `calendar/CalendarToolbar` | Se transforma: hoja de acciones | Hereda la hoja de acciones | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Qué se ve en la agenda · `calendar/CalendarViewOptions` | Se transforma: hoja «Ver» | Hereda la hoja; el ancho fijo de dentro por revisar | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Cobrar · `calendar/CheckoutDrawer` | Se transforma: hoja completa | Falta `compactAs="full"` y `confirmDiscard` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Propina · `calendar/CheckoutDrawer` | Se transforma: segundo paso de Cobrar | Ya reemplaza a la hoja de debajo; falta «Cancelar» arriba | Hereda la hoja y el pie en una línea | hecho (24 dic): mirada a 320 px, nada que cambiar. Al ser el segundo paso, arriba lleva «Volver» |
| Cobros pendientes · `calendar/CollectionsDrawer` | Se transforma: pantalla | Falta `compactAs="page"` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Crear cita · `calendar/CreateAppointmentDrawer` | Se transforma: hoja completa | Falta `compactAs="full"`, `compactCancelLabel` y `confirmDiscard` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Elegir equipo · `calendar/TeamPicker` | Se transforma: más de siete, pantalla con buscador | Hereda la hoja con buscador | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Lista de espera y quitar a alguien · `calendar/WaitlistDrawer` | Se transforma: pantalla; quitar es alerta | Falta `compactAs="page"` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Horas de trabajo · `calendar/WorkHoursDrawer` | Se transforma: pantalla | Falta `compactAs="page"` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Más opciones al cerrar la visita · `calendar/AfterVisit` | Se transforma: hoja de acciones | Hereda la hoja | Hereda la hoja y el pie en una línea | hecho (24 dic): «Borrar la venta» va en rojo |
| Quitar un reporte de actitud · `calendar/ClientConduct` | Se usa igual: alerta | Hereda la alerta | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Más acciones de la cita · `calendar/PanelBody` | Se transforma: hoja de acciones | Hereda la hoja | Hereda la hoja y el pie en una línea | hecho (24 dic): mirada a 320 px, nada que cambiar |
| Cambiar un dato de la cita · `calendar/StageParts` | Se transforma: hoja corta | Hereda la hoja | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Escribir al cliente y mensajes · `calendar/WriteMenu, AppointmentMessages` | Se transforma: hoja de acciones | Hereda la hoja de acciones | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Agregar a la cuenta · `calendar/AddMenu` | Se transforma: hoja de acciones | Hereda la hoja de acciones | Hereda la hoja y el pie en una línea | hecho (24 dic): mirada a 320 px, nada que cambiar |
| Borrar una nota · `calendar/ClientNotes` | Se usa igual: alerta | Hereda la alerta | Hereda la hoja y el pie en una línea | hecho (24 dic): hereda la hoja; no se abrió en esta pasada |
| Panel del día · `calendar/DayPanel` | Se transforma: pantalla | Falta `compactAs="page"` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |
| Ausencias desde la agenda · `calendar/TimeOffDrawer` | Se transforma: hoja completa | Falta `compactAs="full"` y `confirmDiscard` | Hereda la hoja y el pie en una línea | hecho: ver `agenda.md` |

### Caja (la hizo el chat de operación)

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Una cuenta · `transactions/AccountDrawer` | Se transforma: detalle a pantalla | Falta `compactAs="page"` | Pantalla con «Volver» y el pie en una línea; lo demás, en «⋯» | hecho |
| Libro de pagos · `transactions/LedgerDrawer` | Se transforma: detalle a pantalla | Falta `compactAs="page"`; la lista no cabe como tabla | Pantalla con «Volver»; el tipo va escrito bajo el nombre y ya no como insignia | hecho |
| Devolver un pago · `transactions/RefundDialog` | Se transforma: hoja al alto | Hereda de `FormDrawer` | Hoja con «Cancelar» arriba y el botón rojo abajo; revisada a 375 y 320 | hecho |
| Cierre de caja · `transactions/RegisterCloseDrawer` | Se transforma: hoja completa | Falta `compactAs="full"`, `compactCancelLabel` y `confirmDiscard` | Hoja completa con «Cerrar el día» fijo abajo; pregunta antes de perder un conteo. Cerrada, solo se mira | hecho |

## Ventanas de la app

Revisadas en el código de `apps/mobile/src/app`; no se abrieron en un teléfono.

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Cliente nuevo, editar y nota (3) · `cliente/…` | Se transforma: hoja completa | Nada: `FormSheet` ya trae «Cancelar» arriba, un botón y la pregunta | Nada | no hacía falta |
| Cita nueva, editar, cobrar y bloquear (4) · `cita/…` | Se transforma: hoja completa | Son de la Agenda y de la Caja | Solo inventario | hecho (24 dic): las cubren `agenda-completa.spec.ts` y `caja.spec.ts` de la app |
| Tu cuenta · `cuenta` | Se transforma: hoja a media altura que crece | Nada | Nada | no hacía falta |
| Elegir de una lista · `seleccion/[id]`, `seleccion-hoja/[id]` | Se transforma: pantalla con buscador | Nada | Nada: hasta siete usa la hoja corta | no hacía falta |
| Filtros · `filtros/[id]` | Se transforma: hoja | Nada | Nada | no hacía falta |
| Procesos · `procesos` | Se transforma: hoja | Nada | Nada | no hacía falta |
| Avisos de un tema · `avisos/[topic]` | Se transforma: hoja al alto | Nada | Nada | no hacía falta |
| Por atender · `atencion/[id]` | Se transforma: pantalla con «Atrás» | Nada | Nada: ya cumple | no hacía falta |
| Buscar · `buscar` | Se transforma: pantalla | Nada | Nada | no hacía falta |
| Comentario · `comentario/[id]` | Se transforma: hoja completa | Nada | Nada | no hacía falta |
| Clipper, historial y voz · `agente/…` | Se transforma: pantalla modal | Nada | Lo lleva el chat de cabecera | no hacía falta |
| Hoja de acciones · `ActionSheetPanel` (y el menú de la web chica) | Se usa igual | El texto empezaba a 24 del borde y «Cancelar» a 12 | Todo empieza a 16 | hecho |
| Menú «⋮» de una fila en la web chica · `DataListBlock` y `RowActionsMenu` | Se transforma: hoja de acciones | Con las listas nuevas, tocar el «⋮» ponía la lista a marcar y la hoja no llegaba a abrirse | La hoja se abre y la lista sigue igual; la acción cae sobre esa fila. Margen de 16 | hecho, con prueba |
| Cierres con `asChild` · «⋮», filtros de las listas, `FilterPanel` y `ModalShell` | Se usa igual | La zona de toque del cierre cubría la hoja: tocar una opción o un filtro la cerraba | La zona se queda en su botón (`compact-sheets.css`) | hecho, con toques de verdad en el navegador |
| Hoja del «⋯» · `ScreenMenu` | Se usa igual | Con un bloque y lo peligroso, «Acciones» salía dos veces | Un bloque va sin título; con varios, la hoja se llama «En esta pantalla» | hecho, con prueba |
| Filas de ajustes · `SettingsRow` y `SettingsSwitch` | Se adapta | El interruptor bajaba debajo de su nombre | Se queda a la derecha; los demás controles bajan | hecho, con prueba en el navegador |
| Botón «⋮» · `RowActionsMenu` | Se usa igual | Se tocaba en 28 px: dentro de un disparador el botón pierde su `data-slot` y la regla de 44 no lo encuentra | Lleva `tap-target`: 44 de toque, 28 de dibujo | hecho, con toques de verdad. Falta mirar los demás botones que abren algo |
| Panel de una tarea · `panel/[id]` | Se transforma: modal con su propia pila | Nada | Nada: los pasos van dentro, con «Atrás» | no hacía falta |
| Plantillas · `plantillas/[id]` | Se transforma: modal con su propia pila | Nada | Nada | no hacía falta |
| Visor de fotos · `visor/[id]` | Se usa igual | Nada | Nada | no hacía falta |
| Pruebas · `hoja-prueba`, `formulario-prueba`, `nota-prueba` | Se transforma | Nada: solo existen en la app de piezas | Nada | no hacía falta |
| Alerta y hoja de acciones del sistema | Se usa igual | Se rediseñaron el 22 dic en otro chat | Nada | no hacía falta |
| Detalle · `detalle/[id]` | Se transforma: pantalla con «Atrás» | Se abría como hoja a media altura | Es una pantalla de la pila | hecho |

## Piezas

Las 37 fichas se abrieron a 375 px, en «Web» y en «Móvil»: ninguna se sale de la pantalla.

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `confirm-dialog` | Se usa igual: alerta | Los dos botones se partían en dos líneas | Dos botones iguales en una línea; se apilan solo si el texto no cabe. «Seguir editando» pasó a «Seguir aquí» para caber a 320 px | hecho |
| `drawer-section` | Se usa igual | Nada | Nada | no hacía falta |
| `drawer-shell` | Se transforma: hoja, formulario completo o pantalla | Pie en dos filas y tapado por el teclado; cerraba sin preguntar | `compactAs`, `compactCancelLabel`, `confirmDiscard` y `compactBack`; el pie sube con el teclado | hecho |
| `modal-shell` | Se transforma: hoja al alto; `full`, pantalla | Ventana con márgenes y pie en dos filas. `full` salía corrida media pantalla | Hoja con cabecera fija y un solo principal; `full` tapa la pantalla | hecho, con prueba |
| `record-modal` | Se transforma: pantalla | Salía corrida media pantalla: hereda de `modal-shell` | Tapa la pantalla; también el mapa ampliado (`heatmap-explorer`) | hecho, con prueba |
| `side-panel-shell` | Se transforma: hoja o pantalla | No dejaba elegir pantalla ni pedía confirmar | Las mismas opciones que `DrawerShell` | hecho |
| `template-catalog-drawer` | Se transforma: pantalla de galería | Nada | Nada | no hacía falta |
| `truncation-tooltip` | No va: no hay puntero | «Móvil» enseñaba la de la web | Campos puso el texto entero, vivo | hecho |
| `attention-center` | Se transforma: temas y casos en pantallas | Una hoja con flecha y equis a la vez | Pantalla con un solo «Volver» que sube un nivel | hecho |
| `attention-strip` | Se usa igual | Nada | Nada | no hacía falta |
| `empty-state` | Se usa igual | Nada | Nada | no hacía falta |
| `empty-state-action-button` | Se usa igual | Nada | Nada | no hacía falta |
| `screen-skeletons` | Se usa igual | Nada | Nada | no hacía falta |
| `spinner` | Se usa igual | Nada | Nada | no hacía falta |
| `thema-toaster` | Se transforma: aviso arriba en la app | Nada | Nada | no hacía falta |
| `feedback-campaign` | Se transforma: hoja, sin recorrido | Nada | Nada | no hacía falta |
| `feedback-dialog` | Se transforma: hoja | Pie de dos filas con la nota en medio | Hoja con un botón; la nota pasa al cuerpo | hecho |
| `feedback-launcher` | La reemplaza otra: «Contar algo» en «Más» | Nada | Nada | no hacía falta |
| `guided-tour` | La reemplaza otra: la hoja de la campaña | «Móvil» enseñaba el recorrido de la web | «Móvil» enseña su reemplazo, vivo (lo hizo campos) | hecho |
| `breadcrumbs` | La reemplaza otra: «Atrás» y el título | «Móvil» enseñaba las migas | «Móvil» enseña su reemplazo, vivo (lo hizo campos) | hecho |
| `scrollspy` | La reemplaza otra: pestañas arriba | «Móvil» enseñaba el índice, cortado | «Móvil» enseña su reemplazo, vivo (lo hizo campos) | hecho |
| `thema-product-header` | La reemplaza otra: la cabecera de la pantalla | «Móvil» enseñaba la de la web, cortada | «Móvil» enseña su reemplazo, vivo (lo hizo campos) | hecho |
| comment-layer, comments-panel y comments-toggle | No va en la app: la revisión es de la web | «Móvil» enseñaba el panel de la web | «Móvil» enseña su reemplazo, vivo (lo hizo campos) | hecho |
| `global-search` | Se transforma: pantalla de búsqueda | Ventana flotante que no cabía con el teclado abierto | `CommandDialog` ocupa la pantalla | hecho |
| `pagination-shell` | Se transforma: la lista carga al llegar al final | Nada en la app | Nada | no hacía falta |
| `search-field` | Se usa igual | Nada | Nada | no hacía falta |
| `stepper` | Se transforma: «Paso 2 de 4» y una barra | Los círculos se cortaban a la derecha | `Stepper` cambia solo bajo 1024 px; en vertical sigue igual | hecho |
| `tabs-nav` | La reemplaza otra: control segmentado | Nada | Nada | no hacía falta |
| `thema-tabs` | Se transforma: tira que se desliza | Con contadores, los nombres se montaban | Cada pestaña mide lo suyo y la elegida queda a la vista | hecho |
| `thema-mobile-tab-bar` | Se usa igual: las pestañas del sistema | La lleva el chat de cabecera | Nada | no hacía falta |
| `page-header` | Se transforma: cabecera de la pantalla | La muestra de la web se cortaba por la izquierda a 375 y «Móvil» abría en «No tienes acceso» | La muestra cabe en su marco y «Móvil» abre en una cabecera; la pieza la hizo cabecera | hecho |
| `section-header` | Se usa igual | Nada | Nada | no hacía falta |
| `action-tile` | Se usa igual | Nada | Nada | no hacía falta |
| `icon-tile` | Se usa igual | Nada | Nada | no hacía falta |
| `tag` | Se usa igual | Nada | Nada | no hacía falta |

## El «atrás» del teléfono en la web

- Cierra la ventana de encima, una por vez, en todas las hojas, las alertas y los visores. Vive en `src/components/ui/back-button.tsx`.
- Con una página de dentro abierta (`compactBack`) vuelve un paso, igual que «Volver»: de «Reagendar» a la cita, no a la agenda.
- El navegador avisa con `CloseWatcher` y la ventana responde como a Escape: pregunta si hay algo escrito. Si está guardando
  (`closeDisabled`), no la cierra nada: ni «atrás», ni deslizar, ni tocar fuera.
- El historial no se toca. Por eso la flecha «atrás» del propio navegador sí cambia de pantalla, y la ventana se va con ella.
- Vale para el botón y el gesto de Android en Chrome y Samsung desde la 126 y Firefox desde la 149. En uno más viejo, «atrás» sale de la
  pantalla, como antes. En iPhone no está comprobado: cuenta con que deslizar desde el borde cambie de pantalla.
- Probado imitando el aviso del navegador en Chromium: unas 150 ventanas de 18 pantallas a 375 px. Falta un teléfono de verdad.

## Los botones que piden 44 px de toque

**Resuelto el 23 dic 2026.** La regla de `globals.css` busca `data-slot="button"`, y un `Button` dentro de un disparador con `asChild`
(`PopoverTrigger`, `DropdownMenuTrigger`, `TooltipTrigger`…) pierde ese nombre. Ahora `Button` lleva siempre la clase `tap-target`, que no se
pierde: no hay que ponerla a mano en cada sitio, y `globals.css` no cambió.

- La «i» de `MetricCard` no faltaba: ya tenía sus 44 px. En una tarjeta que se abre (`onOpen`) no respondía; corregido en `useTapTooltip`.
- Los que van pegados crecen de verdad con el dedo (`pointer-coarse:size-11`), porque la zona invisible de uno tapaba la del vecino: «Actividad» y
  «Clipper» en la cita, las flechas de la ficha rápida del cliente y las acciones en lote de `DataListHeader`.
- Medido con el dedo imitado a 375 y a 1180 px, en 17 pantallas, la cita y los comentarios: ninguno se queda sin zona.
- Siguen a menos de 44 px de ancho útil las flechas de `PeriodStepper` en tableta: se reparten el espacio con la fecha, que va pegada.

**Propuesto a ingeniería:** en `vite.config.ts`, `server.watch.ignored` con `path.resolve(__dirname, ".claude/worktrees/**")`, para
que lo que guarda otra sesión no recargue el 5195. El archivo está protegido y no se tocó.
