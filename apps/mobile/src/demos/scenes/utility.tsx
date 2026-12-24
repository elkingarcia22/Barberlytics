import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { GlassTone, IconName } from "@/icons/iconTypes";
import type { RailAction } from "~/vaho/actions";
import { BarberGlyph, Enter, Grain, HairBurst, Halo, LogoMotion, Vapor, Vignette } from "~/vaho/atmosphere";
import { Badge, Card, IconTile, SectionHeader, Tag } from "~/vaho/data-display";
import { EmptyState } from "~/vaho/feedback";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { ActionTile } from "~/vaho/utility";

import { FADE_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";

const GLASS: readonly { name: IconName; tone: GlassTone }[] = [
  { name: "survey", tone: "violet" },
  { name: "calendar", tone: "blue" },
  { name: "success", tone: "green" },
  { name: "bolt", tone: "orange" },
  { name: "notification", tone: "rose" },
  { name: "award", tone: "amber" },
  { name: "analytics", tone: "teal" },
  { name: "sparkles", tone: "brand" },
];

const CLIENT_ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Agregar cliente", icon: "userAdd", scope: ["screen"], primary: true, onSelect: say("Abre el cliente nuevo") },
  { id: "import", label: "Importar", icon: "upload", scope: ["screen"], overflow: true, onSelect: say("Abre la importación") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true, onSelect: say("Exportando la lista…") },
];

const APPOINTMENTS = [
  { time: "10:30", client: "Andrés Gómez", service: "Corte y barba" },
  { time: "11:15", client: "Hernán Moreno", service: "Corte" },
  { time: "12:00", client: "Juan Pablo Ríos", service: "Afeitado con toalla" },
];

/** La doc esconde la cabecera del sistema. Aquí se ve: es donde ModuleScreen pone el título y las acciones. */
function SystemHeader() {
  return <Stack.Screen options={{ headerShown: true }} />;
}

function TodayList() {
  return (
    <View>
      {APPOINTMENTS.map(({ time, client, service }, index) => (
        <ListItem key={time} title={client} description={service} meta={time} separator={index < APPOINTMENTS.length - 1} onPress={say(`Abre la cita de ${client}`)} />
      ))}
    </View>
  );
}

function OneRemovableTag() {
  const [isOn, setIsOn] = React.useState(true);
  if (!isOn) return <Button size="sm" variant="ghost" onPress={() => setIsOn(true)}>Poner la etiqueta</Button>;
  return <Tag label="Barba" tone="info" onRemove={() => setIsOn(false)} />;
}

function RemovableTags() {
  const [filters, setFilters] = React.useState(["Corte", "Barba", "Centro", "Diciembre"]);
  const remove = (label: string) => setFilters((now) => now.filter((item) => item !== label));
  return (
    <View className="flex-row flex-wrap gap-2">
      {filters.map((label) => (
        <Tag key={label} label={label} tone="info" onRemove={() => remove(label)} />
      ))}
    </View>
  );
}

function TeamSection() {
  const [team, setTeam] = React.useState(["Daniela Osorio", "Andrés Gómez", "Camilo Rojas"]);
  const invite = () => setTeam((now) => [...now, `Barbero ${now.length + 1}`]);
  return (
    <View>
      <SectionHeader title="Equipo" description={`${team.length} personas en esta sucursal.`} action={<Button size="sm" onPress={invite}>Agregar</Button>} />
      {team.map((name, index) => (
        <ListItem key={name} title={name} separator={index < team.length - 1} onPress={say(`Abre la ficha de ${name}`)} />
      ))}
    </View>
  );
}

