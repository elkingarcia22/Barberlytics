import * as React from "react";
import { View } from "react-native";

import { AttentionAction, AttentionCenter, AttentionStrip, EmptyState, SkeletonTabbedDrawer, toast, type AttentionTopic } from "~/vaho/feedback";
import { FeedbackCampaign, FeedbackDialog } from "~/vaho/feedback-loop";
import { EmptyGalleryState, Gallery, ImageGrid, MediaViewer, PreviewCard, type MediaItem } from "~/vaho/media";
import { Button, Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { AttachmentList, FilePreview, FileUpload, UploadProgress, type FileItem } from "~/vaho/upload";

import { defineScenes } from "./types";

const noop = () => undefined;

/** Fotos dibujadas aquí mismo: la muestra no pide nada a la red. */
function drawing(from: string, to: string, shape: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/>${shape}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
const portrait = (skin: string, hair: string, beard: string) =>
  `<path d="M90 600c0-120 90-170 210-170s210 50 210 170z" fill="#1f2937"/><rect x="250" y="360" width="100" height="110" rx="40" fill="${skin}"/><ellipse cx="300" cy="280" rx="105" ry="130" fill="${skin}"/><path d="${hair}" fill="#2b1d16"/><path d="${beard}" fill="#2b1d16"/>`;
const SHORT_HAIR = "M190 270c-10-110 50-150 110-150s120 40 110 150c-20-60-50-80-110-80s-90 20-110 80z";
const HIGH_HAIR = "M195 250c-20-130 60-175 130-165 70 5 100 70 80 165-15-45-45-60-105-60s-90 15-105 60z";
const FULL_BEARD = "M196 300c0 90 50 125 104 125s104-35 104-125c-15 35-40 50-104 50s-89-15-104-50z";
const NO_BEARD = "M0 0";

const FADE = drawing("#cbd5e1", "#64748b", portrait("#d9a47c", SHORT_HAIR, NO_BEARD));
const BEARD = drawing("#e7d3bd", "#a8764f", portrait("#c98d64", SHORT_HAIR, FULL_BEARD));
const TEXTURE = drawing("#c7d2c4", "#5f7a68", portrait("#e6b892", HIGH_HAIR, NO_BEARD));

const WORKS: readonly MediaItem[] = [
  { id: "fade", src: FADE, alt: "Corte degradado bajo", title: "Corte degradado bajo", meta: "12 dic · Mateo Vargas" },
  { id: "barba", src: BEARD, alt: "Barba perfilada", title: "Barba perfilada", meta: "10 dic · Mateo Vargas" },
  { id: "textura", src: TEXTURE, alt: "Corte con textura", title: "Corte con textura", meta: "9 dic · Mateo Vargas" },
];

const TOPICS: readonly AttentionTopic[] = [
  { id: "ritmo", icon: "clock", label: "Se pasaron de su ritmo", hint: "Venían cada mes y ya van más de 45 días.", count: 2, tone: "negative", cases: [{ id: "hernan", title: "Hernán Moreno" }, { id: "camilo", title: "Camilo Restrepo" }] },
  { id: "confirmar", icon: "calendar", label: "Citas sin confirmar", hint: "Son para mañana y no respondieron.", count: 1, tone: "warning", cases: [{ id: "andres", title: "Andrés Gómez" }] },
];

const CONTRACT: FileItem = { id: "contrato", name: "Contrato de arriendo.pdf", size: 2_457_600, type: "application/pdf" };
const PHOTO: FileItem = { id: "foto", name: "fachada.jpg", size: 845_000, type: "image/jpeg", uri: FADE };
const PORTRAIT: FileItem = { id: "perfil", name: "perfil.jpg", size: 312_000, type: "image/jpeg", uri: TEXTURE };
const PHOTO_2: FileItem = { id: "foto2", name: "sillas.jpg", size: 620_000, type: "image/jpeg", uri: BEARD };

const SECTIONS = [
  { value: "agenda", label: "Agenda" },
  { value: "clientes", label: "Clientes" },
];
const sendNothing = () => Promise.resolve();

/** El aviso ya puesto y quieto; se va con la muestra. */
function FixedToast() {
  React.useEffect(() => {
    const id = toast.success("Cita cancelada", { duration: Infinity, description: "Andrés Gómez, mañana a las 10:30", action: { label: "Deshacer", onClick: noop } });
    return () => void toast.dismiss(id);
  }, []);
  return <View className="h-36" />;
}

/** Anatomía y tamaños de esta familia; sus muestras están en `feedback.tsx`. */
export const FEEDBACK_PARTS = defineScenes({
  "attention-center": {
    anatomia: {
      pieza: {
        lead: "Una tarjeta con filete y resumen. Tocarla abre los temas en su propia pantalla.",
        parts: [
          { mark: "El filete y el disco del icono, en el tono de `tone`. Sin nada pendiente, en el positivo.", at: ["css:[data-testid=centro] > div", "css:[data-testid=centro] > div + div"] },
          { mark: "El resumen: cuántos temas y cuántos casos. Con `title`, tu propia frase.", at: "2 temas · 3 casos" },
          { mark: "El tema más urgente: el orden de `topics` es la prioridad.", at: "Lo más urgente: Se pasaron de su ritmo (2)" },
          { mark: "La flecha: se abre la lista de temas y, en cada uno, sus casos. Con un solo tema, va directo.", at: "css:[data-testid=centro] > svg" },
        ],
        render: () => <AttentionCenter testID="centro" label="Por atender" topics={TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." />,
      },
    },
  },
  "attention-strip": {
    anatomia: {
      pieza: {
        lead: "Una tarjeta: cuánto y qué hacer arriba; debajo, los motivos en una fila que se desliza.",
        parts: [
          { mark: "El filete lateral lleva el tono del aviso.", at: "css:[aria-label='Citas por atender'] > div" },
          { mark: "El disco del icono repite el tono al 10 %.", at: "css:[aria-label='Citas por atender'] > div + div > div" },
          { mark: "La cifra (`title`) dice cuánto reclama atención; `detail` dice qué hacer.", at: ["6 citas piden atención", "Revisa antes de abrir"] },
          { mark: "Cada AttentionAction es un motivo: icono, nombre y cifra. El lector oye además su `hint`.", at: "Sin confirmar ^1" },
        ],
        render: () => (
          <AttentionStrip label="Citas por atender" icon="warning" title="6 citas piden atención" detail="Revisa antes de abrir">
            <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onPress={noop} />
            <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onPress={noop} />
          </AttentionStrip>
        ),
      },
    },
  },
  "empty-state": {
    anatomia: {
      pieza: {
        lead: "Centrado en el hueco que deja la lista, sin marco propio.",
        parts: [
          { mark: "La ilustración de vidrio (`icon` + `iconTone`), opcional.", at: "css:[data-testid=vacio] svg" },
          { mark: "El título dice qué no hay.", at: "Aún no hay servicios" },
          { mark: "La descripción dice por qué importa o qué pasará.", at: "Crea el primero para que tus clientes puedan reservar." },
          { mark: "La acción: una, la que llena el vacío.", at: "Crear servicio ^1" },
        ],
        render: () => (
          <View testID="vacio">
            <EmptyState icon="scissors" title="Aún no hay servicios" description="Crea el primero para que tus clientes puedan reservar." action={<Button>Crear servicio</Button>} />
          </View>
        ),
      },
    },
  },
  spinner: {
    anatomia: {
      pieza: {
        hug: true,
        lead: "El indicador del propio teléfono, con un nombre que solo oye el lector de pantalla.",
        parts: [
          { mark: "El indicador del sistema: el de Apple en iOS y el de Material en Android. El lector oye `label` («Cargando»).", at: "css:[role=progressbar]" },
          { mark: "El texto de al lado no viene en la pieza: ponlo si la espera necesita explicación.", at: "Enviando recordatorios…" },
        ],
        render: () => (
          <View className="flex-row items-center gap-3">
            <Spinner label="Enviando" />
            <Text>Enviando recordatorios…</Text>
          </View>
        ),
      },
    },
    tamanos: {
      xs: { skip: "En la app el más pequeño mide 20 px: es el del sistema." },
      sm: { hug: true, label: "small", note: "20 px · en un botón o junto a un texto", lead: "Dos tamaños, los del sistema.", render: () => <Spinner size="small" /> },
      md: { skip: "El sistema solo trae dos tamaños: 20 y 36 px." },
      lg: { hug: true, label: "large", note: "36 px · una región entera", render: () => <Spinner size="large" /> },
    },
  },
  "thema-toaster": {
    anatomia: {
      pieza: {
        lead: "Un aviso con todas sus partes. Sale arriba, para no tapar las pestañas ni el pulgar.",
        parts: [
          { mark: "El icono del tipo.", at: "css:svg[width='20']" },
          { mark: "El título: lo que pasó.", at: "Cita cancelada" },
          { mark: "La descripción con el dato concreto.", at: "Andrés Gómez, mañana a las 10:30" },
          { mark: "La acción para deshacer o ir al resultado.", at: "Deshacer ^1" },
          { mark: "No lleva botón de cerrar: se desliza hacia arriba.", at: "Cita cancelada ^3" },
        ],
        render: () => <FixedToast />,
      },
    },
  },
  "screen-skeletons": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La tira de pestañas a lo ancho, con las que de verdad tendrá.", at: "css:[data-testid=silueta] > div" },
          { mark: "Las filas: la misma altura y separación que la lista que llega.", at: "css:[data-testid=silueta] > div + div" },
          { mark: "Todo es una región de carga: el lector de pantalla oye «Cargando» una vez.", at: "css:[data-testid=silueta]" },
        ],
        render: () => <SkeletonTabbedDrawer testID="silueta" tabs={2} body="list" rows={4} />,
      },
    },
  },
  "feedback-campaign": {
    anatomia: {
      pieza: {
        lead: "Una tarjeta arriba de la pantalla, que sale una sola vez.",
        parts: [
          { mark: "La pregunta, con el nombre de lo que se lanzó (`name`). Sale tras unas visitas o al terminar una tarea.", at: "¿Cómo te va con la nueva agenda?" },
          { mark: "«Contar» abre la hoja de comentarios (FeedbackDialog).", at: "Contar ^1" },
          { mark: "La equis la cierra y no insiste. Se recuerda en el teléfono, por campaña.", at: "No por ahora" },
        ],
        render: () => <FeedbackCampaign campaign={{ id: "escena-anatomia", name: "la nueva agenda" }} context="Agenda" done />,
      },
    },
  },
  "feedback-dialog": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una hoja a pantalla completa. Sus partes, de arriba abajo.",
        parts: [
          { mark: "El tipo: mejora, error o idea; cambia la pista del comentario.", at: "css:[role=tablist][aria-label='Tipo de comentario']" },
          { mark: "La sección (`sections`), si hay más de una.", at: "Sobre qué ^2" },
          { mark: "El comentario, con su contador.", at: "Comentario ^2" },
          { mark: "Fotos o videos del teléfono, hasta cuatro. Si viene una captura de la pantalla, sale encima.", at: "Agregar foto o video ^2" },
          { mark: "Al bajar, lo que viaja con él: la pantalla (`context`) y si pueden escribirte.", at: "Al enviar" },
          { mark: "«Enviar», fijo al pie, sobre el teclado.", at: "Enviar ^1" },
        ],
        render: () => <FeedbackDialog sections={SECTIONS} defaultSection="agenda" context="Agenda" onSubmit={sendNothing} />,
      },
    },
  },
  "file-upload": {
    anatomia: {
      pieza: {
        lead: "Botón, ayuda y la lista de archivos con su quitar.",
        parts: [
          { mark: "El botón lleva el nombre del campo (`label`) y abre Fotos o Archivos del teléfono.", at: "css:[aria-label='Agregar soportes']" },
          { mark: "La ayuda; si algo no sirve, el motivo ocupa su sitio.", at: "Hasta 3 archivos de 10 MB." },
          { mark: "Cada archivo elegido con su peso.", at: "Contrato de arriendo.pdf ^3" },
          { mark: "La equis lo quita.", at: "css:[aria-label='Quitar Contrato de arriendo.pdf']" },
        ],
        render: () => <FileUpload accept="document" files={[CONTRACT]} onFilesChange={noop} label="Agregar soportes" hint="Hasta 3 archivos de 10 MB." multiple maxFiles={3} />,
      },
    },
  },
  "file-preview": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El icono sale del tipo o de la extensión: imagen, PDF, hoja, comprimido, audio, video u otro.", at: "css:[data-testid=archivo] svg" },
          { mark: "El nombre. Si no cabe, se corta por el medio y la extensión sigue a la vista.", at: "Contrato de arriendo.pdf" },
          { mark: "El peso legible y el tipo; con error, el mensaje ocupa su sitio.", at: "css:[data-testid=archivo] [aria-label] > div + div > div + div" },
          { mark: "Quitar: solo con `onRemove`. Mantener pulsado el archivo ofrece lo mismo.", at: "Quitar Contrato de arriendo.pdf" },
        ],
        render: () => (
          <View testID="archivo">
            <FilePreview file={CONTRACT} onRemove={noop} />
          </View>
        ),
      },
    },
  },
  "attachment-list": {
    anatomia: {
      pieza: {
        lead: "Reparte los archivos según `variant`; esta es `grid`. Vacía, enseña un EmptyState.",
        parts: [
          { mark: "Las fotos, en rejilla de tres por fila. Tocar una la abre en el visor.", at: ["css:[aria-label^='fachada.jpg']", "css:[aria-label^='sillas.jpg']"] },
          { mark: "Los demás archivos salen debajo, en filas, con su nombre a la vista.", at: "Contrato de arriendo.pdf ^3" },
          { mark: "`onRemove` pone la equis en todos y recibe el archivo.", at: "css:[aria-label='Quitar sillas.jpg']" },
        ],
        render: () => <AttachmentList files={[PHOTO, PHOTO_2, CONTRACT]} variant="grid" onRemove={noop} />,
      },
    },
  },
  "upload-progress": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El icono cambia con el estado: subida, pausa, revisión, listo o error.", at: "css:[data-testid=subida] svg" },
          { mark: "label es el texto principal y el nombre de la barra.", at: "Subiendo clientes…" },
          { mark: "El porcentaje, solo mientras sube; `showValue` lo apaga.", at: "42 %" },
          { mark: "La barra. El lector solo anuncia el final.", at: "css:[data-testid=subida] [role=progressbar]" },
          { mark: "description, el detalle. En pausa, al revisar o con error, su mensaje ocupa el sitio.", at: "Lista de clientes.csv" },
        ],
        render: () => (
          <View testID="subida">
            <UploadProgress status="uploading" value={42} label="Subiendo clientes…" description="Lista de clientes.csv" />
          </View>
        ),
      },
    },
  },
  "image-cropper": {
    anatomia: {
      pieza: {
        lead: "En la app recorta el teléfono, a pantalla completa. Esto es lo que ves antes y después.",
        parts: [
          { mark: "El botón: tomas la foto o la eliges, y el recorte se abre solo. Ahí la mueves y la acercas con los dedos.", at: "Elegir tu foto de perfil" },
          { mark: "La ayuda avisa de que la vas a encuadrar.", at: "La encuadras al elegirla." },
          { mark: "La foto ya recortada. Tocarla la abre; la equis la quita.", at: "perfil.jpg ^3" },
        ],
        render: () => <FileUpload files={[PORTRAIT]} onFilesChange={noop} label="Elegir tu foto de perfil" hint="La encuadras al elegirla." crop="circle" allowCamera />,
      },
    },
  },
  "image-grid": {
    anatomia: {
      pieza: {
        lead: "Miniaturas cuadradas sin texto: el título y los datos salen en el visor.",
        parts: [
          { mark: "La foto, cuadrada y recortada al centro. Tres por fila; en una tableta, cinco.", at: "Corte degradado bajo. Foto 1 de 3" },
          { mark: "La casilla, arriba a la derecha. Solo sale al elegir fotos.", at: "css:[aria-label^='Corte con textura'] > div + div > div" },
          { mark: "La elegida, teñida y con su casilla marcada.", at: "Barba perfilada. Foto 2 de 3" },
        ],
        render: () => <ImageGrid items={WORKS} selecting selectedIds={["barba"]} onSelectionChange={noop} />,
      },
    },
  },
  gallery: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "SectionHeader: título y descripción. El título va siempre.", at: ["Trabajos de Mateo", "Toca una para verla grande"] },
          { mark: "La acción de la sección, una y corta.", at: "Subir ^1" },
          { mark: "ImageGrid con las fotos, o el estado vacío si no hay ninguna.", at: ["Corte degradado bajo. Foto 1 de 3", "Corte con textura. Foto 3 de 3"] },
        ],
        render: () => <Gallery title="Trabajos de Mateo" description="Toca una para verla grande" items={WORKS} action={<Button size="sm" variant="outline">Subir</Button>} />,
      },
    },
  },
  "preview-card": {
    anatomia: {
      pieza: {
        lead: "La foto arriba y la información abajo, con las acciones en el «⋯».",
        parts: [
          { mark: "La foto en 16:9, o un icono si no hay.", at: "css:[data-testid=tarjeta] [aria-label^='Corte y barba'] > div" },
          { mark: "El título y, debajo, los datos (`meta`).", at: ["Corte y barba", "45 min · $ 45.000"] },
          { mark: "Las acciones, en el «⋯»: tocarlo no abre la tarjeta. Mantenerla pulsada ofrece las mismas.", at: "Más acciones de Corte y barba" },
        ],
        render: () => (
          <View testID="tarjeta">
            <PreviewCard title="Corte y barba" meta="45 min · $ 45.000" src={BEARD} onPress={noop} actions={{ items: [{ id: "edit", label: "Editar" }], onSelect: noop }} />
          </View>
        ),
      },
    },
  },
  "media-preview": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un visor a pantalla completa, negro en los dos modos. Un toque esconde los botones.",
        parts: [
          { mark: "La foto sin recortar. Pellizca para acercarla y bájala para cerrar.", at: "css:[data-testid=foto]" },
          { mark: "Cerrar.", at: "Cerrar" },
          { mark: "Cuál es de cuántas. Desliza de lado para pasar.", at: "1 de 3" },
          { mark: "Compartir: abre la hoja del teléfono, desde donde también se guarda.", at: "Compartir la foto" },
          { mark: "Título y datos, al pie.", at: "Corte degradado bajo ^1" },
        ],
        render: () => (
          <View className="flex-1">
            <MediaViewer items={WORKS} onClose={noop} />
            {/* La imagen ocupa la pantalla entera: esta zona vacía dice dónde cae la foto. */}
            <View pointerEvents="none" className="absolute inset-0 justify-center">
              <View testID="foto" className="aspect-square w-full" />
            </View>
          </View>
        ),
      },
    },
  },
  "empty-gallery-state": {
    anatomia: {
      pieza: {
        lead: "Un EmptyState para fotos, sin borde punteado: en el teléfono no se suelta nada encima.",
        parts: [
          { mark: "El icono de imagen, en vidrio.", at: "css:[data-testid=sin-fotos] svg" },
          { mark: "Título y descripción: por qué está vacío.", at: ["Mateo aún no tiene fotos", "Sube su primer trabajo para mostrarlo en la reserva."] },
          { mark: "«Tomar una foto» abre la cámara (`onTakePhoto`).", at: "Tomar una foto ^1" },
          { mark: "«Elegir de tus fotos» abre las del teléfono (`onPickPhoto`).", at: "Elegir de tus fotos ^1" },
        ],
        render: () => (
          <View testID="sin-fotos">
            <EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube su primer trabajo para mostrarlo en la reserva." onTakePhoto={noop} onPickPhoto={noop} />
          </View>
        ),
      },
    },
  },
});
