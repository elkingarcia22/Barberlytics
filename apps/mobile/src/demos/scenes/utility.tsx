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

import { defineScenes } from "./types";

/** La foto de un servicio, dentro del archivo: una muestra no depende de la red. */
const SERVICE_PHOTO =
  "data:image/jpeg;base64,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";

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
  { id: "new", label: "Agregar", icon: "userAdd", scope: ["screen"], primary: true },
  { id: "import", label: "Importar", icon: "upload", scope: ["screen"], overflow: true },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true },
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
        <ListItem key={time} title={client} description={service} meta={time} separator={index < APPOINTMENTS.length - 1} />
      ))}
    </View>
  );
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
        <ListItem key={name} title={name} separator={index < team.length - 1} />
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
        description="45 min · US$ 25. Lo hacen Daniela y Andrés."
        meta={
          <View className="flex-row items-center gap-2">
            <Badge variant={published ? "positive" : "neutral"}>{published ? "Publicado" : "Borrador"}</Badge>
            <Text variant="caption">Cambió hace 2 días</Text>
          </View>
        }
        actions={[
          { id: "publish", label: published ? "Ocultar" : "Publicar", icon: published ? "eyeOff" : "upload", scope: ["screen"], primary: true, onSelect: () => setPublished((now) => !now) },
          { id: "preview", label: "Vista previa", icon: "eyeOn", scope: ["screen"], group: "view" },
          { id: "duplicate", label: "Duplicar", icon: "copy", scope: ["screen"] },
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
      photo: { hug: true, render: () => <IconTile size="lg" src={SERVICE_PHOTO} icon="scissors" /> },
      circle: { hug: true, render: () => <IconTile shape="circle" tone="info" icon="notification" /> },
      row: { render: () => <ListItem leading={<IconTile tone="positive" icon="cashRegister" />} title="Pago recibido" description="Andrés Gómez · Corte y barba" meta="US$ 44" separator={false} /> },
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
      removable: { hug: true, note: "Con onRemove sale la equis.", render: () => <Tag label="Barba" tone="info" onRemove={() => undefined} /> },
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
      description: { render: () => <SectionHeader title="Servicios" description="Lo que se puede reservar en línea." /> },
      eyebrow: { note: "Agrupa varias secciones de un mismo tema.", render: () => <SectionHeader eyebrow="Reserva en línea" title="Apariencia" /> },
      actions: { label: "Con acción", note: "Una sola, a la derecha: lo que opera esa sección.", render: () => <SectionHeader title="Equipo" action={<Button size="sm">Invitar</Button>} /> },
    },
    casos: {
      basic: { render: () => <SectionHeader title="Actividad reciente" description="Últimos 30 días." /> },
      actions: { label: "Con una acción que cambia la sección", note: "La descripción cuenta de nuevo al agregar a alguien.", render: () => <TeamSection /> },
      eyebrow: {
        label: "Antetítulo y enlace",
        note: "En el teléfono va una acción corta, no una fila de botones.",
        render: () => <SectionHeader eyebrow="Hoy" title="Próximas citas" action={<Button variant="link" size="sm">Ver todo</Button>} />,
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
            <ModuleScreen title="Hoy" description="Jueves 17 de diciembre">
              <TodayList />
            </ModuleScreen>
          </>
        ),
      },
      actions: {
        full: true,
        note: "Arriba, solo el «⋯» con lo demás. La principal es el botón redondo de abajo.",
        render: () => (
          <>
            <SystemHeader />
            <ModuleScreen title="Clientes" description="Quién viene, quién falta y a quién llamar." actions={CLIENT_ACTIONS}>
              <TodayList />
            </ModuleScreen>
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
            <ModuleScreen title="Nómina" description="Se paga el viernes." meta={<Text variant="caption">Semana 51 · 8 barberos</Text>} />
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
            <ModuleScreen title="Citas" actions={[{ id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true }]}>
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
      default: { render: () => <ActionTile leading={<IconTile icon="mail" />} title="Enviar recibo" description="Por correo o mensaje" /> },
      dashed: { render: () => <ActionTile tone="dashed" leading={<IconTile icon="notification" tone="neutral" />} title="Avísame si se libera una hora" description="Te escribimos apenas haya sitio" /> },
      accent: { render: () => <ActionTile tone="accent" leading={<IconTile icon="plus" />} title="Agregar otra cita" description="Para otro día o para quien viene contigo" /> },
      stacked: {
        render: () => (
          <View className="flex-row gap-2">
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="mail" />} title="Enviar recibo" description="Por correo o mensaje" />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="refresh" />} title="Dejarla fija" description="Cada tres semanas" />
          </View>
        ),
      },
    },
    casos: {
      grid: {
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="mail" />} title="Enviar recibo" description="Por correo o mensaje" />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="calendarAdd" />} title="Al calendario" description="Google, Apple u Outlook" />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="refresh" />} title="Dejarla fija" description="Cada tres semanas" />
            <ActionTile layout="stacked" leading={<IconTile shape="circle" icon="info" />} title="Ver detalle" description="Todo lo de tu cita" />
          </View>
        ),
      },
    },
    estados: {
      rest: { render: () => <ActionTile leading={<IconTile icon="mail" />} title="Enviar recibo" description="Por correo o mensaje" /> },
      hover: { skip: "Con el dedo no hay «encima»: la tarjeta responde al pulsarla." },
      focus: { skip: "En el teléfono no se recorre con el teclado." },
      disabled: { render: () => <ActionTile disabled leading={<IconTile icon="mail" />} title="Enviar recibo" description="Primero cobra la cita" /> },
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
            <Text>10:30</Text>
          </View>
        ),
      },
      meaning: { hug: true, note: "Con label el lector lo nombra: el icono va solo y dice algo.", render: () => <ThemaIcon name="warning" tone="warning" label="Sin confirmar" /> },
      button: { hug: true, render: () => <Button size="icon" variant="outline" aria-label="Fijar la cita"><ThemaIcon name="flag" /></Button> },
      ai: { hug: true, note: "En la app, sparkles dibuja un destello. El orbe de Clipper es otra pieza, ClipperOrb.", render: () => <ThemaIcon name="sparkles" /> },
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
          <Card onPress={() => undefined} accessibilityLabel="Encuestas" className="flex-row items-center gap-4">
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
            <Text weight="semibold">Reserva confirmada</Text>
            <HairBurst />
          </View>
        ),
      },
      scissors: { skip: "En la app cae solo el pelo, sin tijeras." },
      light: {
        note: "count={10}: para un espacio pequeño. El tope son 40 pelos.",
        render: () => (
          <View className="h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">Cita creada</Text>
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
            <Text weight="semibold">Reserva confirmada</Text>
            <HairBurst count={40} />
          </View>
        ),
      },
      done: {
        note: "El pelo se quita solo y avisa con onDone. La pantalla queda limpia.",
        render: () => (
          <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
            <Text weight="semibold">Reserva confirmada</Text>
          </View>
        ),
      },
      reduced: { skip: "Con «Reducir movimiento» no se pinta nada: solo vibra." },
    },
  },
  "barber-glyph": {
    tipos: {
      razor: { note: "La navaja abierta, detrás de un vacío grande. Aquí va más marcada para que se vea.", render: () => <View className="items-center py-4"><BarberGlyph kind="razor" rotate={-8} opacity={0.3} /></View> },
      comb: { note: "El peine, a lo ancho. Aquí va más marcado para que se vea.", render: () => <View className="items-center py-4"><BarberGlyph kind="comb" rotate={4} opacity={0.3} /></View> },
      floating: { render: () => <View className="items-center py-6"><BarberGlyph kind="razor" floating rotate={-8} opacity={0.3} /></View> },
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
            <Heading level={2}>Hola de nuevo</Heading>
          </Enter>
        ),
      },
      step60: {
        label: "Escalonado 40 ms",
        note: "El paso de la app: titular, texto y botón. Hasta cinco bloques.",
        render: () => (
          <View className="gap-3">
            <Enter><Heading level={2}>Hola de nuevo</Heading></Enter>
            <Enter delay={40}><Text tone="secondary">Entra con tu celular y mira cómo va tu día.</Text></Enter>
            <Enter delay={80}><Button>Entrar</Button></Enter>
          </View>
        ),
      },
      step120: {
        note: "Más pausa entre bloques: úsalo con dos o tres.",
        render: () => (
          <View className="gap-3">
            <Enter><Heading level={2}>Hola de nuevo</Heading></Enter>
            <Enter delay={120}><Text tone="secondary">Entra con tu celular y mira cómo va tu día.</Text></Enter>
            <Enter delay={240}><Button>Entrar</Button></Enter>
          </View>
        ),
      },
    },
  },
  grain: {
    tipos: {
      halo: {
        render: () => (
          <View className="h-48 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo y="50%" size={{ width: "120%", height: 260 }} strength={0.3} />
            <Grain />
          </View>
        ),
      },
      flat: {
        render: () => (
          <View className="h-48 overflow-hidden rounded-2xl border border-border bg-background">
            <Grain />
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
          <View className="h-80 overflow-hidden rounded-2xl border border-border bg-background">
            <Vignette />
          </View>
        ),
      },
      landing: {
        note: "Las tres juntas, detrás del inicio de sesión.",
        render: () => (
          <View className="h-80 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo y="50%" size={{ width: "120%", height: 320 }} strength={0.3} />
            <Vignette />
            <Grain />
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
            <Button fullWidth>Entrar</Button>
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
            <Heading level={2}>Tu barbería, al día</Heading>
          </View>
        ),
      },
      corner: {
        note: "Arriba a la izquierda, con x, y y size en puntos.",
        render: () => (
          <View className="h-48 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="12%" y="-10%" size={{ width: 480, height: 360 }} strength={0.3} />
          </View>
        ),
      },
      floor: {
        note: "Sube desde el borde de abajo.",
        render: () => (
          <View className="h-48 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="50%" y="100%" size={{ width: 480, height: 280 }} strength={0.3} />
          </View>
        ),
      },
      pair: {
        note: "Uno fuerte y otro suave. En una pantalla de trabajo va uno solo.",
        render: () => (
          <View className="h-48 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="12%" y="-10%" size={{ width: 480, height: 360 }} strength={0.3} />
            <Halo x="95%" y="8%" size={{ width: 360, height: 280 }} strength={0.14} />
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
            <Heading level={2}>Hola de nuevo</Heading>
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
            <Button fullWidth>Entrar</Button>
          </View>
        ),
      },
    },
  },
});
