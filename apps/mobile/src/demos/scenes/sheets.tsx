import * as React from "react";
import { View } from "react-native";

import { Avatar, Badge } from "~/vaho/data-display";
import { Skeleton, SkeletonRow, toast } from "~/vaho/feedback";
import { Field, Input } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { DrawerSection, KeyboardFooter, Menu, type MenuItem } from "~/vaho/overlays";
import { Button, VahoPressable } from "~/vaho/primitives";
import { openSelection } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { PhoneScreen } from "../PhoneScreen";
import { PhoneSheet } from "../PhoneSheet";
import { say } from "../samples";
import { SheetPhone } from "../SheetPhone";
import { defineScenes } from "./types";

/**
 * Lo que en la web son ventanas (diálogo, cajón, panel) y en la app son una hoja o una pantalla (`docs/movil/REGLAS.md`,
 * regla 5). Cada ficha guarda aquí sus muestras, con sus ids, aunque la pieza de la app sea otra.
 */


const CLIENT_MENU: readonly MenuItem[] = [{ id: "edit", label: "Editar" }, { id: "history", label: "Ver historial" }];

const SITES = ["Centro", "Chapinero", "Usaquén"].map((name) => ({ value: name, label: name }));
/** La sede se elige en su lista. */
const chooseSite = (value: string, onChange: (next: string) => void) => openSelection({ title: "Sede", mode: "single", options: SITES, value, onValueChange: (next) => onChange(String(next)) });

function ClientFacts() {
  return (
    <ListSection>
      <ListItem title="Celular" meta="300 123 4567" />
      <ListItem title="Última visita" meta="12 dic" />
      <ListItem title="Barbero" meta="Mateo" />
    </ListSection>
  );
}

function ClientHead({ name, detail }: { name: string; detail: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <Avatar name={name} size="lg" />
      <View className="flex-1">
        <Text weight="semibold">{name}</Text>
        <Text size="sm" tone="muted">
          {detail}
        </Text>
      </View>
    </View>
  );
}

function AppointmentFacts() {
  return (
    <ListSection>
      <ListItem title="Hora" meta="11:15" />
      <ListItem title="Barbero" meta="Camilo" />
      <ListItem title="Silla" meta="2" />
    </ListSection>
  );
}

function PanelLoading() {
  return (
    <View accessible accessibilityLabel="Cargando" accessibilityState={{ busy: true }} className="gap-4">
      <SkeletonRow />
      <Skeleton height={56} />
      <Skeleton height={56} />
      <Skeleton width="60%" />
    </View>
  );
}

/** El pie de un paso, fuera de su pantalla: la tarjeta hace de borde. */
function StepFooter({ hint, warning = false, children }: { hint?: string; warning?: boolean; children?: React.ReactNode }) {
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60 bg-background">
      <KeyboardFooter safeArea={false} className="border-t-0 pb-3">
        {hint ? (
          <Text size="sm" tone={warning ? "warning" : "secondary"} className="text-center">
            {hint}
          </Text>
        ) : null}
        {children ? <View className="flex-row items-center gap-2">{children}</View> : null}
      </KeyboardFooter>
    </View>
  );
}

function BalanceTool() {
  return (
    <Button variant="outline" size="icon" aria-label="Usar saldo a favor" onPress={say("Usa los $ 20.000 a su favor")}>
      <ThemaIcon name="wallet" size="sm" />
    </Button>
  );
}

const HEADER_MENU: readonly MenuItem[] = [{ id: "alerts", label: "Avisos" }, { id: "news", label: "Novedades" }, { id: "help", label: "Ayuda" }];