function PublishScreen() {
  const [published, setPublished] = React.useState(false);
  return (
    <>
      <SystemHeader />
      <ModuleScreen
        title="Corte y barba"
        description="45 min · $ 45.000. Lo hacen Daniela y Andrés."
        meta={
          <View className="flex-row items-center gap-2">
            <Badge variant={published ? "positive" : "neutral"}>{published ? "Publicado" : "Borrador"}</Badge>
            <Text variant="caption">Cambió hace 2 días</Text>
          </View>
        }
        actions={[
          { id: "publish", label: published ? "Ocultar" : "Publicar", icon: published ? "eyeOff" : "upload", scope: ["screen"], primary: true, onSelect: () => setPublished((now) => !now) },
          { id: "preview", label: "Vista previa", icon: "eyeOn", scope: ["screen"], group: "view", onSelect: say("Abre la vista previa") },
          { id: "duplicate", label: "Duplicar", icon: "copy", scope: ["screen"], onSelect: say("Servicio duplicado") },
        ]}
      />
    </>
  );
}

function GlassTones() {
  return (
    <View className="flex-row flex-wrap gap-4">
      {GLASS.map(({ name, tone }) => (
        <GlassIcon key={tone} name={name} tone={tone} />
      ))}
    </View>
  );
}

function BookingDone() {
  const [run, setRun] = React.useState(1);
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background p-page">
      <Heading level={2}>Reserva confirmada</Heading>
      <Text tone="secondary" className="text-center">Te esperamos mañana a las 10:30 en Centro.</Text>
      <Button variant="outline" onPress={() => setRun((now) => now + 1)}>Repetir</Button>
      <HairBurst key={run} />
    </View>
  );
}

function RepeatBurst() {
  const [run, setRun] = React.useState(1);
  return (
    <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
      <Button variant="outline" onPress={() => setRun((now) => now + 1)}>Repetir</Button>
      <HairBurst key={run} />
    </View>
  );
}

