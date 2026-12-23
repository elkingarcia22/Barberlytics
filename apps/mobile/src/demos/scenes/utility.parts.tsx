import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import type { IconTone } from "@/icons/iconTypes";
import { BarberGlyph, Enter, Grain, HairBurst, Halo, LogoMotion, Vapor, Vignette } from "~/vaho/atmosphere";
import { Badge, IconTile, SectionHeader, Tag } from "~/vaho/data-display";
import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { ActionTile } from "~/vaho/utility";

import { FADE_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";


const TONES: readonly IconTone[] = ["default", "muted", "primary", "positive", "warning", "negative"];

/** La ráfaga cae una vez y se quita: aquí vuelve a empezar para que se pueda señalar. */
function RepeatingBurst() {
  const [run, setRun] = React.useState(1);
  const reduced = useReducedMotion();
  return <HairBurst key={run} onDone={reduced ? undefined : () => setRun((now) => now + 1)} />;
}

function RemovableTag() {
  const [isOn, setIsOn] = React.useState(true);
  if (!isOn) return <Button size="sm" variant="ghost" onPress={() => setIsOn(true)}>Poner la etiqueta</Button>;
  return <Tag tone="info" label="Viene con su hijo" onRemove={() => setIsOn(false)} />;
}

/** Anatomía y tamaños de esta familia; sus muestras están en `utility.tsx`. */
export const UTILITY_PARTS = defineScenes({
  "icon-tile": {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "La baldosa: el tono al 10 % y el radio que sigue al tamaño.", at: "css:[data-testid=icono]" },
          { mark: "El glifo en el color pleno; su tamaño lo fija la baldosa.", at: "css:[data-testid=icono] svg" },
          { mark: "Con src: la foto cubre la baldosa; si falla, vuelve el icono.", at: "css:[data-testid=foto]" },
        ],
        render: () => (
          <View className="flex-row gap-6 p-3">
            <View testID="icono"><IconTile size="xl" icon="scissors" /></View>
            <View testID="foto"><IconTile size="xl" icon="scissors" src={FADE_PHOTO} /></View>
          </View>
        ),
      },
    },
    tamanos: {
      sm: { hug: true, label: "sm", render: () => <IconTile size="sm" icon="scissors" /> },
      md: { hug: true, label: "md", render: () => <IconTile icon="scissors" /> },
      lg: { hug: true, label: "lg", render: () => <IconTile size="lg" icon="scissors" /> },
      xl: { hug: true, label: "xl", render: () => <IconTile size="xl" icon="scissors" /> },
    },
  },
  tag: {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "El tono: fondo al 10 % y un borde suave del mismo color. El neutro va sin borde.", at: "Cliente fiel ^1" },
          { mark: "label: dos o tres palabras.", at: "Viene con su hijo" },
          { mark: "La equis (onRemove): se ve de 20 y responde en 44. El lector oye «Quitar…» y el nombre.", at: "Quitar Viene con su hijo" },
        ],
        render: () => (
          <View className="gap-4 p-3">
            <Tag tone="success" label="Cliente fiel" />
            <RemovableTag />
          </View>
        ),
      },
    },
  },
  "section-header": {
    anatomia: {
      pieza: {
        lead: "Texto a la izquierda y una acción corta a la derecha, alineados por abajo. Sin raya: la lista que sigue marca el corte.",
        parts: [
          { mark: "eyebrow: el tema, en pequeño.", at: "Hoy" },
          { mark: "title: qué sección es. El lector lo oye como encabezado.", at: "Próximas citas" },
          { mark: "description: qué hay debajo.", at: "Las tres que siguen." },
          { mark: "action: una sola y corta, no una fila de botones.", at: "Ver todo" },
        ],
        render: () => <SectionHeader eyebrow="Hoy" title="Próximas citas" description="Las tres que siguen." action={<Button variant="link" size="sm" onPress={say("Abre las citas de hoy")}>Ver todo</Button>} />,
      },
    },
  },
  "page-header": {
    anatomia: {
      pieza: {
        full: true,
        lead: "En la cabecera del sistema, el título y un solo botón; lo demás, debajo. No hay migas: de dónde vienes lo dice «Atrás».",
        parts: [
          { mark: "title: solo texto, en la cabecera del sistema. En iOS va grande y se encoge al bajar.", at: "Corte y barba" },
          { mark: "El «⋯»: abre una hoja con todo lo que se hace aquí, por grupos.", at: "Más acciones" },
          { mark: "La acción principal: un botón redondo abajo, donde llega el pulgar.", at: "css:[aria-label=Publicar]" },
          { mark: "description: una frase bajo la cabecera. Si no cabe, sigue en otra línea.", at: "45 min · $ 45.000. Lo hacen Daniela y Andrés." },
          { mark: "meta: datos cortos y el estado, que no cabe en el título.", at: "Borrador ^2" },
        ],
        render: () => (
          <>
            <Stack.Screen options={{ headerShown: true }} />
            <ModuleScreen
              title="Corte y barba"
              description="45 min · $ 45.000. Lo hacen Daniela y Andrés."
              meta={
                <View className="flex-row items-center gap-2">
                  <Badge variant="neutral">Borrador</Badge>
                  <Text variant="caption">Cambió hace 2 días</Text>
                </View>
              }
              actions={[
                { id: "publish", label: "Publicar", icon: "upload", scope: ["screen"], primary: true, onSelect: say("Servicio publicado") },
                { id: "preview", label: "Vista previa", icon: "eyeOn", scope: ["screen"], group: "view", onSelect: say("Abre la vista previa") },
                { id: "duplicate", label: "Duplicar", icon: "copy", scope: ["screen"], onSelect: say("Servicio duplicado") },
              ]}
            >
              <ListItem title="Daniela Osorio" description="12 citas esta semana" onPress={say("Abre la ficha de Daniela")} />
              <ListItem title="Andrés Gómez" description="9 citas esta semana" separator={false} onPress={say("Abre la ficha de Andrés")} />
            </ModuleScreen>
          </>
        ),
      },
    },
  },
  "action-tile": {
    anatomia: {
      pieza: {
        lead: "Una tarjeta que se toca entera: lo que la identifica, qué hace y hacia dónde lleva.",
        parts: [
          { mark: "leading: un IconTile que dice de qué va.", at: "css:[data-testid=baldosa]" },
          { mark: "title: el verbo y la cosa.", at: "Enviar recibo" },
          { mark: "description: una pista corta, en tono apagado.", at: "Por correo o mensaje" },
          { mark: "La flecha: por defecto, solo en row. En stacked no va.", at: "css:[role=button] > svg" },
        ],
        render: () => <ActionTile leading={<View testID="baldosa"><IconTile icon="mail" /></View>} title="Enviar recibo" description="Por correo o mensaje" onPress={say("Recibo enviado")} />,
      },
    },
  },
  "thema-icon": {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "El nombre semántico del registro (iconRegistry.ts), el mismo que en la web. Hoy, Hugeicons.", at: "css:[data-testid=nombre]" },
          { mark: "La talla: xs 14, sm 16, md 24, lg 32 y xl 40.", at: "css:[data-testid=tallas]" },
          { mark: "El tono: un token del sistema que sigue al tema y al modo.", at: "css:[data-testid=tonos]" },
        ],
        render: () => (
          <View className="gap-6 p-3">
            <View testID="nombre" className="self-start"><ThemaIcon name="scissors" size="xl" /></View>
            <View testID="tallas" className="flex-row items-end gap-4 self-start">
              <ThemaIcon name="scissors" size="xs" />
              <ThemaIcon name="scissors" size="sm" />
              <ThemaIcon name="scissors" size="md" />
              <ThemaIcon name="scissors" size="lg" />
              <ThemaIcon name="scissors" size="xl" />
            </View>
            <View testID="tonos" className="flex-row gap-4 self-start">
              {TONES.map((tone) => (
                <ThemaIcon key={tone} name="scissors" tone={tone} />
              ))}
            </View>
          </View>
        ),
      },
    },
    tamanos: {
      xs: { hug: true, label: "xs", note: "14 · dentro de un texto pequeño", render: () => <ThemaIcon name="scissors" size="xs" /> },
      sm: { hug: true, label: "sm", note: "16 · botones y filas", render: () => <ThemaIcon name="scissors" size="sm" /> },
      md: { hug: true, label: "md", note: "24 · por defecto", render: () => <ThemaIcon name="scissors" /> },
      lg: { hug: true, label: "lg", note: "32 · dentro de un botón grande", render: () => <ThemaIcon name="scissors" size="lg" /> },
      xl: { hug: true, label: "xl", note: "40 · vacíos pequeños", render: () => <ThemaIcon name="scissors" size="xl" /> },
    },
  },
  "glass-icon": {
    anatomia: {
      pieza: {
        hug: true,
        lead: "Una mancha de luz detrás, la pieza de vidrio delante y el glifo del registro en blanco.",
        parts: [
          { mark: "La mancha de atrás: un círculo difuminado con el color del tono.", at: "css:[data-testid=vidrio] svg > circle" },
          { mark: "La de delante, con el degradado del tono, el brillo de arriba y un filo claro.", at: "css:[data-testid=vidrio] svg > path" },
          { mark: "El glifo del registro en blanco, el mismo que usa ThemaIcon.", at: "css:[data-testid=vidrio] svg > g:last-child" },
        ],
        render: () => <View testID="vidrio" className="p-3"><GlassIcon name="calendar" tone="blue" size={96} /></View>,
      },
    },
    tamanos: {
      "48": { hug: true, label: "48", render: () => <GlassIcon name="calendar" tone="blue" size={48} /> },
      "64": { hug: true, label: "64", render: () => <GlassIcon name="calendar" tone="blue" /> },
      "96": { hug: true, label: "96", render: () => <GlassIcon name="calendar" tone="blue" size={96} /> },
    },
  },
  "hair-burst": {
    anatomia: {
      pieza: {
        lead: "El pelo que cae por encima y el logro dicho en texto. En la app cae una vez; aquí se repite para que lo veas.",
        parts: [
          { mark: "La capa del pelo: cubre a su padre y cae desde arriba, por encima del contenido. El lector la salta.", at: "css:[data-testid=hair-burst]" },
          { mark: "El logro, en texto real: la ráfaga y la vibración solo lo acompañan.", at: ["Reserva confirmada", "Mañana a las 10:30 en Centro."] },
          { mark: "Lo de debajo se sigue tocando: la capa deja pasar el dedo.", at: "css:[role=button]" },
        ],
        render: () => (
          <View className="h-80 items-center justify-center gap-3 overflow-hidden rounded-2xl border border-border bg-background">
            <Heading level={3}>Reserva confirmada</Heading>
            <Text tone="secondary">Mañana a las 10:30 en Centro.</Text>
            <Button variant="outline" onPress={say("Abre tu cita")}>Ver mi cita</Button>
            <RepeatingBurst />
          </View>
        ),
      },
    },
  },
  "barber-glyph": {
    anatomia: {
      pieza: {
        lead: "Un trazo muy tenue en el color del texto, colocado por el padre y recortado por su borde.",
        parts: [
          { mark: "El glifo: la navaja en línea, al 6 % de opacidad por defecto. Aquí va más marcada para que la veas.", at: "css:[data-testid=navaja]" },
          { mark: "El borde del contenedor (overflow-hidden) la recorta: se lee como algo que sigue fuera.", at: "css:[data-testid=panel]" },
          { mark: "El contenido, del lado limpio. El lector salta el glifo y oye solo esto.", at: ["Sin citas hoy", "Cuando alguien reserve, aparece aquí."] },
        ],
        render: () => (
          <View className="p-3">
            <View testID="panel" className="h-64 justify-end gap-1 overflow-hidden rounded-2xl border border-border bg-card p-5">
              <View className="absolute -right-20 top-8 w-full items-end">
                <BarberGlyph kind="razor" rotate={-8} width="90%" opacity={0.3} />
              </View>
              <View testID="navaja" className="absolute right-4 top-6 h-28 w-52" />
              <Heading level={3}>Sin citas hoy</Heading>
              <Text tone="secondary">Cuando alguien reserve, aparece aquí.</Text>
            </View>
          </View>
        ),
      },
    },
  },
  "logo-motion": {
    anatomia: {
      pieza: {
        lead: "En la app solo late la flecha, mientras se comprueba el código de entrada. El logotipo completo no se mueve.",
        parts: [
          { mark: "La flecha, en el degradado de marca: es lo único que late. Con «Reducir movimiento», quieta y con el giro del sistema.", at: "css:[data-testid=logo-motion]" },
          { mark: "Qué se está esperando, en texto. Con label, el lector también lo dice.", at: "Comprobando tu código" },
        ],
        render: () => (
          <View className="items-center gap-section py-8">
            <LogoMotion label="Comprobando tu código" />
            <Text tone="secondary">Comprobando tu código</Text>
          </View>
        ),
      },
    },
    tamanos: {
      "20": { skip: "Es una medida del logotipo completo, y en la app solo se mueve la flecha." },
      "34": { skip: "Es una medida del logotipo completo, y en la app solo se mueve la flecha." },
      "56": { hug: true, label: "56", note: "Por defecto de la flecha", render: () => <View className="p-4"><LogoMotion /></View> },
    },
  },
  enter: {
    anatomia: {
      pieza: {
        lead: "Cada bloque de la portada en su propio Enter, con el retardo sumando de 40 en 40. Hasta cinco bloques.",
        parts: [
          { mark: "El antetítulo, sin retardo.", at: "Barbería Centro" },
          { mark: "El titular, a 40 ms. Sube 14 puntos mientras aparece.", at: "Hola de nuevo" },
          { mark: "El párrafo, a 80 ms.", at: "Entra con tu celular y mira cómo va tu día." },
          { mark: "El botón, a 120 ms. Todo queda en su sitio antes de medio segundo.", at: "css:[role=button]" },
        ],
        render: () => (
          <View className="gap-3">
            <Enter><Text variant="eyebrow">Barbería Centro</Text></Enter>
            <Enter delay={40}><Heading level={2}>Hola de nuevo</Heading></Enter>
            <Enter delay={80}><Text tone="secondary">Entra con tu celular y mira cómo va tu día.</Text></Enter>
            <Enter delay={120}><Button fullWidth onPress={say("Entras a tu barbería")}>Entrar</Button></Enter>
          </View>
        ),
      },
    },
  },
  grain: {
    anatomia: {
      pieza: {
        lead: "Un mosaico de ruido muy tenue sobre el fondo del inicio de sesión. Pareja en toda la superficie y siempre detrás del texto.",
        parts: [
          { mark: "La capa de grano: cubre a su padre, al 6 % de opacidad. Quita lo plano a la luz del halo.", at: "css:[data-testid=grain]" },
          { mark: "El contenido va después, así que queda por delante y sin textura.", at: ["Hola de nuevo", "Entra con tu celular y mira cómo va tu día."] },
        ],
        render: () => (
          <View className="h-64 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-background p-4">
            <Halo y="50%" size={{ width: "120%", height: 320 }} strength={0.3} />
            <Grain />
            <Heading level={2}>Hola de nuevo</Heading>
            <Text tone="secondary" className="text-center">Entra con tu celular y mira cómo va tu día.</Text>
          </View>
        ),
      },
    },
  },
  vignette: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "Los bordes y las esquinas, que se hunden, sobre todo abajo: sombra en oscuro, velo del primario en claro.", at: "css:[data-testid=vignette]" },
          { mark: "El centro, algo por encima de la mitad, queda limpio.", at: "css:[data-testid=centro]" },
          { mark: "El contenido, por delante de la viñeta.", at: ["Hola de nuevo", "Entra con tu celular y mira cómo va tu día."] },
        ],
        render: () => (
          <View className="h-80 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-background px-10">
            <Vignette />
            <View testID="centro" className="absolute inset-x-4 bottom-20 top-6" />
            <Heading level={2}>Hola de nuevo</Heading>
            <Text tone="secondary" className="text-center">Entra con tu celular y mira cómo va tu día.</Text>
          </View>
        ),
      },
    },
  },
  halo: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La elipse: size, con ancho y alto. Se funde en el fondo antes de llegar a su borde.", at: "css:[data-testid=halo] > div" },
          { mark: "La fuerza: strength, la opacidad del primario en el centro. Aquí va más alta para que la veas.", at: "css:[data-testid=fuerza]" },
          { mark: "El centro: x y y, sobre el contenedor.", at: "css:[data-testid=centro]" },
        ],
        render: () => (
          <View className="h-64 overflow-hidden rounded-2xl border border-border bg-background">
            <Halo x="50%" y="50%" size={{ width: 300, height: 200 }} strength={0.5} />
            <View className="absolute inset-0 items-center justify-center">
              <View testID="fuerza" className="h-20 w-32 items-center justify-center">
                <View testID="centro" className="size-3 rounded-full border border-primary" />
              </View>
            </View>
          </View>
        ),
      },
    },
  },
  vapor: {
    anatomia: {
      pieza: {
        lead: "Nubes de color que derivan despacio detrás, un velo que aclara el centro y el contenido limpio delante. Solo en el inicio de sesión.",
        parts: [
          { mark: "Las nubes, en SVG y con los colores de la marca: cubren a su padre, derivan despacio y no se tocan.", at: "css:[data-testid=vapor]" },
          { mark: "El velo (veil): aclara el centro para que se lea lo que va encima.", at: "css:[data-testid=velo]" },
          { mark: "El fundido (fade=\"bottom\"): el borde de abajo se pierde en el fondo.", at: "css:[data-testid=fundido]" },
          { mark: "El contenido, por delante y con sus colores de siempre.", at: ["Hola de nuevo", "Entra con tu celular y mira cómo va tu día."] },
        ],
        render: () => (
          <View className="h-96 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-background px-10">
            <Vapor veil="soft" fade="bottom" />
            <View testID="velo" className="absolute inset-x-4 bottom-28 top-24" />
            <View testID="fundido" className="absolute inset-x-0 bottom-0 h-24" />
            <Heading level={2}>Hola de nuevo</Heading>
            <Text tone="secondary" className="text-center">Entra con tu celular y mira cómo va tu día.</Text>
          </View>
        ),
      },
    },
  },
});
