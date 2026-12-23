import * as React from "react";
import { View } from "react-native";

import { AttentionAction, AttentionCenter, AttentionStrip, EmptyState, SkeletonTabbedDrawer, toast, type AttentionTopic } from "~/vaho/feedback";
import { FeedbackCampaign, FeedbackDialog } from "~/vaho/feedback-loop";
import { EmptyGalleryState, Gallery, ImageGrid, MediaViewer, PreviewCard, type MediaItem } from "~/vaho/media";
import { Button, Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { AttachmentList, FilePreview, FileUpload, UploadProgress, type FileItem } from "~/vaho/upload";

import { Live } from "../Live";
import { CLASSIC_PHOTO, FADE_PHOTO, MATEO_PHOTO, SHARP_FADE_PHOTO, SHOP_PHOTO, TAPER_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";


const WORKS: readonly MediaItem[] = [
  { id: "fade", src: SHARP_FADE_PHOTO, alt: "Fade bajo con raya marcada a navaja", title: "Fade bajo con raya", meta: "Mateo · 12 dic" },
  { id: "taper", src: TAPER_PHOTO, alt: "Taper clásico con volumen arriba", title: "Taper clásico", meta: "Mateo · 10 dic" },
  { id: "barba", src: CLASSIC_PHOTO, alt: "Barba perfilada con línea de mejilla", title: "Barba perfilada", meta: "Camilo · 9 dic" },
];

const TOPICS: readonly AttentionTopic[] = [
  { id: "alejando", icon: "trendDown", label: "Se están alejando", hint: "Pasó su ritmo de visita y no tienen cita.", count: 3, tone: "negative", cases: [{ id: "santiago", title: "Santiago Pérez" }, { id: "mateo", title: "Mateo Rojas" }, { id: "andres", title: "Andrés Gómez" }] },
  { id: "confirmar", icon: "clock", label: "Citas sin confirmar", hint: "Son de mañana y el cliente no respondió el recordatorio.", count: 2, tone: "warning", cases: [{ id: "julian", title: "Julián Torres" }, { id: "felipe", title: "Felipe Castro" }] },
  { id: "cumple", icon: "star", label: "Cumplen años esta semana", hint: "Un mensaje con un detalle los trae de vuelta.", count: 4, tone: "brand", onOpen: say("Abre los cumpleaños") },
];

const PRICES: FileItem = { id: "precios", name: "lista-de-precios.pdf", size: 420 * 1024, type: "application/pdf" };
const PHOTO: FileItem = { id: "fachada", name: "fachada-sede-centro.png", size: 1340 * 1024, type: "image/png", uri: SHOP_PHOTO };
const PORTRAIT: FileItem = { id: "perfil", name: "perfil.jpg", size: 312 * 1024, type: "image/jpeg", uri: MATEO_PHOTO };
const PHOTO_2: FileItem = { id: "fade", name: "fade-bajo.jpg", size: 620 * 1024, type: "image/jpeg", uri: SHARP_FADE_PHOTO };

const SECTIONS = [
  { value: "agenda", label: "Calendario y agenda" },
  { value: "cobro", label: "Cobro" },
  { value: "falta", label: "Algo que falta" },
];
const sendNothing = () => Promise.resolve();

/** Quita un archivo y ofrece recuperarlo. */
const dropFile = (files: readonly FileItem[], file: FileItem, onChange: (next: readonly FileItem[]) => void) => {
  onChange(files.filter((item) => item.id !== file.id));
  toast("Archivo quitado", { description: file.name, action: { label: "Deshacer", onClick: () => onChange(files) } });
};

/** El aviso ya puesto y quieto; se va con la muestra. */
function FixedToast() {
  React.useEffect(() => {
    const id = toast.success("Cita cancelada", { duration: Infinity, description: "Andrés Gómez, mañana a las 10:30", action: { label: "Deshacer", onClick: say("Cita recuperada") } });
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
          { mark: "El resumen: cuántos temas y cuántos casos. Con `title`, tu propia frase.", at: "3 temas · 9 casos" },
          { mark: "El tema más urgente: el orden de `topics` es la prioridad.", at: "Lo más urgente: Se están alejando (3)" },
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
            <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onPress={say("Abre las citas sin confirmar")} />
            <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onPress={say("Abre las cuentas sin cobrar")} />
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
          { mark: "La descripción dice por qué importa o qué pasará.", at: "Crea el primero." },
          { mark: "La acción: una, la que llena el vacío.", at: "Crear servicio ^1" },
        ],
        render: () => (
          <View testID="vacio">
            <EmptyState icon="scissors" title="Aún no hay servicios" description="Crea el primero." action={<Button onPress={say("Abre el servicio nuevo")}>Crear servicio</Button>} />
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
          { mark: "La pregunta, con el nombre de lo que se lanzó (`name`). Sale tras unas visitas o al terminar una tarea.", at: "¿Cómo te va con el calendario nuevo?" },
          { mark: "«Contar» abre la hoja de comentarios (FeedbackDialog).", at: "Contar ^1" },
          { mark: "La equis la cierra y no insiste. Se recuerda en el teléfono, por campaña.", at: "No por ahora" },
        ],
        render: () => <FeedbackCampaign campaign={{ id: "escena-anatomia", name: "el calendario nuevo" }} context="Calendario" done />,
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
        render: () => <FeedbackDialog sections={SECTIONS} defaultSection="agenda" context="Calendario" onSubmit={sendNothing} />,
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
          { mark: "Cada archivo elegido con su peso.", at: "lista-de-precios.pdf ^3" },
          { mark: "La equis lo quita.", at: "css:[aria-label='Quitar lista-de-precios.pdf']" },
        ],
        render: () => <Live<readonly FileItem[]> start={[PRICES]}>{(value, setValue) => <FileUpload accept="document" files={value} onFilesChange={setValue} label="Agregar soportes" hint="Hasta 3 archivos de 10 MB." multiple maxFiles={3} />}</Live>,
      },
    },
  },
  "file-preview": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El icono sale del tipo o de la extensión: imagen, PDF, hoja, comprimido, audio, video u otro.", at: "css:[data-testid=archivo] svg" },
          { mark: "El nombre. Si no cabe, se corta por el medio y la extensión sigue a la vista.", at: "lista-de-precios.pdf" },
          { mark: "El peso legible y el tipo; con error, el mensaje ocupa su sitio.", at: "css:[data-testid=archivo] [aria-label] > div + div > div + div" },
          { mark: "Quitar: solo con `onRemove`. Mantener pulsado el archivo ofrece lo mismo.", at: "Quitar lista-de-precios.pdf" },
        ],
        render: () => (
          <View testID="archivo">
            <Live<readonly FileItem[]> start={[PRICES]}>{(value, setValue) => <>{value.map((file) => <FilePreview key={file.id} file={file} onRemove={() => dropFile(value, file, setValue)} />)}</>}</Live>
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
          { mark: "Las fotos, en rejilla de tres por fila. Tocar una la abre en el visor.", at: ["css:[aria-label^='fachada-sede-centro.png']", "css:[aria-label^='fade-bajo.jpg']"] },
          { mark: "Los demás archivos salen debajo, en filas, con su nombre a la vista.", at: "lista-de-precios.pdf ^3" },
          { mark: "`onRemove` pone la equis en todos y recibe el archivo.", at: "css:[aria-label='Quitar fade-bajo.jpg']" },
        ],
        render: () => <Live<readonly FileItem[]> start={[PHOTO, PHOTO_2, PRICES]}>{(value, setValue) => <AttachmentList files={value} variant="grid" onRemove={(file) => dropFile(value, file, setValue)} />}</Live>,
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
          { mark: "description, el detalle. En pausa, al revisar o con error, su mensaje ocupa el sitio.", at: "312 filas" },
        ],
        render: () => (
          <View testID="subida">
            <UploadProgress status="uploading" value={42} label="Subiendo clientes…" description="312 filas" />
          </View>
        ),
      },
    },
  },
  "image-grid": {
    anatomia: {
      pieza: {
        lead: "Miniaturas cuadradas sin texto: el título y los datos salen en el visor.",
        parts: [
          { mark: "La foto, cuadrada y recortada al centro. Tres por fila; en una tableta, cinco.", at: "Fade bajo con raya marcada a navaja. Foto 1 de 3" },
          { mark: "La casilla, arriba a la derecha. Solo sale al elegir fotos.", at: "css:[aria-label^='Barba perfilada con línea de mejilla'] > div + div > div" },
          { mark: "La elegida, teñida y con su casilla marcada.", at: "Taper clásico con volumen arriba. Foto 2 de 3" },
        ],
        render: () => <Live start={["taper"]}>{(value, setValue) => <ImageGrid items={WORKS} selecting selectedIds={value} onSelectionChange={setValue} />}</Live>,
      },
    },
  },
  gallery: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "SectionHeader: título y descripción. El título va siempre.", at: ["Trabajos de Mateo", "6 fotos en su perfil"] },
          { mark: "La acción de la sección, una y corta.", at: "Subir fotos ^1" },
          { mark: "ImageGrid con las fotos, o el estado vacío si no hay ninguna.", at: ["Fade bajo con raya marcada a navaja. Foto 1 de 3", "Barba perfilada con línea de mejilla. Foto 3 de 3"] },
        ],
        render: () => <Gallery title="Trabajos de Mateo" description="6 fotos en su perfil" items={WORKS} action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir fotos</Button>} />,
      },
    },
  },
  "preview-card": {
    anatomia: {
      pieza: {
        lead: "La foto arriba y la información abajo, con las acciones en el «⋯».",
        parts: [
          { mark: "La foto en 16:9, o un icono si no hay.", at: "css:[data-testid=tarjeta] [aria-label^='Fade'] > div" },
          { mark: "El título y, debajo, los datos (`meta`).", at: ["Fade", "45 min · $38.000"] },
          { mark: "Las acciones, en el «⋯»: tocarlo no abre la tarjeta. Mantenerla pulsada ofrece las mismas.", at: "Más acciones de Fade" },
        ],
        render: () => (
          <View testID="tarjeta">
            <PreviewCard title="Fade" meta="45 min · $38.000" src={FADE_PHOTO} onPress={say("Abre el servicio Fade")} actions={{ items: [{ id: "edit", label: "Editar" }], onSelect: say("Abre el servicio para editarlo") }} />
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
          { mark: "Título y datos, al pie.", at: "Fade bajo con raya ^1" },
        ],
        render: () => (
          <View className="flex-1">
            <MediaViewer items={WORKS} onClose={say("Se cierra el visor")} />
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
          { mark: "Título y descripción: por qué está vacío.", at: ["Mateo aún no tiene fotos", "Sube sus mejores trabajos: los clientes los ven al reservar."] },
          { mark: "«Tomar una foto» abre la cámara (`onTakePhoto`).", at: "Tomar una foto ^1" },
          { mark: "«Elegir de tus fotos» abre las del teléfono (`onPickPhoto`).", at: "Elegir de tus fotos ^1" },
        ],
        render: () => (
          <View testID="sin-fotos">
            <EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube sus mejores trabajos: los clientes los ven al reservar." onTakePhoto={say("Abre la cámara")} onPickPhoto={say("Abre tus fotos")} />
          </View>
        ),
      },
    },
  },
});