export const UTILITY_SCENES = defineScenes({
  "icon-tile": {
    tipos: {
      primary: { hug: true, render: () => <IconTile tone="primary" icon="scissors" /> },
      neutral: { hug: true, render: () => <IconTile tone="neutral" icon="settings" /> },
      positive: { hug: true, render: () => <IconTile tone="positive" icon="success" /> },
      negative: { hug: true, render: () => <IconTile tone="negative" icon="error" /> },
      warning: { hug: true, render: () => <IconTile tone="warning" icon="warning" /> },
      info: { hug: true, render: () => <IconTile tone="info" icon="info" /> },
      ai: { hug: true, render: () => <IconTile tone="ai" icon="sparkles" /> },
    },
    casos: {
      photo: { hug: true, render: () => <IconTile size="lg" src={FADE_PHOTO} icon="scissors" /> },
      circle: { hug: true, render: () => <IconTile shape="circle" tone="info" icon="notification" /> },
      row: { render: () => <ListItem leading={<IconTile tone="positive" icon="cashRegister" />} title="Pago recibido" description="Andrés Gómez · Corte y barba" meta="$ 45.000" separator={false} onPress={say("Abre el pago")} /> },
    },
  },
  tag: {
    tipos: {
      neutral: { hug: true, render: () => <Tag label="Prefiere a Mateo" /> },
      info: { hug: true, render: () => <Tag tone="info" label="Viene con su hijo" /> },
      success: { hug: true, render: () => <Tag tone="success" label="Cliente fiel" /> },
      warning: { hug: true, render: () => <Tag tone="warning" label="Llega tarde" /> },
      danger: { hug: true, render: () => <Tag tone="danger" label="Alérgico al talco" /> },
    },
    casos: {
      tones: {
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <Tag label="Barba" />
            <Tag label="Primera visita" tone="info" />
            <Tag label="Cliente fiel" tone="success" />
            <Tag label="Llega tarde" tone="warning" />
            <Tag label="Alérgico al talco" tone="danger" />
          </View>
        ),
      },
      removable: { note: "La equis llama a onRemove y tu pantalla actualiza la lista. Responde en 44 puntos aunque se vea pequeña.", render: () => <RemovableTags /> },
      metadata: {
        render: () => (
          <View className="flex-row flex-wrap items-center gap-2">
            <Text weight="medium">Corte y barba</Text>
            <Tag label="45 min" />
            <Tag label="Pide abono" tone="warning" />
          </View>
        ),
      },
    },
    estados: {
      static: { hug: true, render: () => <Tag label="Prefiere a Mateo" /> },
      removable: { hug: true, note: "Con onRemove sale la equis.", render: () => <OneRemovableTag /> },
      group: {
        note: "Varias en fila; las que no caben bajan a la siguiente línea.",
        render: () => (
          <View className="flex-row flex-wrap gap-1.5">
            <Tag label="Prefiere a Mateo" />
            <Tag label="Viene con su hijo" tone="info" />
            <Tag label="Cliente fiel" tone="success" />
          </View>
        ),
      },
    },
  },
  "section-header": {
    tipos: {
      plain: { render: () => <SectionHeader title="Horario de la semana" /> },
      description: { render: () => <SectionHeader title="Servicios que hace" description="Lo que Camilo puede atender en la reserva." /> },
      eyebrow: { note: "Agrupa varias secciones de un mismo tema.", render: () => <SectionHeader eyebrow="Reserva en línea" title="Apariencia" description="Colores, logo e idioma de la página de reserva." /> },
      actions: { label: "Con acción", note: "Una sola, a la derecha: lo que opera esa sección.", render: () => <SectionHeader title="Equipo" description="6 barberos en esta sede" action={<Button size="sm" variant="outline" onPress={say("Abre la invitación")}>Invitar</Button>} /> },
    },
    casos: {
      basic: { render: () => <SectionHeader title="Actividad reciente" description="Últimos 30 días." /> },
      actions: { label: "Con una acción que cambia la sección", note: "La descripción cuenta de nuevo al agregar a alguien.", render: () => <TeamSection /> },
      eyebrow: {
        label: "Antetítulo y enlace",
        note: "En el teléfono va una acción corta, no una fila de botones.",
        render: () => <SectionHeader eyebrow="Hoy" title="Próximas citas" action={<Button variant="link" size="sm" onPress={say("Abre las citas de hoy")}>Ver todo</Button>} />,
      },
    },
  },
  "page-header": {
    tipos: {
      title: {
        full: true,
        note: "Lo pone ModuleScreen en la cabecera del sistema: grande en iOS.",
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen title="Hoy" description="Martes 17 de diciembre · 14 citas" />
          </>
        ),
      },
      actions: {
        full: true,
        note: "Arriba, solo el «⋯» con lo demás. La principal es el botón redondo de abajo.",
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen title="Clientes" description="412 clientes · 38 nuevos este mes" actions={CLIENT_ACTIONS} />
          </>
        ),
      },
      breadcrumbs: { skip: "En la app no hay migas: el botón «Atrás» del sistema dice de dónde vienes." },
      meta: {
        full: true,
        note: "Datos cortos bajo la descripción.",
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen title="Nómina" description="Calculada sobre las citas cobradas" meta={<Text variant="caption">Semana 51 · 6 barberos</Text>} />
          </>
        ),
      },
    },
    casos: {
      full: { full: true, label: "Completo, con su estado", note: "El título es solo texto: el estado va debajo y cambia al publicar.", render: () => <PublishScreen /> },
      minimal: {
        full: true,
        label: "Título y una acción",
        note: "Para listas y pantallas de índice.",
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen title="Citas" actions={[{ id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true, onSelect: say("Abre la cita nueva") }]}>
              <TodayList />
            </ModuleScreen>
          </>
        ),
      },
      "meta-tags": {
        full: true,
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen
              title="Cierre de mes"
              description="Ventas y gastos por sucursal."
              meta={
                <View className="mt-1 flex-row flex-wrap gap-2">
                  <Tag label="Diciembre 2026" />
                  <Tag label="Centro" tone="info" />
                  <Tag label="Solo lectura" tone="warning" />
                </View>
              }
            />
          </>
        ),
      },
    },
  },
  "action-tile": {
    tipos: {
      default: { render: () => <ActionTile leading={<IconTile icon="mail" />} title="Enviar recibo" description="Al correo del cliente" onPress={say("Recibo enviado")} /> },
      dashed: { render: () => <ActionTile tone="dashed" leading={<IconTile icon="clock" tone="neutral" />} title="Avísame si se libera una hora" description="Te escribimos al instante" onPress={say("Te avisamos si se libera una hora")} /> },
      accent: { render: () => <ActionTile tone="accent" leading={<IconTile icon="plus" />} title="Agregar otra cita" description="Para otra persona o en otro horario" onPress={say("Abre otra cita")} /> },
      stacked: {
        render: () => (
          <View className="flex-row gap-2">
            <ActionTile layout="stacked" leading={<IconTile icon="scissors" />} title="Corte" description="30 min" onPress={say("Elegiste Corte")} />
            <ActionTile layout="stacked" leading={<IconTile icon="mustache" />} title="Barba" description="20 min" onPress={say("Elegiste Barba")} />
          </View>
        ),
      },
    },
    casos: {
      grid: {
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="mail" />} title="Enviar recibo" description="Por correo o mensaje" onPress={say("Recibo enviado")} />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="calendarAdd" />} title="Al calendario" description="Google, Apple u Outlook" onPress={say("Se agrega a tu calendario")} />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="refresh" />} title="Dejarla fija" description="Cada tres semanas" onPress={say("La cita queda fija cada tres semanas")} />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="info" />} title="Ver detalle" description="Todo lo de tu cita" onPress={say("Abre el detalle de tu cita")} />
          </View>
        ),
      },
    },
    estados: {
      rest: { render: () => <ActionTile leading={<IconTile icon="mail" />} title="Enviar recibo" description="Al correo del cliente" onPress={say("Recibo enviado")} /> },
      hover: { skip: "Con el dedo no hay «encima»: la tarjeta responde al pulsarla." },
      focus: { skip: "En el teléfono no se recorre con el teclado." },
      disabled: { render: () => <ActionTile disabled leading={<IconTile icon="mail" />} title="Enviar recibo" description="El cliente no tiene correo" /> },
    },
  },
  "thema-icon": {
    tipos: {
      decorative: {
        hug: true,
        note: "Decorativo por defecto: el lector lo salta, el texto ya lo dice.",
        render: () => (
          <View className="flex-row items-center gap-1.5">
            <ThemaIcon name="clock" size="sm" tone="muted" />
            <Text>10:30 · 45 min</Text>
          </View>
        ),
      },
      meaning: { hug: true, note: "Con label el lector lo nombra: el icono va solo y dice algo.", render: () => <ThemaIcon name="warning" tone="warning" label="Sin confirmar" /> },
      button: { hug: true, render: () => <Button size="icon" variant="outline" aria-label="Fijar la cita" onPress={say("Cita fijada")}><ThemaIcon name="flag" /></Button> },
      ai: { hug: true, note: "sparkles es la IA: lo dibuja el orbe de Clipper, como en la web.", render: () => <ThemaIcon name="sparkles" /> },
    },
    casos: {
      status: {
        hug: true,
        render: () => (
          <View className="flex-row items-center gap-1.5">
            <ThemaIcon name="success" size="sm" tone="positive" />
            <Text>Pagada</Text>
          </View>
        ),
      },
      inverse: { hug: true, render: () => <View className="rounded-xl bg-primary p-3"><ThemaIcon name="cashRegister" tone="inverse" /></View> },
    },
  },
  "glass-icon": {
    tipos: {
      brand: { hug: true, render: () => <GlassIcon name="appointment" tone="brand" /> },
      green: { hug: true, render: () => <GlassIcon name="cashRegister" tone="green" /> },
      violet: { hug: true, render: () => <GlassIcon name="loyalClients" tone="violet" /> },
      amber: { hug: true, render: () => <GlassIcon name="payroll" tone="amber" /> },
    },
    casos: {
      tones: { note: "Siete tonos fijos y brand, que sigue los colores de marca del tema.", render: () => <GlassTones /> },
      shortcut: {
        note: "La ilustración a la izquierda y el texto al lado. El lector lee solo el texto.",
        render: () => (
          <Card onPress={say("Abre las encuestas")} accessibilityLabel="Encuestas" className="flex-row items-center gap-4">
            <GlassIcon name="survey" tone="violet" />
            <View className="flex-1">
              <Text weight="semibold">Encuestas</Text>
              <Text variant="muted">Pregunta cómo les fue en su última visita.</Text>
            </View>
          </Card>
        ),
      },
      "empty-state": { note: "EmptyState la pone sobre el título, con el tono de marca.", render: () => <EmptyState icon="users" title="Aún no hay clientes" description="Importa tu lista o agrega al primero." /> },
      accessibility: {
        hug: true,
        note: "Con texto al lado, el lector la salta. Si va sola, dale label para que la nombre.",
        render: () => (
          <View className="flex-row items-center gap-6">
            <View className="flex-row items-center gap-2">
              <GlassIcon name="success" tone="green" size={48} />
              <Text>Publicada</Text>
            </View>
            <GlassIcon name="success" tone="green" size={48} label="Publicada" />
          </View>
        ),
      },
    },
  },
  "hair-burst": {
    tipos: {
      rain: {
        note: "Cae una vez desde arriba, a todo lo ancho, y se apaga.",
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">¡Cita agendada!</Text>
            <HairBurst />
          </View>
        ),
      },
      scissors: { skip: "En la app cae solo el pelo, sin tijeras." },
      light: {
        note: "count={10}: para un espacio pequeño. El tope son 40 pelos.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">¡Cita agendada!</Text>
            <HairBurst count={10} />
          </View>
        ),
      },
    },
    casos: {
      reserved: { full: true, note: "Cae sobre la pantalla de reserva hecha, con la vibración de éxito. Los toques pasan a lo de abajo.", render: () => <BookingDone /> },
      rain: { label: "Repetirla", note: "Cambia su key y vuelve a caer.", render: () => <RepeatBurst /> },
    },
    estados: {
      falling: {
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">¡Cita agendada!</Text>
            <HairBurst count={40} />
          </View>
        ),
      },
      done: {
        note: "El pelo se quita solo y avisa con onDone. La pantalla queda limpia.",
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">¡Cita agendada!</Text>
          </View>
        ),
      },
      reduced: { skip: "Con «Reducir movimiento» no se pinta nada: solo vibra." },
    },
  },
  "barber-glyph": {
    tipos: {
      razor: { note: "La navaja abierta, detrás de un vacío grande. Aquí va más marcada para que se vea.", render: () => <View className="items-center justify-center py-4"><BarberGlyph kind="razor" rotate={-8} opacity={0.3} /><Heading level={3} className="absolute">El acuerdo</Heading></View> },
      comb: { note: "El peine, a lo ancho. Aquí va más marcado para que se vea.", render: () => <View className="items-center justify-center py-4"><BarberGlyph kind="comb" rotate={4} opacity={0.3} /><Heading level={3} className="absolute">El camino</Heading></View> },
      floating: { render: () => <View className="items-center justify-center py-6"><BarberGlyph kind="razor" floating rotate={-8} opacity={0.3} /><Heading level={3} className="absolute">Lo que ponemos</Heading></View> },
    },
    casos: {
      "razor-corner": {
        label: "La navaja detrás de un vacío",
        note: "Muy tenue y sin tocar el texto. Una por pantalla.",
        render: () => (
          <View className="overflow-hidden rounded-2xl bg-card">
            <View className="absolute inset-x-0 top-6 items-center">
              <BarberGlyph kind="razor" floating rotate={-8} opacity={0.1} />
            </View>
            <View className="h-28" />
            <EmptyState title="Sin citas hoy" description="Cuando alguien reserve, aparece aquí." />
          </View>
        ),
      },
      comb: {
        note: "Es horizontal: funciona mejor cruzando el borde de arriba.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl bg-card">
            <View className="absolute -right-16 -top-6 w-full items-end">
              <BarberGlyph kind="comb" floating rotate={4} width="100%" opacity={0.12} />
            </View>
            <Heading level={3}>Hola de nuevo</Heading>
          </View>
        ),
      },
    },
  },
  "logo-motion": {
    tipos: {
      heartbeat: { hug: true, note: "La flecha late mientras se comprueba el código de entrada.", render: () => <View className="p-4"><LogoMotion /></View> },
      loader: { skip: "En la app hay un solo gesto, el latido. El arranque es una imagen quieta." },
      entrance: { skip: "En la app hay un solo gesto, el latido." },
      shine: { skip: "En la app hay un solo gesto, el latido." },
    },
    casos: {
      "loading-screen": {
        label: "Mientras entra",
        note: "Con label el lector oye qué se está esperando.",
        render: () => (
          <View className="items-center gap-section py-8">
            <LogoMotion label="Comprobando tu código" />
            <Text tone="secondary">Comprobando tu código</Text>
          </View>
        ),
      },
    },
  },
  enter: {
    tipos: {
      single: {
        note: "Sin delay: entra al abrir la pantalla.",
        render: () => (
          <Enter>
            <Heading level={2}>Pocas sillas, mucha voz.</Heading>
          </Enter>
        ),
      },
      step60: {
        label: "Escalonado 40 ms",
        note: "El paso de la app: antetítulo, titular y botón. Hasta cinco bloques.",
        render: () => (
          <View className="gap-3">
            <Enter><Text variant="eyebrow">Beta privada</Text></Enter>
            <Enter delay={40}><Heading level={2}>Tu barbería, con IA.</Heading></Enter>
            <Enter delay={80}><Button onPress={say("Entras a tu barbería")}>Entrar</Button></Enter>
          </View>
        ),
      },
      step120: {
        note: "Más pausa entre bloques: úsalo con dos o tres.",
        render: () => (
          <View className="gap-3">
            <Enter><Text variant="eyebrow">Beta privada</Text></Enter>
            <Enter delay={120}><Heading level={2}>Tu barbería, con IA.</Heading></Enter>
            <Enter delay={240}><Button onPress={say("Entras a tu barbería")}>Entrar</Button></Enter>
          </View>
        ),
      },
    },
    casos: {
      block: {
        label: "Un bloque",
        render: () => (
          <Enter>
            <View className="items-center gap-1">
              <Heading level={2}>La construimos juntos.</Heading>
              <Text variant="muted">Entra al canal y preséntate.</Text>
            </View>
          </Enter>
        ),
      },
      grid: {
        label: "Tarjetas escalonadas",
        note: "Cada fila entra 40 ms después de la anterior.",
        render: () => (
          <View className="gap-3">
            {["Corte clásico", "Fade bajo", "Barba perfilada", "Corte + barba"].map((name, index) => (
              <Enter key={name} delay={index * 40}>
                <Card>
                  <Text weight="semibold">{name}</Text>
                  <Text variant="muted">30–60 min</Text>
                </Card>
              </Enter>
            ))}
          </View>
        ),
      },
    },
  },
  grain: {
    tipos: {
      halo: {
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo y="50%" size={{ width: "120%", height: 260 }} strength={0.3} />
            <Grain />
            <Heading level={3}>Superficie con material</Heading>
          </View>
        ),
      },
      flat: {
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Grain />
            <Heading level={3}>Fondo plano</Heading>
          </View>
        ),
      },
      soft: { skip: "En la app el grano lleva una sola intensidad." },
    },
    casos: {
      page: {
        full: true,
        label: "En la entrada a la app",
        note: "Solo en el inicio de sesión. Va antes del contenido, que queda por delante.",
        render: () => (
          <View className="flex-1 items-center justify-center gap-4 bg-background p-page">
            <Halo />
            <Vignette />
            <Grain />
            <BarberlyticsLogo variant="mark" height={56} title="Barberlytics" />
            <Heading level={1}>Hola de nuevo</Heading>
          </View>
        ),
      },
    },
  },
  vignette: {
    tipos: {
      alone: {
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Vignette />
            <Heading level={3}>El centro respira</Heading>
          </View>
        ),
      },
      landing: {
        note: "Las tres juntas, detrás del inicio de sesión.",
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo y="50%" size={{ width: "120%", height: 320 }} strength={0.3} />
            <Vignette />
            <Grain />
            <Heading level={3}>Fondo de landing</Heading>
          </View>
        ),
      },
    },
    casos: {
      cover: {
        full: true,
        label: "En el inicio de sesión",
        note: "Cambia el modo con el conmutador de la doc: en claro los bordes toman el tono del primario.",
        render: () => (
          <View className="flex-1 items-center justify-center gap-4 bg-background p-page">
            <Vignette />
            <Heading level={1}>Hola de nuevo</Heading>
            <Text tone="secondary" className="text-center">Entra con tu celular y mira cómo va tu día.</Text>
            <Button fullWidth onPress={say("Entras a tu barbería")}>Entrar</Button>
          </View>
        ),
      },
    },
  },
  halo: {
    tipos: {
      title: {
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo />
            <Heading level={2}>La luz del titular</Heading>
          </View>
        ),
      },
      corner: {
        note: "Arriba a la izquierda, con x, y y size en puntos.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="12%" y="-10%" size={{ width: 480, height: 360 }} strength={0.3} />
            <Heading level={3}>Página</Heading>
          </View>
        ),
      },
      floor: {
        note: "Sube desde el borde de abajo.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="50%" y="100%" size={{ width: 480, height: 280 }} strength={0.3} />
            <Heading level={3}>Cierre</Heading>
          </View>
        ),
      },
      pair: {
        note: "Uno fuerte y otro suave. En una pantalla de trabajo va uno solo.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="12%" y="-10%" size={{ width: 480, height: 360 }} strength={0.3} />
            <Halo x="95%" y="8%" size={{ width: 360, height: 280 }} strength={0.14} />
            <Heading level={3}>Landing</Heading>
          </View>
        ),
      },
    },
    casos: {
      landing: {
        full: true,
        label: "Arriba, en una pantalla",
        note: "ModuleScreen lo pone solo, con placement=\"header\": uno, suave y detrás de la cabecera.",
        render: () => (
          <View className="flex-1 bg-background p-page">
            <Halo placement="header" />
            <Heading level={1}>Hoy</Heading>
            <TodayList />
          </View>
        ),
      },
      "with-ring": { skip: "La rueda del poste es de la landing: en la app no existe." },
    },
  },
  vapor: {
    tipos: {
      full: {
        note: "Toda la entrada, con velo para que se lea el título.",
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Vapor veil="soft" />
            <Heading level={2}>Barberlytics</Heading>
          </View>
        ),
      },
      side: { skip: "En la app el vapor cubre toda la entrada: no hay versión de lado." },
      ceiling: { skip: "En la app el calendario no lleva vapor: el fondo de trabajo es el halo." },
      halo: { skip: "Sigue al cursor, y en el teléfono no hay. El fondo de trabajo es la pieza Halo." },
    },
    casos: {
      fondos: { skip: "Son fondos de la web. En la app hay dos: vapor en la entrada y halo en lo demás." },
      header: { skip: "En la app ninguna cabecera lleva vapor: solo la entrada." },
      page: {
        full: true,
        label: "Detrás del inicio de sesión",
        note: "El único sitio donde va. Con veil=\"strong\" el centro se aclara y el formulario se lee.",
        render: () => (
          <View className="flex-1 justify-center gap-section bg-background p-page">
            <Vapor veil="strong" />
            <Vignette />
            <Grain />
            <View className="items-center gap-4">
              <BarberlyticsLogo variant="mark" height={56} title="Barberlytics" />
              <Heading level={1}>Hola de nuevo</Heading>
              <Text tone="secondary" className="text-center">Entra con tu celular y mira cómo va tu día.</Text>
            </View>
            <Button fullWidth onPress={say("Entras a tu barbería")}>Entrar</Button>
          </View>
        ),
      },
    },
  },
});
