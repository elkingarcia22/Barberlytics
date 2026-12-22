# AgendaWidget en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. Para ver la agenda se abre la plataforma.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/widgets>
- Una sola idea de un vistazo; cada toque abre el sitio justo.

### Android
<https://developer.android.com/design/ui/mobile/guides/widgets>
- Tamaños que se adaptan y un toque que abre la app.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/widgets/>
- `expo-widgets` hace los dos; las líneas de tiempo son solo de iOS.

## Decisión para Vaho

- **Medidas.** Web: Sin medida: no hay widget en la web. App: Pequeño y mediano en iOS, más uno para la pantalla bloqueada. En Android, 3 × 2 celdas.
- **Al tocar.** Web: Abrir la página del calendario. App: Un toque abre la agenda. No hay botones dentro.
- **Estados.** Web: La agenda carga, está vacía o tiene citas. App: Con próxima cita, sin más citas hoy, día sin citas y sin sesión.
- **Disposición.** Web: El calendario ocupa la página entera. App: La sucursal arriba, la hora grande, el cliente y el servicio, y cuántas quedan.
- **Lector.** Web: El calendario se lee por citas. App: El sistema lee los textos en orden.
- **Solo en la app.** Web: Hay que tener la página abierta para ver un cambio. App: En iOS cambia solo al empezar cada cita. En Android dice a qué hora se puso al día.
- **Solo en la web.** Web: La agenda completa, con nombres y pagos. App: Solo el nombre de pila, y en la pantalla bloqueada ni eso.

## Al construirla (22 dic 2026)

- Los textos llegan hechos desde `agendaModel.ts`: el widget corre fuera de la app y no puede leerla.
- `updateAgendaWidget` se llama al leer la agenda y `clearAgendaWidget` al salir. Falta conectarlas a los datos.
- La vista de la doc es una imitación con piezas de la app. El widget de verdad lo dibuja el sistema.

## Dudas abiertas

- ¿El dueño quiere un widget con los ingresos del día? Es dinero a la vista de cualquiera.
