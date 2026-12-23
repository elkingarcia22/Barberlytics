import { Image } from "expo-image";
import * as React from "react";
import { View } from "react-native";

import { BorderBeam, MovingBorderBeam } from "~/vaho/atmosphere";
import { Accordion, Avatar, Badge, Card, Chip, Collapsible, Separator } from "~/vaho/data-display";
import { Alert, Progress, Skeleton, toast } from "~/vaho/feedback";
import { Field, FormSheet, Input, NumberField, Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { Carousel } from "~/vaho/media";
import { ThemaTabs } from "~/vaho/navigation";
import { ContextMenu, Menu, type MenuItem } from "~/vaho/overlays";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { Checkbox, RadioGroup, Select, Switch, Toggle, ToggleGroup, type SelectOption } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { SheetPhone } from "../SheetPhone";
import { Live } from "../Live";
import { BEARD_PHOTO, CUT_PHOTO, FADE_PHOTO, MATEO_PHOTO, PREMIUM_PHOTO, SHAVE_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";


/* ---------- Datos ---------- */

const FAQ = [
  { id: "pago", title: "¿Cómo pago?", summary: "Al terminar", content: <Text variant="muted">Efectivo, tarjeta o transferencia.</Text> },
  { id: "cancelar", title: "¿Puedo cancelar?", content: <Text variant="muted">Hasta 2 horas antes de la cita.</Text> },
];

const BARBERS: readonly SelectOption[] = [
  { value: "daniela", label: "Daniela Osorio" },
  { value: "mateo", label: "Mateo Ruiz" },
  { value: "camilo", label: "Camilo Vargas" },
];

const REMINDERS = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Correo" },
  { value: "none", label: "No avisar" },
];

const VIEWS = [
  { value: "dia", label: "Día" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mes" },
];

const EXTRAS = [
  { value: "wash", label: "Lavado" },
  { value: "towel", label: "Toalla" },
  { value: "brows", label: "Cejas" },
];

const VIEW_TABS = [
  { id: "hoy", label: "Hoy" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mes" },
];

const APPOINTMENT_ACTIONS: readonly MenuItem[] = [
  { id: "remind", label: "Enviar recordatorio" },
  { id: "move", label: "Pasar a otro barbero", children: [{ id: "daniela", label: "Daniela Osorio" }, { id: "santiago", label: "Santiago Pérez" }] },
  { id: "no-show", label: "No vino", destructive: true },
];

const PRESS_ACTIONS: readonly MenuItem[] = [
  { id: "new", label: "Nueva cita" },
  { id: "queue", label: "Lista de espera" },
  { id: "block", label: "Bloquear" },
];

/** Lo que pasa al elegir cada acción de los menús. */
const ACTION_DONE: Readonly<Record<string, string>> = {
  remind: "Recordatorio enviado",
  daniela: "La cita pasa a Daniela",
  santiago: "La cita pasa a Santiago",
  "no-show": "Marcada como que no vino",
  new: "Abre una cita nueva a las 16:00",
  queue: "Abre la lista de espera",
  block: "Hora bloqueada",
};

const WORKS = [
  { name: "Fade", photo: FADE_PHOTO },
  { name: "Corte clásico", photo: CUT_PHOTO },
  { name: "Barba", photo: BEARD_PHOTO },
  { name: "Afeitado", photo: SHAVE_PHOTO },
  { name: "Premium", photo: PREMIUM_PHOTO },
];

/* ---------- Piezas de las muestras ---------- */

function Work({ name, photo }: { name: string; photo: string }) {
  return (
    <View className="px-3">
      <View testID="pagina" className="overflow-hidden rounded-2xl border border-border bg-card">
        <Image source={{ uri: photo }} accessibilityLabel={name} contentFit="cover" style={{ width: "100%", aspectRatio: 16 / 10 }} />
        <Text weight="medium" className="px-3 py-2">{name}</Text>
      </View>
    </View>
  );
}

/** Señala un tramo del borde: el haz lo recorre entero y no tiene una caja propia que rodear. */
function EdgeMarks() {
  return (
    <>
      <View testID="haz" pointerEvents="none" className="absolute left-4 right-4 top-0 h-2" />
      <View testID="grosor" pointerEvents="none" className="absolute bottom-4 right-0 top-4 w-2" />
    </>
  );
}

function BeamCard({ borderWidth }: { borderWidth: number }) {
  return (
    <View className="gap-1 rounded-2xl bg-card p-card">
      <Text weight="semibold">Plan Barbería</Text>
      <Text variant="muted">El que más eligen las barberías de 2 sucursales.</Text>
      <BorderBeam radius={16} borderWidth={borderWidth} />
    </View>
  );
}

/** Anatomía y tamaños de esta familia; sus muestras están en `ui.tsx`. */
export const UI_PARTS = defineScenes({
  accordion: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El título: la fila entera es un botón de 48 de alto como mínimo.", at: "¿Puedo cancelar? ^1" },
          { mark: "La flecha gira al abrir; el lector dice si está abierta o cerrada.", at: "css:[aria-expanded=true] svg" },
          { mark: "El contenido: aparece debajo con un fundido corto.", at: "Hasta 2 horas antes de la cita." },
          { mark: "El resumen, opcional: adelanta lo de dentro y solo sale con la sección cerrada.", at: "Al terminar" },
          { mark: "Cada sección, separada de la anterior por una línea; id la identifica.", at: ["¿Puedo cancelar? ^1", "Hasta 2 horas antes de la cita. ^1"] },
        ],
        render: () => <Accordion items={FAQ} defaultOpen={["cancelar"]} />,
      },
    },
  },
  alert: {
    anatomia: {
      pieza: {
        lead: "El icono a la izquierda y el texto a su lado; la acción va debajo del texto.",
        parts: [
          { mark: "El icono del tono: siempre va, y dice el tono sin depender del color.", at: "css:[role=alert] svg" },
          { mark: "title: qué pasó, en una frase.", at: "No se pudo cobrar" },
          { mark: "El texto: el porqué o el siguiente paso.", at: "Revisa la conexión del datáfono." },
          { mark: "action, opcional: un solo botón pequeño, debajo del texto.", at: "Intentar de nuevo ^1" },
        ],
        render: () => (
          <Alert tone="negative" title="No se pudo cobrar" action={<Button size="sm" variant="outline" onPress={say("Cobrando de nuevo…")}>Intentar de nuevo</Button>}>
            Revisa la conexión del datáfono.
          </Alert>
        ),
      },
    },
  },
  "alert-dialog": {
    anatomia: {
      pieza: { skip: "Es la alerta del sistema: solo se pinta en el teléfono." },
    },
  },
  avatar: {
    anatomia: {
      pieza: {
        hug: true,
        lead: "Un círculo con la foto o, si no hay, las iniciales. No lleva punto: el estado se dice con texto al lado.",
        parts: [
          { mark: "src: la foto, recortada en círculo.", at: "Mateo Ruiz" },
          { mark: "Las iniciales: salen si no hay foto o si falla al cargar.", at: "Daniela Osorio" },
        ],
        render: () => (
          <View className="flex-row gap-5">
            <Avatar size="xl" name="Mateo Ruiz" src={MATEO_PHOTO} />
            <Avatar size="xl" name="Daniela Osorio" />
          </View>
        ),
      },
    },
    tamanos: {
      sm: { hug: true, note: "28 de diámetro. Listas densas", render: () => <Avatar size="sm" name="Mateo Ruiz" src={MATEO_PHOTO} /> },
      default: { hug: true, label: "md", note: "40, el de serie. Filas y tarjetas", render: () => <Avatar name="Mateo Ruiz" src={MATEO_PHOTO} /> },
      lg: { hug: true, note: "56. Fichas y selección", render: () => <Avatar size="lg" name="Mateo Ruiz" src={MATEO_PHOTO} /> },
      xl: { hug: true, label: "xl", note: "80. La portada de una ficha", render: () => <Avatar size="xl" name="Mateo Ruiz" src={MATEO_PHOTO} /> },
    },
  },
  badge: {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "El contenedor: una píldora con el fondo del tono (variant). No se toca.", at: "Llega tarde ^1" },
          { mark: "El icono, opcional: va a 14 y repite el sentido, nunca lo sustituye.", at: "css:[data-testid=etiqueta] svg" },
          { mark: "La palabra: una o dos.", at: "Llega tarde" },
        ],
        render: () => (
          <View testID="etiqueta">
            <Badge variant="warning" icon={<ThemaIcon name="clock" size="xs" tone="warning" />}>Llega tarde</Badge>
          </View>
        ),
      },
    },
  },
  "border-beam": {
    anatomia: {
      pieza: {
        lead: "Una capa encima de la tarjeta: un trazo de luz que recorre su borde.",
        parts: [
          { mark: "El contenedor: su radio se pasa a mano en radius, porque el haz no lo puede leer.", at: "css:[data-testid=contenedor]" },
          { mark: "El haz: un tramo de colorFrom a colorTo que da una vuelta cada duration segundos.", at: "css:[data-testid=haz]" },
          { mark: "El grosor (borderWidth): 1,5 de serie. No recibe toques.", at: "css:[data-testid=grosor]" },
        ],
        render: () => (
          <View testID="contenedor" className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Plan Barbería</Text>
            <Text variant="muted">El que más eligen las barberías de 2 sucursales.</Text>
            <BorderBeam radius={16} />
            <EdgeMarks />
          </View>
        ),
      },
    },
    tamanos: {
      "border-beam-w-1": { label: "1", render: () => <BeamCard borderWidth={1} /> },
      "border-beam-w-1.5": { label: "1,5", note: "El de serie", render: () => <BeamCard borderWidth={1.5} /> },
      "border-beam-w-3": { label: "3", render: () => <BeamCard borderWidth={3} /> },
    },
  },
  card: {
    anatomia: {
      pieza: {
        lead: "Una superficie con borde y margen. En la app no trae franjas: pones dentro lo que haga falta.",
        parts: [
          { mark: "El título: lo que se lee primero; una cifra o un hecho.", at: "Caja sin cerrar" },
          { mark: "El contexto, en texto secundario.", at: "Ayer, sucursal Centro" },
          { mark: "El cuerpo, con el mismo margen lateral.", at: "Quedan $120.000 por cuadrar." },
          { mark: "La acción, opcional: abajo y a lo ancho.", at: "css:[data-testid=accion]" },
        ],
        render: () => (
          <Card>
            <View>
              <Text weight="semibold">Caja sin cerrar</Text>
              <Text variant="caption">Ayer, sucursal Centro</Text>
            </View>
            <Text>Quedan $120.000 por cuadrar.</Text>
            <Button testID="accion" onPress={say("Abre el cierre de caja")}>Cerrar caja</Button>
          </Card>
        ),
      },
    },
  },
  carousel: {
    anatomia: {
      pieza: {
        lead: "Una ventana que pasa de página en página con el dedo y sus puntos debajo. No lleva flechas.",
        parts: [
          { mark: "La ventana: recorta las páginas y se desliza con el dedo.", at: "css:[data-testid=carousel]" },
          { mark: "La página: una por vez; dentro va lo que tú pongas.", at: "css:[data-testid=pagina]" },
          { mark: "Los puntos: dicen en cuál vas. Tocar a un lado pasa una; con más de diez sale «2 de 14».", at: "Trabajo 1 de 5" },
        ],
        render: () => <Carousel itemLabel="Trabajo">{WORKS.map((work) => <Work key={work.name} {...work} />)}</Carousel>,
      },
    },
  },
  checkbox: {
    anatomia: {
      pieza: {
        lead: "Un cuadro de 24 que se marca, con su etiqueta. Se toca la fila entera.",
        parts: [
          { mark: "El cuadro: el lector dice si está marcado, sin marcar o parcial.", at: "css:[role=checkbox] > div" },
          { mark: "La marca: un visto o, en parcial, un guion; nunca un visto para «algunos».", at: "css:[role=checkbox] svg" },
          { mark: "label: el nombre de lo que se marca.", at: "Cliente frecuente" },
          { mark: "La descripción (opcional), debajo de la etiqueta.", at: "Suma visitas para su membresía." },
          { mark: "La fila: 44 de alto como mínimo, y tocar en cualquier punto marca.", at: "css:[role=checkbox]" },
        ],
        render: () => <Checkbox label="Cliente frecuente" description="Suma visitas para su membresía." defaultChecked />,
      },
    },
  },
  "dropdown-menu": {
    anatomia: {
      pieza: {
        lead: "Un botón «⋯» que sube una hoja con las opciones. En iPhone es el menú del sistema, pegado al botón.",
        parts: [
          { mark: "El «⋯»: abre el menú; accessibilityLabel dice de qué es.", at: "Acciones de la cita" },
          { mark: "title: de qué es el menú. En iPhone no sale.", at: "Cita de Julián" },
          { mark: "La opción: una fila de 48 que se toca entera.", at: "Enviar recordatorio ^1" },
          { mark: "Con children, la flecha: abre una segunda hoja con sus opciones.", at: "Pasar a otro barbero ^1" },
          { mark: "destructive: en rojo y la última.", at: "No vino ^1" },
          { mark: "«Cancelar»: cierra la hoja sin hacer nada.", at: "Cancelar ^1" },
        ],
        render: () => (
          <SheetPhone title="Cita de Julián" items={APPOINTMENT_ACTIONS}>
            <ListSection>
              <ListItem
                leading={<Avatar name="Julián Mora" />}
                title="Julián Mora"
                description="Corte clásico · 11:15"
                actions={<Menu title="Cita de Julián" accessibilityLabel="Acciones de la cita" items={APPOINTMENT_ACTIONS} onSelect={(id) => toast(ACTION_DONE[id] ?? "Listo")} />}
              />
            </ListSection>
          </SheetPhone>
        ),
      },
    },
  },
  input: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "label, en Field: el nombre del campo, siempre a la vista. Tocarlo lleva al campo.", at: "Celular" },
          { mark: "El campo: 44 de alto en iPhone y 48 en Android. El borde cambia con el foco y con el error.", at: "css:input ^1" },
          { mark: "El texto de ejemplo: muestra el formato, nunca la etiqueta.", at: "300 123 4567" },
          { mark: "La ayuda o el error, debajo: el lector lo dice después del nombre.", at: "Ahí llega el recordatorio." },
        ],
        render: () => <Field label="Celular" description="Ahí llega el recordatorio."><Input inputMode="tel" placeholder="300 123 4567" /></Field>,
      },
    },
  },
  label: {
    anatomia: {
      pieza: {
        lead: "La pone Field: nombra el control y, al tocarla, lleva a él.",
        parts: [
          { mark: "El texto: nombra el dato, corto y sin dos puntos.", at: "Celular *" },
          { mark: "El asterisco de obligatorio: el lector dice «obligatorio» en su lugar.", at: "*" },
          { mark: "El control: dentro de Field toma el nombre solo, sin enlazarlo a mano.", at: "css:input ^1" },
        ],
        render: () => <Field label="Celular" required><Input inputMode="tel" placeholder="300 123 4567" /></Field>,
      },
    },
  },
  "moving-border-beam": {
    anatomia: {
      pieza: {
        lead: "Un borde con los colores de Clipper. Con active, una luz lo recorre mientras la IA trabaja.",
        parts: [
          { mark: "El contenedor: su radio se pasa a mano en radius.", at: "css:[data-testid=contenedor]" },
          { mark: "El haz: un trazo que ocupa el 30 % del borde. Sin active, el borde se queda quieto.", at: "css:[data-testid=haz]" },
          { mark: "El ritmo: duration, en milisegundos por vuelta. De serie, 6000.", at: "Resumiendo tu día…" },
        ],
        render: () => (
          <View testID="contenedor" className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Resumiendo tu día…</Text>
            <MovingBorderBeam radius={22} active />
            <View testID="haz" pointerEvents="none" className="absolute left-5 right-5 top-0 h-2" />
          </View>
        ),
      },
    },
    tamanos: {
      "moving-border-beam-rest": {
        label: "Reposo · quieto",
        note: "Sin active no corre: es solo un borde",
        render: () => (
          <View className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Pregunta lo que quieras</Text>
            <MovingBorderBeam radius={22} />
          </View>
        ),
      },
      "moving-border-beam-normal": {
        label: "Normal · 6 s",
        note: "El de serie, con active",
        render: () => (
          <View className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Buscando un hueco…</Text>
            <MovingBorderBeam radius={22} active />
          </View>
        ),
      },
      "moving-border-beam-working": {
        render: () => (
          <View className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Resumiendo tu día…</Text>
            <MovingBorderBeam radius={22} active duration={1800} />
          </View>
        ),
      },
    },
  },
  popover: {
    anatomia: {
      pieza: {
        full: true,
        lead: "En el teléfono no hay globo: el botón sube una hoja con su título y una decisión.",
        parts: [
          { mark: "El título: qué se ajusta, en la cabecera de la hoja.", at: "Duración" },
          { mark: "La descripción: una frase corta, si hace falta.", at: "Cuánto ocupa en la agenda." },
          { mark: "El cuerpo: una decisión, dos como mucho.", at: "css:[data-testid=cuerpo]" },
          { mark: "La acción, al pie. También se cierra al deslizar la hoja hacia abajo.", at: "Guardar ^1" },
        ],
        render: () => (
          <FormSheet title="Duración" description="Cuánto ocupa en la agenda." submitLabel="Guardar" onSubmit={say("Duración guardada")}>
            <View testID="cuerpo">
              <NumberField aria-label="Minutos del servicio" defaultValue={45} step={5} suffix="min" unit="minutos" />
            </View>
          </FormSheet>
        ),
      },
    },
  },
  progress: {
    anatomia: {
      pieza: {
        lead: "Un carril y un indicador que lo llena; la cifra vive fuera, en el texto.",
        parts: [
          { mark: "El carril: gris, 8 de alto y redondo.", at: "css:[role=progressbar]" },
          { mark: "El indicador: ocupa lo que diga value, siempre en el color de la marca.", at: "css:[role=progressbar] > div" },
          { mark: "La cifra y lo que se mide, escritos encima: la barra sola no dice cuánto.", at: ["SMS del mes", "184 de 250"] },
        ],
        render: () => (
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text size="sm" weight="medium">SMS del mes</Text>
              <Text size="sm" tone="secondary" tabular>184 de 250</Text>
            </View>
            <Progress value={74} label="SMS del mes" />
          </View>
        ),
      },
    },
  },
  "radio-group": {
    anatomia: {
      pieza: {
        lead: "Un grupo con nombre y, dentro, una fila por opción. Siempre en vertical.",
        parts: [
          { mark: "RadioGroup: aria-label es el nombre que dice el lector.", at: "css:[role=radiogroup]" },
          { mark: "El círculo: elegido se rellena con el primario y lleva el punto.", at: "css:[role=radio] > div" },
          { mark: "label: el nombre de la opción.", at: "Correo" },
          { mark: "La fila: 44 de alto como mínimo, y se toca entera.", at: "No avisar ^2" },
        ],
        render: () => <RadioGroup aria-label="Cómo avisar" defaultValue="sms" options={REMINDERS} />,
      },
    },
  },
  select: {
    anatomia: {
      pieza: {
        lead: "Cerrado es un campo con el valor; abierto, una hoja con las opciones. En iPhone es el menú del sistema.",
        parts: [
          { mark: "label, en Field (o aria-label): el nombre de lo que se elige y el título de la hoja.", at: "Barbero" },
          { mark: "El valor: la opción elegida o el texto que invita a elegir.", at: "Mateo Ruiz" },
          { mark: "La flecha: dice que abre una lista. No gira.", at: "css:[role=combobox] svg" },
          { mark: "La hoja: hasta siete opciones de solo texto. Con más, se abre una pantalla.", at: "Daniela Osorio ^2" },
          { mark: "La elegida: lleva el visto a la derecha.", at: "Mateo Ruiz ^1" },
        ],
        render: () => (
          <SheetPhone title="Barbero" items={[{ id: "daniela", label: "Daniela Osorio" }, { id: "mateo", label: "Mateo Ruiz", checked: true }, { id: "camilo", label: "Camilo Vargas" }]}>
            <Live<string | null> start="mateo">{(value, setValue) => <Field label="Barbero"><Select options={BARBERS} value={value} onValueChange={setValue} /></Field>}</Live>
          </SheetPhone>
        ),
      },
    },
    tamanos: {
      sm: { skip: "En la app el campo tiene un solo tamaño, el que pide el dedo." },
      default: { note: "44 de alto en iPhone y 48 en Android", render: () => <Live<string | null> start="mateo">{(value, setValue) => <Select aria-label="Barbero" options={BARBERS} value={value} onValueChange={setValue} />}</Live> },
    },
  },
  separator: {
    anatomia: {
      pieza: {
        lead: "Una sola pieza: una línea de 1 del color del borde, que cambia de eje con vertical.",
        parts: [
          { mark: "Horizontal (por defecto): todo el ancho; separa bloques.", at: "css:[role=separator]" },
          { mark: "vertical: toma el alto de la fila; separa piezas de una misma línea.", at: "css:[data-testid=fila] [role=separator]" },
        ],
        render: () => (
          <View className="gap-3">
            <View>
              <Text weight="semibold">Andrés Gómez</Text>
              <Text variant="caption">Corte y barba · 10:30</Text>
            </View>
            <Separator />
            <View testID="fila" className="h-6 flex-row items-center gap-3">
              <Text size="sm">45 min</Text>
              <Separator vertical />
              <Text size="sm">$45.000</Text>
            </View>
          </View>
        ),
      },
    },
  },
  skeleton: {
    anatomia: {
      pieza: {
        lead: "Bloques sueltos que laten despacio; juntos dibujan la fila que va a llegar.",
        parts: [
          { mark: "El avatar: circle, del tamaño de la foto real.", at: "css:[data-testid=foto]" },
          { mark: "La línea principal: la altura del texto que vendrá, no más ancha que él.", at: "css:[data-testid=nombre]" },
          { mark: "La secundaria, más corta: así el ojo lee «nombre y detalle» antes de que lleguen.", at: "css:[data-testid=detalle]" },
        ],
        render: () => (
          <View className="flex-row items-center gap-3">
            <View testID="foto"><Skeleton circle height={40} /></View>
            <View className="flex-1 gap-2">
              <View testID="nombre" className="w-2/3"><Skeleton height={16} /></View>
              <View testID="detalle" className="w-2/5"><Skeleton height={12} /></View>
            </View>
          </View>
        ),
      },
    },
  },
  switch: {
    anatomia: {
      pieza: {
        lead: "El interruptor del teléfono con el color de la marca; la etiqueta nombra el ajuste.",
        parts: [
          { mark: "La pista: del color de la marca encendida, gris apagada.", at: "css:div:has(> [role=switch]) > div" },
          { mark: "El tirador: se desliza solo, con el movimiento del sistema.", at: "css:div:has(> [role=switch]) > div:nth-of-type(2)" },
          { mark: "label: el nombre de lo que se enciende, no «Sí/No». Tocarlo también lo cambia.", at: "Agenda online" },
          { mark: "La descripción (opcional), debajo de la etiqueta.", at: "Tus clientes reservan sin llamarte." },
        ],
        render: () => <Live start={true}>{(value, setValue) => <Switch label="Agenda online" description="Tus clientes reservan sin llamarte." checked={value} onCheckedChange={setValue} />}</Live>,
      },
    },
    tamanos: {
      sm: { skip: "En la app el interruptor es el del sistema y tiene un solo tamaño." },
      default: { hug: true, note: "Lo que mide lo pone el teléfono", render: () => <Live start={true}>{(value, setValue) => <Switch accessibilityLabel="Agenda online" checked={value} onCheckedChange={setValue} />}</Live> },
    },
  },
  tabs: {
    anatomia: {
      pieza: {
        lead: "Hasta cinco pestañas que quepan son un control segmentado. Si no, una tira que se desliza.",
        parts: [
          { mark: "El carril: agrupa las pestañas; el lector dice su nombre.", at: "css:[role=tablist]" },
          { mark: "La pestaña activa: resaltada sobre el carril.", at: "css:[role=tab][aria-selected=true]" },
          { mark: "El contenido: lo pinta tu pantalla según la pestaña activa.", at: "css:[data-testid=contenido]" },
        ],
        render: () => (
          <View className="gap-stack">
            <Live start="hoy">{(value, setValue) => <ThemaTabs accessibilityLabel="Periodo" tabs={VIEW_TABS} activeTabId={value} onTabChange={setValue} />}</Live>
            <View testID="contenido">
              <Text weight="semibold">Hoy, 12 citas</Text>
              <Text variant="muted">La próxima es Andrés Gómez, a las 10:30.</Text>
            </View>
          </View>
        ),
      },
    },
  },
  textarea: {
    anatomia: {
      pieza: {
        lead: "Como el Input, pero alto: empieza en tres líneas y crece con el texto hasta ocho.",
        parts: [
          { mark: "label, en Field: el nombre del campo.", at: "Mensaje" },
          { mark: "El área: minRows dice cuánto se espera; pasado maxRows, se desplaza por dentro.", at: "css:textarea ^1" },
          { mark: "El contador: con maxLength, sale cuando quedan 20 letras.", at: "46/60" },
          { mark: "La ayuda o el error, debajo: el lector lo dice después del nombre.", at: "Llega por SMS un día antes." },
        ],
        render: () => (
          <Field label="Mensaje" description="Llega por SMS un día antes.">
            <Textarea maxLength={60} defaultValue="Hola, Andrés: te esperamos mañana a las 10:30." />
          </Field>
        ),
      },
    },
  },
  "barberlytics-logo": {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "La flecha (el isotipo): sola es variant=\"mark\".", at: "css:[aria-label=Barberlytics] path" },
          { mark: "«Barber»: del color del texto del tema, o del que le pases en color.", at: "css:[aria-label=Barberlytics] path:nth-of-type(3)" },
          { mark: "«lytics»: como la flecha, lleva el gradiente de marca, el de IA o una tinta (gradient).", at: "css:[aria-label=Barberlytics] path:nth-of-type(2)" },
        ],
        render: () => <BarberlyticsLogo height={48} />,
      },
    },
    tamanos: {
      "barberlytics-logo-mark-16": { hug: true, render: () => <BarberlyticsLogo variant="mark" height={16} /> },
      "barberlytics-logo-word-20": { hug: true, render: () => <BarberlyticsLogo height={20} /> },
      "barberlytics-logo-word-32": { hug: true, note: "El de serie", render: () => <BarberlyticsLogo height={32} /> },
    },
  },
  collapsible: {
    anatomia: {
      pieza: {
        lead: "Una sola pieza: una fila que se toca y lo que se muestra debajo.",
        parts: [
          { mark: "La fila: title en un botón de 48 de alto como mínimo. El lector dice si está abierta.", at: "Notas del barbero ^1" },
          { mark: "La flecha: gira al abrir.", at: "css:[aria-expanded=true] svg" },
          { mark: "El contenido: aparece debajo y, al cerrar, deja de estar en la pantalla.", at: "Degradado bajo, tijera arriba." },
          { mark: "summary, opcional: dice cuánto hay dentro y solo sale cerrado.", at: "2 puestos" },
        ],
        render: () => (
          <Card className="gap-0 py-0">
            <Collapsible title="Notas del barbero" defaultOpen><Text variant="muted">Degradado bajo, tijera arriba.</Text></Collapsible>
            <Separator />
            <Collapsible title="Filtros" summary="2 puestos"><Text variant="muted">Barbero y última visita.</Text></Collapsible>
          </Card>
        ),
      },
    },
  },
  "context-menu": {
    anatomia: {
      pieza: {
        lead: "Una fila que se mantiene pulsada y una hoja con sus acciones. En iPhone es el menú del sistema.",
        parts: [
          { mark: "La fila: un toque la abre; mantenerla pulsada saca sus acciones.", at: "css:[data-testid=cita]" },
          { mark: "La hoja: sube desde abajo, no donde se tocó.", at: "Nueva cita ^2" },
          { mark: "title: de qué son las acciones. En iPhone no sale.", at: "Hueco de las 16:00" },
          { mark: "Cada acción: una fila de 48. Tiene que estar también en otro sitio a la vista.", at: "Lista de espera ^1" },
        ],
        render: () => (
          <SheetPhone title="Hueco de las 16:00" items={PRESS_ACTIONS}>
            <View testID="cita">
              <ListSection>
                <ContextMenu title="Hueco de las 16:00" items={PRESS_ACTIONS} onSelect={(id) => toast(ACTION_DONE[id] ?? "Listo")}>
                  <ListItem title="Hueco libre · 16:00" onPress={say("Abre una cita nueva a las 16:00")} />
                </ContextMenu>
              </ListSection>
            </View>
          </SheetPhone>
        ),
      },
    },
  },
  toggle: {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "El icono: va solo, así que aria-label dice qué hace.", at: "css:[aria-label='Fijar la cita'] svg" },
          { mark: "El estado: puesto, el fondo y el icono toman el color de la marca, y el lector lo dice.", at: "Fijar la cita" },
          { mark: "Con texto es un Chip: nombra el filtro o el ajuste, no el estado.", at: "Mis citas ^1" },
        ],
        render: () => (
          <View className="flex-row items-center gap-5">
            <Live start={true}>{(value, setValue) => <Toggle icon="flag" aria-label="Fijar la cita" pressed={value} onPressedChange={setValue} />}</Live>
            <Live start={true}>{(value, setValue) => <Chip selected={value} onPress={() => setValue(!value)}>Mis citas</Chip>}</Live>
          </View>
        ),
      },
    },
    tamanos: {
      sm: { skip: "En la app el Toggle tiene un solo tamaño." },
      default: { hug: true, note: "36 a la vista; responde al dedo en 44 o 48", render: () => <Live start={true}>{(value, setValue) => <Toggle icon="flag" aria-label="Fijar la cita" pressed={value} onPressedChange={setValue} />}</Live> },
      lg: { skip: "En la app el Toggle tiene un solo tamaño." },
    },
  },
  "toggle-group": {
    anatomia: {
      pieza: {
        lead: "Con single es un control segmentado; con multiple, una fila de chips.",
        parts: [
          { mark: "type=\"single\": un carril con una sola elegida.", at: "css:[role=tablist]" },
          { mark: "La elegida: resaltada. Tocarla otra vez no la suelta.", at: "css:[role=tab][aria-selected=true]" },
          { mark: "type=\"multiple\": chips sueltos; si no caben, se deslizan.", at: ["Lavado ^1", "Cejas ^1"] },
          { mark: "El chip puesto: se rellena con el primario y se quita con otro toque.", at: "Lavado ^1" },
        ],
        render: () => (
          <View className="gap-stack">
            <Live start="dia">{(value, setValue) => <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value={value} onValueChange={setValue} />}</Live>
            <Live start={["wash"]}>{(value, setValue) => <ToggleGroup type="multiple" aria-label="Extras del corte" options={EXTRAS} value={value} onValueChange={setValue} />}</Live>
          </View>
        ),
      },
    },
    tamanos: {
      sm: { skip: "En la app el grupo tiene un solo tamaño." },
      default: { note: "Formularios y encima de una lista", render: () => <Live start="dia">{(value, setValue) => <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value={value} onValueChange={setValue} />}</Live> },
    },
  },
});
