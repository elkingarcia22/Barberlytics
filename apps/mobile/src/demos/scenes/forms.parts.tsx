import * as React from "react";
import { View } from "react-native";

import { Avatar, Card } from "~/vaho/data-display";
import { FilterChips, FilterSheet } from "~/vaho/filters";
import { Field, FormSection, Input, InputOtp, NumberField, PhoneInput, SettingsBlock, SettingsRow, SettingsSwitch } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { SearchField } from "~/vaho/search";
import { ColorPicker, MultiSelect, Rating, Select, SelectionScreen, Switch, type SelectOption } from "~/vaho/selection";
import { Heading, Text } from "~/vaho/typography";

import { Live } from "../Live";
import { LiveFilters, NOTICE_CHANNELS, PickRow, say } from "../samples";
import { defineScenes } from "./types";

const BARBERS: readonly SelectOption[] = [
  { value: "mateo", label: "Mateo", detail: "Sede Centro · 6 citas" },
  { value: "daniela", label: "Daniela", detail: "Sede Norte · 4 citas" },
  { value: "camilo", label: "Camilo", detail: "Sin huecos hoy", disabled: true },
];

const SERVICES: readonly SelectOption[] = [
  { value: "cut", label: "Corte clásico", detail: "30 min · $35.000" },
  { value: "beard", label: "Perfilado de barba", detail: "20 min · $20.000" },
  { value: "combo", label: "Corte + barba", detail: "45 min · $45.000" },
  { value: "kid", label: "Corte de niño", detail: "25 min · $25.000" },
];

/** Once: con más de diez sale el buscador. */
const CLIENTS: readonly SelectOption[] = [
  { value: "santiago", label: "Santiago Pérez", detail: "300 123 4567", leading: <Avatar name="Santiago Pérez" size="sm" /> },
  { value: "mateo", label: "Mateo Rojas", detail: "311 222 3344", leading: <Avatar name="Mateo Rojas" size="sm" /> },
  { value: "andres", label: "Andrés Gómez", detail: "320 555 1020", leading: <Avatar name="Andrés Gómez" size="sm" /> },
  { value: "julian", label: "Julián Torres", detail: "315 900 8080", leading: <Avatar name="Julián Torres" size="sm" /> },
  { value: "felipe", label: "Felipe Cárdenas", detail: "315 555 0178", leading: <Avatar name="Felipe Cárdenas" size="sm" /> },
  { value: "nicolas", label: "Nicolás Duarte", detail: "320 555 0110", leading: <Avatar name="Nicolás Duarte" size="sm" /> },
  { value: "tomas", label: "Tomás Quintero", detail: "301 555 0163", leading: <Avatar name="Tomás Quintero" size="sm" /> },
  { value: "esteban", label: "Esteban Rojas", detail: "302 555 0127", leading: <Avatar name="Esteban Rojas" size="sm" /> },
  { value: "sebastian", label: "Sebastián Lara", detail: "304 555 0194", leading: <Avatar name="Sebastián Lara" size="sm" /> },
  { value: "juan", label: "Juan Pablo Henao", detail: "311 555 0136", leading: <Avatar name="Juan Pablo Henao" size="sm" /> },
  { value: "samuel", label: "Samuel Ortiz", detail: "312 555 0151", leading: <Avatar name="Samuel Ortiz" size="sm" /> },
];

const LOGO_COLORS = [
  { color: "#C8102E", label: "Rojo del logo" },
  { color: "#0B3D91", label: "Azul del logo" },
];

