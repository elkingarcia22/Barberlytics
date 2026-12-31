# Vaho en otra app

Vaho se puede instalar dentro de una app que ya tiene sus estilos (Bootstrap, MUI) y cambiar pieza por pieza, sin
que las pantallas que aún no se tocan cambien. Para eso hay un build aparte; la app y la doc de Vaho no lo usan.

## Construir el paquete

```bash
npm run build:embedded              # dist-embedded/barberlytics-vaho-<versión>.tgz
npm run build:embedded -- --rapido  # sin tipos, para probar un cambio
npm run e2e:embedded                # Vaho dentro de una app con estilos hostiles; prueba lo último construido
```

La versión es la de `package.json`: súbela antes de entregar un paquete nuevo.

## Instalarlo

Pide **React 19**. Con React 18 compila, pero los popovers salen de la pantalla y se pierden los `ref`.

```bash
npm install react@19 react-dom@19 ./barberlytics-vaho-<versión>.tgz
```

En `barberlytics-web`, `@mui/x-date-pickers` 6, `ckeditor4-react` y `@testing-library/react` 13 no declaran React 19, y npm se
detiene. Mientras se actualizan, instala con `--legacy-peer-deps` y prueba a mano las pantallas que los usan.

## Montarlo

Una vez, arriba del árbol:

```jsx
import "@barberlytics/vaho/styles.css";
import { VahoEmbedded } from "@barberlytics/vaho";

<VahoEmbedded locale={i18n.language.startsWith("en") ? "en" : "es"}>
  <App />
</VahoEmbedded>;
```

`VahoEmbedded` **sigue** a la app, no la manda: toma claro u oscuro de la clase `dark` del `<html>`, usa el idioma que le
pasas y no guarda nada en el navegador. En el `<html>` solo escribe sus variables de CSS.

| Prop | Qué es | Si no la pasas |
|---|---|---|
| `locale` | `"es"` o `"en"` | obligatoria |
| `preset` | el tema | `BARBERLYTICS_PRESET`: el azul `#3165CC` y los grises de la app actual |
| `fontFamily` | la letra; la carga la app | `"Source Sans 3"` |

No montes aquí `ThemeProvider` ni `LocaleProvider`: esos sí guardan la elección y cambian el documento.

El primario es el azul porque también pinta enlaces y pestañas, y el amarillo sobre blanco no se lee. Para el botón principal en
amarillo:

```jsx
import { accentStyle, Button } from "@barberlytics/vaho";

<Button style={accentStyle}>Guardar</Button>;
```

## Reemplazar una pieza

Cambia por dentro el componente compartido de la app y **conserva sus props**: las pantallas que lo usan no se enteran.

```jsx
// Antes dibujaba un <button className="btn …">
export default function PrimaryButton({ text, onClick, disabled }) {
  return <Button style={accentStyle} onClick={onClick} disabled={disabled}>{text}</Button>;
}
```

## Cómo queda aislado

- Cada elemento que dibuja Vaho lleva la clase `vaho` y las suyas salen con prefijo: `p-4` es `vh-p-4`. Un
  `.p-4 { … !important }` de Bootstrap no lo alcanza, y las reglas de Vaho no actúan donde no está la marca.
- Lo que la app mete **adentro** de una pieza (un formulario viejo en un `DialogContent`) conserva sus estilos. Solo hereda la
  letra, el color y el interlineado de la pieza, como heredaría de cualquier contenedor.
- `className` en una pieza de Vaho acepta las utilidades que Vaho ya usa (`className="p-4"`, sin prefijo) y clases propias
  de la app. Una utilidad que Vaho no usa no existe en la hoja. No sumes otro Tailwind para tenerla.
- Una regla de la app sobre etiquetas (`label { margin-bottom }`) no afecta a Vaho. Sí lo haría una con `!important` o con
  más de un `id`; si aparece, se corrige en la app.
- `src/embedded/` tiene el código; `scripts/lib/embeddedCss.mjs`, el tratamiento de la hoja.

## Qué trae y qué no

Todo lo que exporta `src/index.ts`, incluida la agenda (`ResourceDayGrid`, `ScheduleEventCard`, `MonthOccupancyGrid`,
`TimeSlotPicker`…). Salen también `chat`, `comments`, `templates` y `feedback-loop`, pero son de la doc: no las montes en la app.

No trae las pantallas de la app de Vaho (`src/features`): esperan otra API.