/** La cabecera de una pestaña: el título entero, el «⋯» y la cuenta. */
function TabHeader({ title, badge }: { title: string; badge?: string }) {
  return (
    <View className="flex-row items-center gap-2 rounded-2xl border border-border/60 bg-background px-4 py-2">
      <View className="flex-1 flex-row items-center gap-2">
        <Text weight="bold" accessibilityRole="header">
          {title}
        </Text>
        {badge ? <Badge variant="secondary">{badge}</Badge> : null}
      </View>
      <Menu
        items={HEADER_MENU}
        onSelect={(id) => toast(`Abre ${HEADER_MENU.find((item) => item.id === id)?.label ?? id}`)}
      />
      <VahoPressable role="button" accessibilityLabel="Tu cuenta" onPress={say("Abre tu cuenta")}>
        <Avatar name="Julián Torres" size="sm" />
      </VahoPressable>
    </View>
  );
}

export const SHEETS_SCENES = defineScenes({
  dialog: {
    tipos: {
      form: { lead: "En el teléfono, un diálogo es una hoja que sube desde abajo.", render: () => <PhoneSheet title="Renombrar el servicio" description="El nombre nuevo se ve en la agenda y en la reserva online." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field></PhoneSheet> },
      info: { note: "Solo leer: se cierra con la X o deslizando.", render: () => <PhoneSheet title="Cómo se calcula la comisión"><Text tone="secondary">El 40 % de cada servicio cobrado, sin contar la propina, que es toda del barbero.</Text></PhoneSheet> },
      "no-x": { skip: "La hoja siempre se puede cerrar: con «Cancelar» o deslizando." },
    },
    casos: {
      form: { label: "Formulario", note: "Se cierra cuando termina de guardar.", render: () => <PhoneSheet title="Editar perfil" description="Los cambios se verán en toda la barbería." submitLabel="Guardar"><Field label="Nombre completo"><Input autoComplete="name" defaultValue="Ana Torres" /></Field></PhoneSheet> },
      info: { note: "Sin pie ni acciones: se cierra con la X o deslizando.", render: () => <PhoneSheet title="Plan Growth" description="Se paga cada mes, por barbero activo."><ListSection><ListItem title="Agenda y reserva online" /><ListItem title="Clientes sin límite" /><ListItem title="Reportes por barbero" /></ListSection></PhoneSheet> },
      wide: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
    },
    estados: {
      "dialog-ready": { render: () => <PhoneSheet title="Renombrar el servicio" submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field></PhoneSheet> },
      "dialog-invalid": { render: () => <PhoneSheet title="Renombrar el servicio" submitLabel="Guardar" disabled><Field label="Nombre" error="Escribe un nombre."><Input placeholder="Nombre" /></Field></PhoneSheet> },
      "dialog-saving": { note: "El botón gira y la hoja no se cierra a medias.", render: () => <PhoneSheet title="Renombrar el servicio" submitLabel="Guardar" pending><Field label="Nombre"><Input defaultValue="Corte premium" /></Field></PhoneSheet> },
    },
    anatomia: {
      pieza: {
        lead: "Una hoja desde abajo: título y «Cancelar» arriba, un solo botón abajo.",
        parts: [
          { mark: "title: la tarea, con verbo y objeto.", at: "Renombrar el servicio" },
          { mark: "«Cancelar», arriba: cierra sin guardar. Deslizar hacia abajo hace lo mismo.", at: "Cancelar" },
          { mark: "description: qué pasa al terminar.", at: "Se ve en la agenda y en la reserva." },
          { mark: "El cuerpo: uno o dos campos.", at: "css:input ^1" },
          { mark: "submitLabel: el verbo, a todo el ancho. Sube con el teclado.", at: "Guardar" },
        ],
        render: () => <PhoneSheet title="Renombrar el servicio" description="Se ve en la agenda y en la reserva." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field></PhoneSheet>,
      },
    },
  },
  sheet: {
    tipos: {
      right: { label: "Una ficha", note: "Lo que en la web sale por la derecha, en el teléfono es una pantalla con «Atrás».", lead: "En el teléfono no hay lados: un detalle es una pantalla y lo demás sube desde abajo.", render: () => <PhoneScreen title="Santiago Pérez"><ClientFacts /></PhoneScreen> },
      bottom: { label: "Una hoja corta", note: "Sube desde abajo y mide lo que mide su contenido.", render: () => <PhoneSheet title="Elegir barbero"><ListSection><ListItem title="Mateo" description="6 citas" accessory="check" selected onPress={say("Elegiste a Mateo")} /></ListSection></PhoneSheet> },
      left: { label: "Filtros", note: "Los filtros también suben desde abajo, con su botón.", render: () => <PhoneSheet title="Filtros" submitLabel="Ver 24 clientes"><ListSection><Live start="Centro">{(value, setValue) => <ListItem title="Sede" meta={value} accessory="chevron" onPress={() => chooseSite(value, setValue)} />}</Live></ListSection></PhoneSheet> },
      top: { skip: "En el teléfono no hay lados: la hoja sube siempre desde abajo." },
    },
    casos: {
      "edit-form": { label: "Formulario de edición", note: "«Cancelar» arriba y un solo botón abajo.", render: () => <PhoneSheet title="Editar servicio" description="Los cambios se aplican al guardar." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field><Field label="Precio"><Input inputMode="decimal" prefix="$" defaultValue="38.000" /></Field></PhoneSheet> },
      nav: { skip: "En el teléfono se navega con las pestañas de abajo, no con un menú lateral." },
      actions: { label: "Acciones", note: "Elegir qué hacer es la hoja de acciones.", render: () => <SheetPhone title="Corte clásico" items={[{ id: "share", label: "Compartir" }, { id: "duplicate", label: "Duplicar" }, { id: "delete", label: "Borrar", destructive: true }]} /> },
    },
    anatomia: {
      pieza: {
        lead: "Sube desde abajo, sobre la pantalla atenuada.",
        parts: [
          { mark: "El título: qué es.", at: "Elegir barbero" },
          { mark: "La X. Deslizar hacia abajo también cierra.", at: "css:[aria-label=Cerrar]" },
          { mark: "El cuerpo: lo que se consulta o se elige.", at: ["Mateo ^2", "Camilo ^2"] },
        ],
        render: () => <PhoneSheet title="Elegir barbero"><ListSection><Live start="Mateo">{(value, setValue) => <>{[["Mateo", "6 citas"], ["Camilo", "4 citas"]].map(([name = "", detail]) => <ListItem key={name} title={name} description={detail} accessory="check" selected={value === name} onPress={() => setValue(name)} />)}</>}</Live></ListSection></PhoneSheet>,
      },
    },
  },
  "drawer-shell": {
    tipos: {
      right: { label: "Una ficha", note: "Un detalle es una pantalla con «Atrás».", lead: "En el teléfono no sale de un lado: un detalle es una pantalla y lo demás sube desde abajo.", render: () => <PhoneScreen title="Santiago Pérez"><ClientFacts /></PhoneScreen> },
      bottom: { render: () => <PhoneSheet title="Elegir barbero"><ListSection><ListItem title="Mateo" description="6 citas" accessory="check" selected onPress={say("Elegiste a Mateo")} /></ListSection></PhoneSheet> },
      left: { label: "Filtros", note: "Suben desde abajo, con su botón.", render: () => <PhoneSheet title="Filtros" submitLabel="Ver 24 clientes"><ListSection><Live start="Centro">{(value, setValue) => <ListItem title="Sede" meta={value} accessory="chevron" onPress={() => chooseSite(value, setValue)} />}</Live></ListSection></PhoneSheet> },
      full: { note: "Quién es, sus datos, el siguiente paso abajo y lo demás en el «⋯».", render: () => <PhoneScreen title="Santiago Pérez" action="Agendar otra" menu={CLIENT_MENU}><ClientHead name="Santiago Pérez" detail="Cliente desde marzo" /><ClientFacts /></PhoneScreen> },
    },
    casos: {
      form: { note: "Con tres campos o más, la hoja llega casi arriba.", render: () => <PhoneSheet title="Nuevo cliente" description="Con el celular ya puede reservar." submitLabel="Crear cliente" tall><Field label="Nombre"><Input autoComplete="name" autoCapitalize="words" placeholder="Andrés Gómez" /></Field><Field label="Celular"><Input inputMode="tel" placeholder="300 123 4567" /></Field><Field label="Barbero"><Input defaultValue="Mateo" /></Field></PhoneSheet> },
      sections: { note: "Un detalle largo, en bloques con su icono.", render: () => <PhoneScreen title="Comisión de Mateo" action="Pagar"><DrawerSection icon="wallet" title="Lo que gana" hint="El 40 % de lo que cobra."><Text>$ 1.240.000 esta semana.</Text></DrawerSection><DrawerSection icon="users" tone="neutral" title="Clientes" hint="A quién atendió." badge="31"><Text>9 nuevos y 22 que volvieron.</Text></DrawerSection></PhoneScreen> },
      bottom: { note: "Elegir una de pocas: la hoja de acciones, con la actual marcada.", render: () => <SheetPhone title="Ordenar por" items={[{ id: "recent", label: "Más recientes", checked: true }, { id: "name", label: "Alfabético" }, { id: "spend", label: "Los que más gastan" }]} /> },
    },
    estados: {
      content: { render: () => <PhoneScreen title="Santiago Pérez"><ClientFacts /></PhoneScreen> },
      loading: { note: "La cabecera ya está; el cuerpo es su silueta.", render: () => <PhoneScreen title="Santiago Pérez"><PanelLoading /></PhoneScreen> },
    },
    tamanos: {
      sm: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
      md: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
      lg: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
    },
    anatomia: {
      pieza: {
        lead: "Una pantalla con «Atrás»: quién es, sus datos y el siguiente paso abajo.",
        parts: [
          { mark: "«Atrás»: vuelve a la lista en el mismo sitio.", at: "css:[aria-label=Atrás]" },
          { mark: "El «⋯»: todo lo que no es el siguiente paso.", at: "css:[aria-label=\"Más acciones\"]" },
          { mark: "Quién o qué se abrió.", at: "Cliente desde marzo ^2" },
          { mark: "El cuerpo, con su scroll.", at: ["Celular ^2", "Barbero ^2"] },
          { mark: "El siguiente paso: uno solo, a todo el ancho.", at: "Agendar otra" },
        ],
        render: () => <PhoneScreen title="Santiago Pérez" action="Agendar otra" menu={CLIENT_MENU}><ClientHead name="Santiago Pérez" detail="Cliente desde marzo" /><ClientFacts /></PhoneScreen>,
      },
    },
  },
  "modal-shell": {
    tipos: {
      task: { lead: "En el teléfono no hay ventana centrada: la tarea sube en una hoja.", render: () => <PhoneSheet title="Renombrar el servicio" description="Se ve en la agenda y en la reserva." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field></PhoneSheet> },
      leading: { note: "La ficha de una persona es una pantalla con «Atrás».", render: () => <PhoneScreen title="Mateo Rojas"><ClientHead name="Mateo Rojas" detail="12 visitas · Sede Centro" /><ListSection><ListItem title="Celular" meta="311 222 3344" /></ListSection></PhoneScreen> },
      full: { label: "Pantalla entera", note: "Un informe es una pantalla; descargarlo va en el «⋯».", render: () => <PhoneScreen title="Informe de diciembre" menu={[{ id: "download", label: "Descargar" }]}><ListSection><ListItem title="Citas" meta="412" /><ListItem title="Ingresos" meta="$ 18,4 M" /></ListSection></PhoneScreen> },
    },
    casos: {
      rename: { note: "Un campo y un botón. El borrador se aplica solo al guardar.", render: () => <PhoneSheet title="Renombrar plantilla" description="El nombre se muestra en el catálogo de plantillas." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Recordatorio de cita" /></Field></PhoneSheet> },
      "custom-footer": { label: "Con algo más que hacer", note: "Copiar el enlace va dentro de la hoja; abajo queda un solo botón.", render: () => <PhoneSheet title="Compartir reporte" description="Lo ve quien tenga el enlace y acceso a la barbería." submitLabel="Invitar"><Field label="Correo"><Input inputMode="email" placeholder="ana@correo.com" /></Field><Button variant="outline" onPress={say("Enlace copiado")}>Copiar enlace</Button></PhoneSheet> },
      info: { note: "Título, texto y la X para cerrar.", render: () => <PhoneSheet title="Índice de avance"><Text tone="secondary">Es el promedio de lo que va cumpliendo cada meta. Las que están en riesgo pesan la mitad.</Text></PhoneSheet> },
    },
    tamanos: {
      sm: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
      md: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
      lg: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
      xl: { skip: "En el teléfono la hoja va a todo el ancho; lo que cambia es su alto." },
    },
    anatomia: {
      pieza: {
        lead: "Una hoja que mide lo que mide su contenido.",
        parts: [
          { mark: "title: la tarea.", at: "Renombrar el servicio" },
          { mark: "«Cancelar», arriba.", at: "Cancelar" },
          { mark: "description: qué cambia.", at: "Se ve en la agenda y en la reserva." },
          { mark: "El cuerpo.", at: "css:input ^1" },
          { mark: "El botón repite el verbo del título.", at: "Guardar" },
        ],
        render: () => <PhoneSheet title="Renombrar el servicio" description="Se ve en la agenda y en la reserva." submitLabel="Guardar"><Field label="Nombre"><Input defaultValue="Corte clásico" /></Field></PhoneSheet>,
      },
    },
  },
  "side-panel-shell": {
    tipos: {
      side: { skip: "En un teléfono no caben dos a la vez: la cita se abre en su pantalla." },
      bottom: { label: "Su pantalla", note: "La cita se abre entera y «Atrás» devuelve a la agenda.", lead: "En un teléfono no caben la agenda y el panel: la cita es una pantalla.", render: () => <PhoneScreen title="Cita de Julián"><ListSection><ListItem title="Hora" meta="11:15" /></ListSection></PhoneScreen> },
    },
    casos: {
      basic: { label: "Con su siguiente paso", note: "Abajo, lo que toca hacer; lo demás, en el «⋯».", render: () => <PhoneScreen title="Cita de Julián" action="Cobrar $ 38.000" menu={[{ id: "move", label: "Reagendar" }, { id: "cancel", label: "Cancelar la cita", destructive: true }]}><ClientHead name="Julián Torres" detail="Llegó a las 11:10" /><AppointmentFacts /></PhoneScreen> },
    },
    estados: {
      content: { render: () => <PhoneScreen title="Cita de Julián Torres"><AppointmentFacts /></PhoneScreen> },
      loading: { note: "La cabecera ya está; el cuerpo es su silueta.", render: () => <PhoneScreen title="Cita de Julián Torres"><PanelLoading /></PhoneScreen> },
    },
    anatomia: {
      pieza: {
        lead: "Una pantalla propia, no una columna al lado.",
        parts: [
          { mark: "«Atrás»: vuelve a la agenda en la misma hora.", at: "css:[aria-label=Atrás]" },
          { mark: "El título: de quién es.", at: "Cita de Julián Torres" },
          { mark: "El cuerpo, con su scroll.", at: ["Hora ^2", "Silla ^2"] },
          { mark: "El siguiente paso, uno solo.", at: "Cobrar" },
        ],
        render: () => <PhoneScreen title="Cita de Julián Torres" action="Cobrar"><AppointmentFacts /></PhoneScreen>,
      },
    },
  },
  "drawer-action-rail": {
    tipos: {
      full: { lead: "En el teléfono, la barra del cajón es el pie de la pantalla: fijo abajo y sobre el teclado.", render: () => <StepFooter hint="Falta elegir cómo paga"><BalanceTool /><Button className="flex-1" onPress={say("Cobro registrado")}>Cobrar</Button></StepFooter> },
      minimal: { label: "Solo decidir", note: "Dos salidas, sin pista ni herramientas.", render: () => <StepFooter><Button variant="destructive" className="flex-1" onPress={say("Propuesta descartada")}>Descartar</Button><Button className="flex-1" onPress={say("Propuesta aplicada")}>Aplicar</Button></StepFooter> },
      "hint-only": { note: "Mientras no hay nada que hacer, solo la pista.", render: () => <StepFooter hint="Marca a quién avisar" /> },
    },
    casos: {
      step: { note: "La pista dice qué falta, la herramienta lo arregla y el botón cierra el paso.", render: () => <StepFooter hint="Tiene $ 20.000 a su favor"><BalanceTool /><Button variant="outline" onPress={say("Vuelve al paso anterior")}>Atrás</Button><Button className="flex-1" onPress={say("Cobro registrado")}>Cobrar</Button></StepFooter> },
      minimal: { label: "Solo decidir", note: "Una propuesta de la IA solo se acepta o se descarta.", render: () => <StepFooter><Button variant="destructive" className="flex-1" onPress={say("Propuesta descartada")}>Descartar</Button><Button className="flex-1" onPress={say("Propuesta aplicada")}>Aplicar</Button></StepFooter> },
      selection: { label: "Con algo marcado", note: "El botón aparece cuando hay a quién aplicarlo.", render: () => <StepFooter hint="2 marcados"><Button variant="destructive" className="flex-1" onPress={say("Quitaste a 2 de la lista")}>Quitar de la lista</Button></StepFooter> },
      buttons: { skip: "En la app el pie usa los botones de siempre (`Button`), no unos propios." },
    },
    estados: {
      open: { render: () => <StepFooter hint="Falta elegir cómo paga"><BalanceTool /><Button className="flex-1" onPress={say("Cobro registrado")}>Cobrar</Button></StepFooter> },
      disabled: { render: () => <StepFooter hint="Falta elegir cómo paga"><Button className="flex-1" disabled>Cobrar</Button></StepFooter> },
      warning: { note: "El aviso va en la pista; el botón dice qué hacer.", render: () => <StepFooter hint="La propina supera el 20 %" warning><Button variant="outline" className="flex-1" onPress={say("Abre la propina")}>Revisar propina</Button></StepFooter> },
      blocked: { note: "Está ocupado: el botón gira y no se puede tocar.", render: () => <StepFooter><Button className="flex-1" loading loadingLabel="Cobrando…">Cobrar</Button></StepFooter> },
    },
    anatomia: {
      pieza: {
        lead: "Una línea que dice qué falta y, debajo, los botones.",
        parts: [
          { mark: "La pista: dónde está el paso, en una línea.", at: "Falta elegir cómo paga" },
          { mark: "La herramienta: arregla el paso. Con su nombre para el lector.", at: "css:[aria-label=\"Usar saldo a favor\"]" },
          { mark: "La acción que lo cierra: una sola, y ocupa lo que queda.", at: "Cobrar" },
        ],
        render: () => <StepFooter hint="Falta elegir cómo paga"><BalanceTool /><Button className="flex-1" onPress={say("Cobro registrado")}>Cobrar</Button></StepFooter>,
      },
    },
  },
  "app-header": {
    tipos: {
      slot: { lead: "En el teléfono la cabecera dice dónde estás; lo demás va en el «⋯» y en la cuenta.", render: () => <TabHeader title="Agenda de hoy" badge="Chapinero" /> },
      plain: { label: "Solo el título", note: "En la app el título siempre está: no hay un menú a la vista que lo diga.", render: () => <TabHeader title="Agenda de hoy" /> },
      minimal: { skip: "Novedades y ayuda ya van dentro del «⋯»: no hay nada que apagar." },
    },
    casos: {
      slot: { label: "Con su estado", note: "El estado de la pantalla, junto a su nombre.", render: () => <TabHeader title="Sábado" badge="Borrador" /> },
      menus: { label: "Avisos, novedades y ayuda", note: "Toca el «⋯»: se abren en una hoja.", render: () => <TabHeader title="Clientes" /> },
    },
    anatomia: {
      pieza: {
        lead: "El título a la izquierda y dos toques a la derecha.",
        parts: [
          { mark: "El título, entero: nunca lo cortan los botones.", at: "Agenda de hoy" },
          { mark: "El estado o la sede, si hace falta.", at: "Chapinero" },
          { mark: "El «⋯»: avisos, novedades y ayuda, en una hoja.", at: "css:[aria-label=\"Más acciones\"]" },
          { mark: "La cuenta: la persona, la sede y el rol.", at: "css:[aria-label=\"Julián Torres\"]" },
        ],
        render: () => <TabHeader title="Agenda de hoy" badge="Chapinero" />,
      },
    },
  },
  "input-group": {
    tipos: {
      icon: { note: "Va en leading; tocarlo enfoca el campo.", render: () => <Input inputMode="search" placeholder="Buscar cliente" accessibilityLabel="Buscar cliente" leading={<ThemaIcon name="search" size="sm" tone="muted" />} /> },
      text: { note: "prefix y suffix: la unidad queda fuera del valor.", render: () => <Input inputMode="decimal" prefix="$" suffix="COP" defaultValue="45.000" accessibilityLabel="Precio" /> },
      button: { note: "secure ya trae el botón de ver.", render: () => <Input secure defaultValue="clave-de-ejemplo" accessibilityLabel="Clave del datáfono" /> },
      kbd: { skip: "En el teléfono no hay atajos de teclado." },
    },
    casos: {
      search: { note: "clearable: la X sale al escribir y borra de un toque.", render: () => <Input inputMode="search" clearable placeholder="Nombre o celular" accessibilityLabel="Buscar cliente" leading={<ThemaIcon name="search" size="sm" tone="muted" />} /> },
      password: { label: "Ver la contraseña", note: "secure: oculta y enseña.", render: () => <Field label="Contraseña"><Input secure autoComplete="current-password" defaultValue="clave-de-ejemplo" /></Field> },
      "prefix-suffix": { render: () => <Field label="Duración"><Input inputMode="numeric" suffix="min" defaultValue="45" /></Field> },
      textarea: { skip: "El contador ya lo trae `Textarea` con `maxLength`." },
    },
    estados: {
      empty: { render: () => <Input inputMode="tel" placeholder="300 123 4567" accessibilityLabel="Celular" leading={<ThemaIcon name="phone" size="sm" tone="muted" />} /> },
      filled: { render: () => <Input inputMode="tel" defaultValue="300 123 4567" accessibilityLabel="Celular" leading={<ThemaIcon name="phone" size="sm" tone="muted" />} /> },
      error: { note: "El borde de todo el campo se pone en rojo.", render: () => <Field label="Celular" error="Faltan 4 dígitos"><Input inputMode="tel" defaultValue="300 12" leading={<ThemaIcon name="phone" size="sm" tone="muted" />} /></Field> },
      disabled: { render: () => <Input inputMode="tel" disabled defaultValue="300 123 4567" accessibilityLabel="Celular" leading={<ThemaIcon name="phone" size="sm" tone="muted" />} /> },
    },
    anatomia: {
      pieza: {
        lead: "Un solo campo: los complementos son props del Input.",
        parts: [
          { mark: "prefix (o leading, si es un icono): qué es el valor.", at: "$" },
          { mark: "El campo: solo el número.", at: "css:input" },
          { mark: "suffix: la unidad. No se borra al editar.", at: "COP" },
        ],
        render: () => <Input inputMode="decimal" prefix="$" suffix="COP" defaultValue="45.000" accessibilityLabel="Precio" />,
      },
    },
  },
});