/** Anatomía y tamaños de esta familia; sus muestras están en `forms.tsx`. */
export const FORMS_PARTS = defineScenes({
  heading: {
    anatomia: {
      pieza: {
        lead: "El nivel decide el tamaño y el peso; el lector salta de un título a otro.",
        parts: [
          { mark: "El nivel 2 mide 28/34 y va en negrita: el título de una pantalla sin cabecera del sistema.", at: "Cierre de diciembre" },
          { mark: "Del nivel 3 al 6 va en seminegrita. El 4, de 20/25, abre una tarjeta.", at: "Comisiones" },
          { mark: "El tono: el del texto principal si no dices otro. Este es `muted`.", at: "Sin pagar" },
        ],
        render: () => (
          <View className="gap-stack">
            <Heading level={2} className="self-start">Cierre de diciembre</Heading>
            <Card>
              <Heading level={4} className="self-start">Comisiones</Heading>
              <View className="gap-1">
                <Heading level={6} tone="muted" className="self-start">Sin pagar</Heading>
                <Text>Se pagan el 5 de enero.</Text>
              </View>
            </Card>
          </View>
        ),
      },
    },
    tamanos: {
      h1: { hug: true, note: "34/41 · En una pantalla lo pone la cabecera del sistema", render: () => <Heading level={1}>Agenda</Heading> },
      h2: { hug: true, note: "28/34 · Título de pantalla", render: () => <Heading level={2}>Agenda</Heading> },
      h3: { hug: true, note: "22/28 · Sección", render: () => <Heading level={3}>Agenda</Heading> },
      h4: { hug: true, note: "20/25 · Tarjeta u hoja", render: () => <Heading level={4}>Agenda</Heading> },
      h5: { hug: true, note: "18/23 · Subsección", render: () => <Heading level={5}>Agenda</Heading> },
      h6: { hug: true, note: "17/22 · Bloque o lista", render: () => <Heading level={6}>Agenda</Heading> },
    },
  },
  text: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "`variant` fija tamaño, peso y tono de una vez: `caption` es 13 tenue.", at: "Ventas de hoy" },
          { mark: "`size` y `weight`, para las cifras: aquí `xl` en negrita.", at: "$ 1.240.000" },
          { mark: "Lo explícito gana: con `tone=\"negative\"` sigue siendo un `caption`, pero en rojo.", at: "8 % menos que ayer" },
          { mark: "`tabular`: los números miden igual y no bailan en la columna.", at: ["$ 35.000", "$ 111.000"] },
        ],
        render: () => (
          <Card>
            <View className="gap-1">
              <Text variant="caption">Ventas de hoy</Text>
              <View className="flex-row">
                <Text size="xl" weight="bold">$ 1.240.000</Text>
              </View>
              <Text variant="caption" tone="negative">8 % menos que ayer</Text>
            </View>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text>Corte clásico</Text>
                <Text tabular>$ 35.000</Text>
              </View>
              <View className="flex-row justify-between">
                <Text>Corte y barba</Text>
                <Text tabular>$ 111.000</Text>
              </View>
            </View>
          </Card>
        ),
      },
    },
    tamanos: {
      xs: { hug: true, note: "13/18 · notas", render: () => <Text size="xs">Corte y barba</Text> },
      sm: { hug: true, note: "15/20 · etiquetas y ayudas", render: () => <Text size="sm">Corte y barba</Text> },
      base: { hug: true, note: "17/22 · el cuerpo, como en el teléfono", render: () => <Text size="base">Corte y barba</Text> },
      lg: { hug: true, note: "20/25 · destacados", render: () => <Text size="lg">Corte y barba</Text> },
      xl: { hug: true, note: "22/28 · cifras", render: () => <Text size="xl">Corte y barba</Text> },
    },
  },
  field: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La etiqueta: tocarla enfoca el campo, y le da su nombre para el lector.", at: "Correo *" },
          { mark: "El asterisco de obligatorio: el lector dice «Correo, obligatorio».", at: "*" },
          { mark: "El control: recibe el nombre, el error y si está deshabilitado sin escribirlos a mano.", at: "santiago@correo.com ^1" },
          { mark: "La ayuda o, si hay, el error en su lugar. El lector lo dice después del nombre.", at: "Para enviarle el recibo." },
        ],
        render: () => (
          <Field label="Correo" required description="Para enviarle el recibo.">
            <Input inputMode="email" placeholder="santiago@correo.com" />
          </Field>
        ),
      },
    },
  },
  "filter-bar": {
    anatomia: {
      pieza: {
        lead: "Tres piezas encima de la lista: buscar, filtrar y lo que ya está puesto. El estado es tuyo.",
        parts: [
          { mark: "La búsqueda (`SearchField`), a todo el ancho. «Cancelar» sale al tocarla.", at: "Buscar cliente ^1" },
          { mark: "El botón «Filtros»: los selectores van en la hoja que abre, no en fila.", at: "css:[aria-label='Filtros, 2 puestos']" },
          { mark: "Una ficha de lo puesto (`FilterChips`): tocarla quita solo ese filtro.", at: "css:[aria-label='Quitar Barbero: Mateo']" },
          { mark: "«Limpiar filtros»: sale con dos fichas o más y vacía todo de una vez.", at: "Limpiar filtros ^1" },
        ],
        render: () => (
          <LiveFilters searchable chips start={{ barber: "mateo", status: "pending" }} />
        ),
      },
    },
  },
  "form-section": {
    anatomia: {
      pieza: {
        lead: "Título encima, los campos en una superficie y la nota debajo, como en los ajustes del teléfono.",
        parts: [
          { mark: "El título, pequeño y encima del grupo.", at: "Horario de la sucursal" },
          { mark: "La acción del grupo: va a la derecha y afecta a todos sus campos.", at: "Copiar de Norte ^1" },
          { mark: "La superficie separa los campos con el mismo aire: los `Field` no necesitan márgenes propios.", at: "css:[data-testid=abre] ^1" },
          { mark: "La descripción va debajo del grupo, no bajo el título.", at: "Lo que ve el cliente al reservar." },
        ],
        render: () => (
          <FormSection
            title="Horario de la sucursal"
            description="Lo que ve el cliente al reservar."
            actions={<Button size="sm" variant="outline" onPress={say("Horario copiado de Norte")}>Copiar de Norte</Button>}
          >
            <View testID="abre">
              <Field label="Abre"><Input defaultValue="9:00" /></Field>
            </View>
            <Field label="Cierra"><Input defaultValue="19:00" /></Field>
          </FormSection>
        ),
      },
    },
  },
  "multi-select": {
    anatomia: {
      pieza: {
        full: true,
        lead: "El campo resume lo elegido en una línea; al tocarlo, la lista de casillas se abre en su propia pantalla.",
        parts: [
          { mark: "El campo: dos nombres y «+1» si hay más. Sin fichas, que empujan el formulario.", at: "css:[role=combobox]" },
          { mark: "Cada opción es una fila entera que se toca; tocarla otra vez la quita.", at: "css:[role=checkbox]" },
          { mark: "La casilla dice cuáles van. Cada toque guarda: al volver no se pierde nada.", at: "css:[data-testid=lista] [role=checkbox] > :last-child > :last-child" },
        ],
        render: () => (
          <View className="flex-1">
            <View className="p-4">
              <Field label="Servicios">
                <Live start={["cut", "beard", "combo"]}>{(value, setValue) => <MultiSelect options={SERVICES} value={value} onValueChange={setValue} />}</Live>
              </Field>
            </View>
            <View testID="lista" className="flex-1">
              <Live<string | readonly string[]> start={["cut", "beard", "combo"]}>{(value, setValue) => <SelectionScreen request={{ title: "Servicios", mode: "multiple", options: SERVICES, value, onChange: setValue }} />}</Live>
            </View>
          </View>
        ),
      },
    },
  },
  "searchable-select": {
    anatomia: {
      pieza: {
        full: true,
        lead: "El campo enseña el nombre; la lista se abre en su propia pantalla y busca por nombre y detalle.",
        parts: [
          { mark: "El campo con el nombre de la elegida. La foto queda para la lista.", at: "css:[role=combobox]" },
          { mark: "El buscador: sale con más de diez opciones y filtra por nombre y detalle, con o sin tildes.", at: "Nombre o celular ^1" },
          { mark: "Cada opción con su foto y su celular debajo.", at: "css:[data-testid=lista] [role=radio]" },
          { mark: "La marca: solo la lleva la elegida. Tocar otra la elige y vuelve.", at: "css:[data-testid=lista] [role=radio] > :last-child > svg" },
        ],
        render: () => (
          <View className="flex-1">
            <View className="p-4">
              <Field label="Cliente">
                <Live start="andres">{(value, setValue) => <Select searchable options={CLIENTS} value={value} onValueChange={setValue} />}</Live>
              </Field>
            </View>
            <View testID="lista" className="flex-1">
              <Live<string | readonly string[]> start={"andres"}>{(value, setValue) => <SelectionScreen request={{ title: "Cliente", mode: "single", options: CLIENTS, value, onChange: setValue, searchPlaceholder: "Nombre o celular" }} />}</Live>
            </View>
          </View>
        ),
      },
    },
  },
  "single-select": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un campo con la elegida. Hasta siete opciones de solo texto abre un menú; con detalle, foto o más opciones, esta lista.",
        parts: [
          { mark: "El campo con la opción elegida o, si no hay, el texto de ejemplo.", at: "css:[role=combobox]" },
          { mark: "Cada opción, con su detalle debajo. El buscador sale con más de diez.", at: "css:[data-testid=lista] [role=radio]" },
          { mark: "La marca de la elegida, a la derecha. Las demás no llevan nada.", at: "css:[data-testid=lista] [role=radio] > :last-child > svg" },
          { mark: "Una que no se puede elegir sale atenuada, y su detalle dice por qué.", at: "css:[data-testid=lista] [role=radio][aria-disabled=true]" },
        ],
        render: () => (
          <View className="flex-1">
            <View className="p-4">
              <Field label="Barbero">
                <Live start="mateo">{(value, setValue) => <Select options={BARBERS} value={value} onValueChange={setValue} />}</Live>
              </Field>
            </View>
            <View testID="lista" className="flex-1">
              <Live<string | readonly string[]> start={"mateo"}>{(value, setValue) => <SelectionScreen request={{ title: "Barbero", mode: "single", options: BARBERS, value, onChange: setValue }} />}</Live>
            </View>
          </View>
        ),
      },
    },
  },
  "number-field": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "«−» resta un paso. Se apaga al llegar al mínimo.", at: "Restar 1000 pesos" },
          { mark: "El prefijo, fuera del valor. El sufijo («min», «%») va al otro lado.", at: "$" },
          { mark: "El número: se escribe con el teclado numérico. Con el lector, deslizar arriba o abajo lo cambia.", at: "45000" },
          { mark: "«+» suma un paso. Mantenlo pulsado y sigue solo, cada vez más rápido.", at: "Sumar 1000 pesos" },
        ],
        render: () => (
          <Field label="Precio">
            <NumberField defaultValue={45000} min={0} step={1000} prefix="$" unit="pesos" />
          </Field>
        ),
      },
    },
    tamanos: {
      sm: { skip: "En la app hay un solo tamaño: más bajo no se acierta con el dedo." },
      default: { note: "44 de alto, y los botones también. En Android, 48", render: () => <NumberField aria-label="Duración" defaultValue={45} min={5} step={5} suffix="min" unit="minutos" /> },
    },
  },
  "input-otp": {
    anatomia: {
      pieza: {
        lead: "Por fuera, seis celdas; por dentro, un solo campo. Avisa al completarse.",
        parts: [
          { mark: "Cada celda solo dibuja su número: mide 44 × 56.", at: "2 ^1" },
          { mark: "La raya de `groups`: separa a la vista y no se escribe.", at: "css:[data-testid=codigo] [class~='w-2']" },
          { mark: "Al llenar la última se dispara `onComplete`: se verifica sin botón.", at: "0 ^1" },
          { mark: "El campo de verdad, invisible, cubre las seis: el teléfono pega ahí el código del SMS.", at: "css:[data-testid=codigo] input" },
        ],
        render: () => (
          <View testID="codigo">
            <Live start="246810">{(value, setValue) => <InputOtp autoFocus={false} value={value} onChange={setValue} />}</Live>
          </View>
        ),
      },
    },
  },
  rating: {
    anatomia: {
      pieza: {
        lead: "Cinco estrellas enteras y, si se pide, un texto al lado con la cifra.",
        parts: [
          { mark: "Una estrella puesta, siempre ámbar. Un promedio se redondea: no hay medias.", at: "css:[data-testid=nota] svg" },
          { mark: "Una estrella sin poner: el mismo icono, en gris.", at: "css:[data-testid=nota] div:last-child > svg" },
          { mark: "La fila entera se toca: desliza el dedo y vibra en cada estrella.", at: "css:[data-testid=nota] svg ^2" },
          { mark: "`caption`: el texto que tú escribes, con la cifra exacta.", at: "4 de 5" },
        ],
        render: () => (
          <View testID="nota">
            <Live start={4}>{(value, setValue) => <Rating value={value} onChange={setValue} caption="4 de 5" aria-label="Tu calificación" />}</Live>
          </View>
        ),
      },
    },
    tamanos: {
      sm: { hug: true, note: "16 px cada una. De solo lectura, en listas y fichas", render: () => <Rating size="sm" value={4} /> },
      default: { skip: "En la app hay dos tamaños: `sm` para leer y `lg` para calificar." },
      lg: { hug: true, note: "Estrellas de 32 en 44 px para el dedo. La de calificar", render: () => <Live start={4}>{(value, setValue) => <Rating size="lg" value={value} onChange={setValue} />}</Live> },
    },
  },
  "phone-input": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El país: bandera y prefijo. Abre una lista con buscador.", at: "País: Colombia, +57. Cambiar" },
          { mark: "El número, agrupado según el país mientras se escribe con el teclado de teléfono.", at: "300 123 4567 ^1" },
          { mark: "El valor que sale, con su prefijo y sin espacios: listo para enviar SMS.", at: "+573001234567" },
        ],
        render: () => (
          <View className="gap-stack">
            <Field label="Celular del cliente">
              <Live start="+573001234567">{(value, setValue) => <PhoneInput value={value} onValueChange={setValue} />}</Live>
            </Field>
            <View className="flex-row items-center gap-2">
              <Text variant="caption">Se guarda</Text>
              <Text variant="code">+573001234567</Text>
            </View>
          </View>
        ),
      },
    },
  },
  "color-picker": {
    anatomia: {
      pieza: {
        lead: "Las muestras sugeridas y el código HEX. En iPhone, el código lo reemplaza el selector de color del sistema.",
        parts: [
          { mark: "Las muestras sugeridas, un grupo con su título (`swatchesLabel`).", at: "Colores de tu logo ^1" },
          { mark: "La elegida lleva un aro. Si el color se escribió a mano, no se marca ninguna.", at: "Rojo del logo" },
          { mark: "El color puesto, a la vista junto a su código.", at: "css:[data-testid=color] [class~='size-11']" },
          { mark: "El código HEX: se aplica solo al completar los seis caracteres.", at: "#C8102E ^1" },
        ],
        render: () => (
          <View testID="color">
            <Live start="#C8102E">{(value, setValue) => <ColorPicker label="Color primario" value={value} onChange={setValue} swatches={LOGO_COLORS} swatchesLabel="Colores de tu logo" />}</Live>
          </View>
        ),
      },
    },
  },
  "filter-panel": {
    anatomia: {
      pieza: {
        lead: "El botón con su contador abre una hoja; dentro va un criterio por fila y, al pie, cuántos quedan.",
        parts: [
          { mark: "El botón: siempre dice «Filtros», haya o no algo puesto.", at: "css:[aria-label='Filtros, 2 puestos']" },
          { mark: "El contador: cuántos criterios hay. Con cero no sale.", at: "2 ^1" },
          { mark: "Una lista: un `Select` en su `Field`, con `inSheet`.", at: "Barbero ^2" },
          { mark: "Un interruptor (`Switch`), con su explicación debajo.", at: "Solo VIP ^2" },
          { mark: "El pie dice cuántos quedan y cierra la hoja. «Borrar» sale arriba si hay algo puesto.", at: "Ver 12 clientes ^1" },
        ],
        render: () => (
          <View className="gap-stack">
            <LiveFilters start={{ barber: "mateo", isVip: true }} />
            <Card>
              <Field label="Barbero"><Live start="mateo">{(value, setValue) => <Select options={BARBERS} value={value} onValueChange={setValue} inSheet />}</Live></Field>
              <Live start={true}>{(value, setValue) => <Switch label="Solo VIP" description="Los que más vuelven · 12" checked={value} onCheckedChange={setValue} />}</Live>
              <Button fullWidth onPress={say("Cierra la hoja y enseña 12 clientes")}>Ver 12 clientes</Button>
            </Card>
          </View>
        ),
      },
    },
  },
  settings: {
    anatomia: {
      pieza: {
        lead: "Un título para el grupo y una fila por ajuste, como en los ajustes del teléfono.",
        parts: [
          { mark: "El título del grupo y, debajo, para qué sirven estos ajustes.", at: ["Recordatorios", "Lo que recibe el cliente antes de su cita."] },
          { mark: "La acción del grupo, a la derecha del título.", at: "Probar ^1" },
          { mark: "El nombre del ajuste y qué cambia. Tocar la fila entera lo acciona.", at: ["Avisar un día antes", "Con la hora y el barbero."] },
          { mark: "El control, a la derecha: un interruptor o algo corto.", at: "css:[data-testid=aviso] > :last-child" },
          { mark: "Lo que no cabe se cambia en otra pantalla: la fila enseña el valor y una flecha.", at: "SMS ^1" },
          { mark: "La nota al pie, para lo que vale en todo el grupo.", at: "Los cambios valen para las citas nuevas." },
        ],
        render: () => (
          <SettingsBlock
            title="Recordatorios"
            hint="Lo que recibe el cliente antes de su cita."
            action={<Button size="sm" variant="outline" onPress={say("Te enviamos un SMS de prueba")}>Probar</Button>}
            footer="Los cambios valen para las citas nuevas."
          >
            <Live start={true}>{(value, setValue) => <SettingsSwitch testID="aviso" label="Avisar un día antes" hint="Con la hora y el barbero." checked={value} onCheckedChange={setValue} />}</Live>
            <PickRow label="Por dónde" options={NOTICE_CHANNELS} start="sms" />
          </SettingsBlock>
        ),
      },
    },
    tamanos: {
      columns: { skip: "En el teléfono no cabe una columna fija para los nombres." },
      inline: {
        lead: "En la app no se elige: hay una sola forma de fila.",
        note: "Todo en una línea, con la ayuda bajo el nombre. La fila mide 48 o más.",
        render: () => (
          <SettingsBlock title="Recordatorios">
            <Live start={true}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" hint="Con la hora y el barbero." checked={value} onCheckedChange={setValue} />}</Live>
            <PickRow label="Por dónde" options={NOTICE_CHANNELS} start="sms" />
          </SettingsBlock>
        ),
      },
      stacked: { skip: "En la app el valor baja solo con la letra grande del sistema; un texto largo se edita en su pantalla." },
    },
  },
});
