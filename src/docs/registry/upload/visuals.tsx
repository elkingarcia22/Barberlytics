import * as React from "react";
import {
  AttachmentList,
  FilePreview,
  FileUpload,
  ImageCropper,
  ImportCsvPanel,
  UploadProgress,
  UploadZone,
  type CsvPreviewColumn,
  type CsvPreviewRow,
  type ImageCropValue,
  type UploadProgressStatus,
} from "@/components/upload";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { DocVisual } from "../types";
import { CARD, MOLD_HISTORY, Mini, Pinned } from "../date/visuals/kit";
import { makeFile } from "./fixtures";

/**
 * Las fichas de carga de archivos (FilePreview, AttachmentList, FileUpload, UploadZone,
 * UploadProgress, ImportCsvPanel e ImageCropper), con archivos de la barbería.
 */

const noop = () => undefined;

const FILES = {
  prices: () => makeFile("lista-de-precios.pdf", 420, "application/pdf"),
  photo: () => makeFile("fachada-sede-centro.png", 1340, "image/png"),
  payroll: () => makeFile("nomina-septiembre.xlsx", 96, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
  contract: () => makeFile("contrato-camilo.docx", 58, "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
  gallery: () => makeFile("cortes-de-la-semana.zip", 8200, "application/zip"),
  video: () => makeFile("tutorial-fade.mp4", 18_200, "video/mp4"),
} as const;

type FileKey = keyof typeof FILES;
const files = (keys: FileKey[]) => keys.map((key) => FILES[key]());

/** Los archivos se crean una vez por pieza: un File nuevo en cada render no deja de cambiar. */
function useFiles(keys: FileKey[]) {
  const [list] = React.useState(() => files(keys));
  return list;
}

function Preview(props: Omit<React.ComponentProps<typeof FilePreview>, "file"> & { kind: FileKey }) {
  const { kind, ...rest } = props;
  const [file] = React.useState(() => FILES[kind]());
  return <FilePreview file={file} {...rest} />;
}

function List(props: Omit<React.ComponentProps<typeof AttachmentList>, "files"> & { keys: FileKey[] }) {
  const { keys, ...rest } = props;
  const list = useFiles(keys);
  return <AttachmentList files={list} {...rest} />;
}

/* ── FilePreview ───────────────────────────────────────────────────────────────────────── */

export const filePreviewVisual: DocVisual = {
  variants: {
    lead: "Un archivo con su icono, nombre y peso, en tres densidades. Toca uno.",
    items: [
      { id: "card", label: "Tarjeta", note: "card: en rejillas, cuando importa reconocer el tipo de un vistazo.", code: '<FilePreview file={file} variant="card" />', render: () => <Preview kind="prices" variant="card" className="w-48" /> },
      { id: "row", label: "Fila", note: "row: en listas verticales, con el nombre completo.", code: '<FilePreview file={file} variant="row" removable onRemove={quitar} />', render: () => <Preview kind="payroll" variant="row" removable onRemove={noop} className="w-64" /> },
      { id: "compact", label: "Chip", note: "compact: en un resumen o junto a un mensaje.", code: '<FilePreview file={file} variant="compact" />', render: () => <Preview kind="photo" variant="compact" /> },
    ],
  },
  anatomy: {
    lead: "Icono según el tipo, nombre, peso y, si se puede, el botón de quitar.",
    render: () => (
      <Pinned className="w-80" pins={[{ n: 1, at: "-left-7 top-3" }, { n: 2, at: "left-24 -top-3" }, { n: 3, at: "left-24 -bottom-3" }, { n: 4, at: "-right-7 top-3" }]}>
        <Preview kind="contract" variant="row" removable onRemove={noop} />
      </Pinned>
    ),
    marks: [
      "El icono sale del tipo MIME: imagen, PDF, hoja, documento, comprimido, audio, video u otro.",
      "El nombre, recortado con «…» si no cabe.",
      "El peso legible (KB, MB); con error, el mensaje ocupa su sitio.",
      "Quitar: solo con removable; el padre decide qué pasa.",
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Listo", render: () => <Preview kind="prices" variant="row" className="w-72" /> },
      { id: "removable", label: "Se puede quitar", render: () => <Preview kind="prices" variant="row" removable onRemove={noop} className="w-72" /> },
      { id: "error", label: "Error", note: "error cambia el borde y el icono de ese archivo.", render: () => <Preview kind="video" variant="row" removable onRemove={noop} error="Pesa más de 10 MB." className="w-72" /> },
      { id: "disabled", label: "Deshabilitado", note: "Baja la opacidad y oculta quitar.", render: () => <Preview kind="prices" variant="row" removable disabled className="w-72" /> },
    ],
  },
  keyboard: [
    { key: "Tab", does: "llega al botón de quitar de cada archivo" },
    { key: "Enter / Espacio", does: "quita el archivo (onRemove)" },
  ],
  checks: [
    { id: "remove-name", title: "Quitar tiene nombre en español", detail: "Hoy el botón dice «Remove …» al lector: pendiente traducirlo en el componente.", code: 'aria-label="Quitar contrato-camilo.docx"' },
    { id: "same", title: "Una sola densidad por lista", detail: "No mezcles card, row y compact en la misma lista.", code: 'variant="row"' },
    { id: "error", title: "El error es del archivo", detail: "Si falla un archivo, el error va aquí; si falla la carga entera, arriba.", code: 'error="Pesa más de 10 MB."' },
    { id: "parent", title: "Quitar lo decide el padre", detail: "onRemove solo avisa; filtra tu lista.", code: "onRemove={() => setFiles(files.filter((f) => f !== file))}" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace FilePreview", body: "Tarjeta, fila y chip para un archivo con icono por tipo." }],
};

/* ── AttachmentList ────────────────────────────────────────────────────────────────────── */

function ClientDocuments() {
  const initial = useFiles(["contract", "prices", "photo"]);
  const [list, setList] = React.useState<File[]>(initial);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Documentos de Camilo</p>
      <p className="mb-3 mt-0.5 text-xs text-text-muted">Equipo › Camilo › Archivos</p>
      <AttachmentList files={list} removable onRemove={(index) => setList((prev) => prev.filter((_, i) => i !== index))} />
      {list.length < initial.length && (
        <Button size="sm" variant="ghost" className="mt-2" onClick={() => setList(initial)}>
          Deshacer
        </Button>
      )}
    </div>
  );
}

export const attachmentListVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Varios FilePreview con el mismo layout. Toca uno.",
    items: [
      { id: "list", label: "Lista", note: "Filas: el nombre completo se lee entero.", code: '<AttachmentList files={files} variant="list" />', render: () => <List keys={["contract", "prices"]} variant="list" className="w-72" /> },
      { id: "grid", label: "Rejilla", note: "Tarjetas: el tipo se reconoce de un vistazo.", code: '<AttachmentList files={files} variant="grid" />', render: () => <List keys={["prices", "photo", "payroll"]} variant="grid" className="w-[420px]" /> },
      { id: "compact", label: "Chips", note: "Para un resumen al pie de un mensaje.", code: '<AttachmentList files={files} variant="compact" />', render: () => <List keys={["prices", "photo", "payroll"]} variant="compact" className="w-80" /> },
    ],
  },
  anatomy: {
    lead: "Un contenedor que reparte FilePreview según el layout; vacía, enseña un EmptyState.",
    render: () => (
      <Pinned className="w-80" pins={[{ n: 1, at: "-left-7 top-3" }, { n: 2, at: "-right-7 top-3" }]}>
        <List keys={["contract", "prices"]} removable onRemove={noop} />
      </Pinned>
    ),
    marks: ["Cada archivo es un FilePreview con la densidad del layout.", "removable pone quitar en todos; onRemove avisa con el índice."],
  },
  states: {
    items: [
      { id: "full", label: "Con archivos", render: () => <List keys={["contract", "prices", "photo"]} className="w-72" /> },
      { id: "removable", label: "Se pueden quitar", render: () => <List keys={["contract", "prices"]} removable onRemove={noop} className="w-72" /> },
      { id: "empty", label: "Vacía", note: "Sin archivos, un EmptyState (o el tuyo con emptyState).", render: () => <AttachmentList files={[]} className="w-72" /> },
      { id: "disabled", label: "Deshabilitada", render: () => <List keys={["contract", "prices"]} removable disabled className="w-72" /> },
    ],
  },
  inAction: { lead: "Los documentos de un barbero: quitar uno lo saca de la lista y se puede deshacer.", hint: "Quita un archivo", render: () => <ClientDocuments /> },
  keyboard: [
    { key: "Tab", does: "pasa por el botón de quitar de cada archivo" },
    { key: "Enter / Espacio", does: "quita el archivo enfocado" },
  ],
  checks: [
    { id: "empty", title: "El vacío dice qué hacer", detail: "emptyState con el siguiente paso, no un hueco en blanco.", code: 'emptyState={<EmptyState title="Sin documentos" … />}' },
    { id: "layout", title: "Layout según lo que importa", detail: "grid para reconocer el tipo, list para leer el nombre.", code: 'variant="list"' },
    { id: "undo", title: "Quitar se deshace", detail: "Si quitar es definitivo, ofrece deshacer o confirma antes.", code: "<Button>Deshacer</Button>" },
    { id: "remove-name", title: "Quitar con nombre", detail: "Hereda el «Remove …» en inglés de FilePreview: pendiente en el componente.", code: 'aria-label="Quitar lista-de-precios.pdf"' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace AttachmentList", body: "Lista, rejilla o chips de archivos con estado vacío." }],
};

/* ── FileUpload ────────────────────────────────────────────────────────────────────────── */

function StaticUpload(props: React.ComponentProps<typeof FileUpload> & { keys?: FileKey[] }) {
  const { keys = [], ...rest } = props;
  const list = useFiles(keys);
  return <FileUpload value={list} onChange={noop} buttonLabel="Elegir archivo" className="w-64" {...rest} />;
}

function ExpenseReceipt() {
  const [list, setList] = React.useState<File[]>([]);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Nuevo gasto · Ceras y pomadas</p>
      <p className="mb-4 mt-0.5 text-xs text-text-muted">$ 186.000 · Proveedor Barber Supply</p>
      <FileUpload value={list} onChange={setList} label="Factura" buttonLabel="Adjuntar factura" accept=".pdf,image/*" maxSizeMB={5} description="PDF o foto, hasta 5 MB." />
    </div>
  );
}

export const fileUploadVisual: DocVisual = {
  variants: {
    lead: "Un botón que abre el selector y la lista de lo elegido debajo. Toca uno.",
    items: [
      { id: "single", label: "Un archivo", note: "La factura de un gasto, el contrato de un barbero.", code: '<FileUpload value={files} onChange={setFiles} buttonLabel="Elegir archivo" />', render: () => <StaticUpload label="Contrato" /> },
      { id: "multiple", label: "Varios", note: "multiple acumula selecciones; maxFiles pone el tope.", code: "<FileUpload multiple maxFiles={3} … />", render: () => <StaticUpload label="Fotos del local" multiple keys={["photo", "gallery"]} /> },
      { id: "rules", label: "Con reglas", note: "accept y maxSizeMB: el error sale de ellas.", code: '<FileUpload accept=".pdf" maxSizeMB={5} description="Solo PDF, hasta 5 MB." />', render: () => <StaticUpload label="Lista de precios" accept=".pdf" maxSizeMB={5} description="Solo PDF, hasta 5 MB." /> },
    ],
  },
  anatomy: {
    lead: "Etiqueta, botón, ayuda y la lista de archivos con su quitar.",
    render: () => (
      <Pinned className="w-72" pins={[{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-8" }, { n: 3, at: "-left-7 top-[76px]" }, { n: 4, at: "-right-7 bottom-2" }]}>
        <StaticUpload label="Factura" description="PDF o foto, hasta 5 MB." keys={["prices"]} className="w-72" />
      </Pinned>
    ),
    marks: [
      "La etiqueta del campo.",
      "El botón abre el selector del sistema (un input file oculto).",
      "La ayuda; con error, el mensaje (externo o de validación) ocupa su sitio.",
      "Cada archivo elegido con su peso y el botón de quitar.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <StaticUpload label="Factura" /> },
      { id: "chosen", label: "Con archivo", render: () => <StaticUpload label="Factura" keys={["prices"]} /> },
      { id: "error", label: "Error", note: "error tiene prioridad sobre la validación local.", render: () => <StaticUpload label="Factura" error="El archivo pesa más de 5 MB." /> },
      { id: "disabled", label: "Deshabilitado", note: "El botón se apaga y no se puede quitar nada.", render: () => <StaticUpload label="Factura" keys={["prices"]} disabled /> },
    ],
  },
  inAction: { lead: "Adjuntar la factura de un gasto sin salir del formulario.", hint: "Adjunta un archivo", render: () => <ExpenseReceipt /> },
  keyboard: [
    { key: "Tab", does: "llega al botón y luego a quitar de cada archivo" },
    { key: "Enter / Espacio", does: "abre el selector de archivos o quita el enfocado" },
  ],
  checks: [
    { id: "spanish", title: "Botón en español", detail: "buttonLabel por defecto es «Choose file».", code: 'buttonLabel="Adjuntar factura"' },
    { id: "rules", title: "Reglas declaradas", detail: "accept y maxSizeMB siempre, y dilas en description.", code: 'accept=".pdf,image/*" maxSizeMB={5}' },
    { id: "remove-name", title: "Quitar tiene nombre", detail: "El botón de quitar es solo una X sin aria-label: pendiente en el componente.", code: 'aria-label="Quitar factura.pdf"' },
    { id: "label", title: "Tiene etiqueta", detail: "label sobre el botón dice qué se adjunta.", code: 'label="Factura"' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace FileUpload", body: "Botón de carga con validación y lista de archivos." }],
};

/* ── UploadZone ────────────────────────────────────────────────────────────────────────── */

const IDLE = "Arrastra los archivos aquí o haz clic para buscarlos";
const ACTIVE = "Suelta para cargar…";

function StaticZone(props: React.ComponentProps<typeof UploadZone> & { keys?: FileKey[] }) {
  const { keys = [], ...rest } = props;
  const list = useFiles(keys);
  return <UploadZone value={list} onChange={noop} idleText={IDLE} activeText={ACTIVE} className="w-[360px]" {...rest} />;
}

function GalleryUpload() {
  const [list, setList] = React.useState<File[]>([]);
  return (
    <UploadZone
      value={list}
      onChange={setList}
      multiple
      accept="image/*"
      maxFiles={6}
      maxSizeMB={8}
      label="Galería del perfil"
      description="Hasta 6 fotos de cortes, de 8 MB cada una."
      idleText="Arrastra las fotos de los cortes o haz clic"
      activeText={ACTIVE}
      validate={(incoming) => {
        const names = new Set(list.map((file) => file.name));
        const repeated = incoming.find((file) => names.has(file.name));
        return repeated ? `«${repeated.name}» ya está en la galería.` : null;
      }}
      className="w-full max-w-xl"
    />
  );
}

export const uploadZoneVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una zona grande para soltar archivos o hacer clic. Toca uno.",
    items: [
      { id: "default", label: "Zona", note: "La carga principal de una pantalla.", code: "<UploadZone value={files} onChange={setFiles} idleText=\"…\" activeText=\"…\" />", render: () => <StaticZone /> },
      { id: "multiple", label: "Varios archivos", note: "multiple y maxFiles; lo elegido se lista debajo.", code: "<UploadZone multiple maxFiles={6} … />", render: () => <StaticZone multiple keys={["photo", "gallery"]} /> },
      { id: "ai", label: "Con IA", note: "isAI: borde y barrido de IA, solo para cargas que la IA va a leer.", code: "<UploadZone isAI idleText=\"Suelta la factura y la IA la lee\" />", render: () => <StaticZone isAI idleText="Suelta la factura y la IA llena el gasto" /> },
    ],
  },
  anatomy: {
    lead: "Etiqueta, la zona con su icono y texto, ayuda y lo ya elegido.",
    render: () => (
      <Pinned className="w-[380px] max-w-full" pins={[{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-16" }, { n: 3, at: "right-1/3 top-12" }, { n: 4, at: "-left-7 bottom-1" }]}>
        <StaticZone label="Galería del perfil" description="Hasta 6 fotos de 8 MB." className="w-[380px]" />
      </Pinned>
    ),
    marks: [
      "La etiqueta.",
      "La zona: se suelta encima o se hace clic para abrir el selector.",
      "idleText en reposo y activeText mientras se arrastra encima (la zona crece un poco).",
      "La ayuda o el error de validación.",
    ],
  },
  states: {
    items: [
      { id: "idle", label: "Reposo", render: () => <StaticZone /> },
      { id: "chosen", label: "Con archivos", render: () => <StaticZone multiple keys={["photo", "prices"]} /> },
      { id: "error", label: "Error", note: "El fondo y el borde se tiñen; el mensaje sale debajo.", render: () => <StaticZone error="«tutorial-fade.mp4» pesa más de 8 MB." /> },
      { id: "disabled", label: "Deshabilitada", render: () => <StaticZone disabled /> },
    ],
  },
  inAction: { lead: "La galería del perfil: solo imágenes, máximo seis, y no deja subir dos veces la misma.", hint: "Suelta o elige fotos", render: () => <GalleryUpload /> },
  keyboard: [{ key: "Tab", does: "solo llega a los botones de quitar: la zona aún no recibe el foco (pendiente en el componente)" }],
  checks: [
    { id: "focus", title: "Se llega con el teclado", detail: "Hoy la zona es un div sin foco: acompáñala de un botón «Elegir archivos» hasta que el componente lo resuelva.", code: '<Button onClick={abrirSelector}>Elegir archivos</Button>' },
    { id: "spanish", title: "Textos en español", detail: "idleText y activeText vienen en inglés por defecto.", code: 'idleText="Arrastra los archivos aquí…"' },
    { id: "validate", title: "Reglas de negocio", detail: "validate para duplicados, nombres o cuotas.", code: "validate={(files) => repetido ? \"Ya está\" : null}" },
    { id: "ai", title: "IA solo si la hay", detail: "isAI es para cargas que lee la IA, no decoración.", code: "isAI" },
    { id: "remove-name", title: "Quitar con nombre", detail: "La X de cada archivo no tiene aria-label: pendiente en el componente.", code: 'aria-label="Quitar foto.png"' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace UploadZone", body: "Arrastrar y soltar con validación, IA opcional y lista de archivos." }],
};

/* ── UploadProgress ────────────────────────────────────────────────────────────────────── */

const STATUS_LABEL: Record<UploadProgressStatus, string> = { idle: "En espera", validating: "Revisando filas…", uploading: "Subiendo clientes…", success: "Clientes importados", error: "No se pudo importar" };

/** Recorre la subida sola (0 → 100, revisión, listo) y vuelve a empezar; quieta con reduced motion. */
function LoopingProgress() {
  const reduced = useReducedMotion();
  const [tick, setTick] = React.useState(reduced ? 20 : 0);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setTick((value) => (value + 1) % 30), 160);
    return () => window.clearInterval(timer);
  }, [reduced]);
  const status: UploadProgressStatus = tick < 20 ? "uploading" : tick < 25 ? "validating" : "success";
  const value = Math.min(100, tick * 5);
  return <UploadProgress className="w-80" value={value} status={status} label={STATUS_LABEL[status]} description="clientes-sede-centro.csv · 312 filas" />;
}

function ImportRun() {
  const [status, setStatus] = React.useState<UploadProgressStatus>("idle");
  const [value, setValue] = React.useState(0);
  React.useEffect(() => {
    if (status !== "uploading") return;
    const timer = window.setInterval(() => setValue((prev) => Math.min(100, prev + 5)), 120);
    return () => window.clearInterval(timer);
  }, [status]);
  React.useEffect(() => {
    if (status === "uploading" && value >= 100) {
      const timer = window.setTimeout(() => setStatus("validating"), 0);
      return () => window.clearTimeout(timer);
    }
    if (status !== "validating") return;
    const timer = window.setTimeout(() => setStatus("success"), 900);
    return () => window.clearTimeout(timer);
  }, [status, value]);
  const busy = status === "uploading" || status === "validating";
  return (
    <div className={CARD}>
      <UploadProgress value={value} status={status} label={STATUS_LABEL[status]} description="clientes-sede-centro.csv · 312 filas" />
      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          disabled={busy}
          onClick={() => {
            setValue(0);
            setStatus("uploading");
          }}
        >
          {status === "success" ? "Repetir" : "Importar"}
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => setStatus("error")}>
          Simular fallo
        </Button>
      </div>
    </div>
  );
}

export const uploadProgressVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una barra con icono, texto y porcentaje que cambia con el estado. Toca uno.",
    items: [
      { id: "uploading", label: "Subiendo", note: "uploading: barra y porcentaje.", code: '<UploadProgress status="uploading" value={42} label="Subiendo clientes…" />', render: () => <UploadProgress className="w-80" status="uploading" value={42} label={STATUS_LABEL.uploading} description="312 filas" /> },
      { id: "validating", label: "Revisando", note: "validating: lo que pasa después de subir (parseo, chequeos).", code: '<UploadProgress status="validating" value={100} />', render: () => <UploadProgress className="w-80" status="validating" value={100} label={STATUS_LABEL.validating} description="312 filas" /> },
      { id: "success", label: "Listo", code: '<UploadProgress status="success" value={100} />', render: () => <UploadProgress className="w-80" status="success" value={100} label={STATUS_LABEL.success} description="310 nuevos · 2 repetidos" /> },
      { id: "error", label: "Falló", note: "error reemplaza la descripción con el mensaje real.", code: '<UploadProgress status="error" error="La fila 18 no tiene celular." />', render: () => <UploadProgress className="w-80" status="error" value={60} label={STATUS_LABEL.error} error="La fila 18 no tiene celular." /> },
    ],
  },
  anatomy: {
    lead: "Icono del estado, texto, porcentaje y la barra (role=\"progressbar\").",
    render: () => <LoopingProgress />,
    marks: [
      "El icono cambia con el estado: espera, subida, revisión, listo o error.",
      "label es el texto principal y el aria-label de la barra; description, el detalle.",
      "El porcentaje a la derecha (nunca en idle; showValue lo apaga).",
      "La barra con aria-valuenow: se anuncia sola.",
    ],
  },
  states: {
    items: (["idle", "uploading", "validating", "success", "error"] as const).map((status) => ({
      id: status,
      label: STATUS_LABEL[status],
      render: () => <UploadProgress className="w-80" status={status} value={status === "idle" ? 0 : status === "uploading" ? 55 : 100} label={STATUS_LABEL[status]} description="clientes-sede-centro.csv" error={status === "error" ? "La fila 18 no tiene celular." : undefined} />,
    })),
  },
  inAction: { lead: "Importar la base de clientes: subida, revisión y listo, o el error del servidor para corregir.", hint: "Importa o simula un fallo", render: () => <ImportRun /> },
  checks: [
    { id: "real", title: "El progreso es real", detail: "Si no conoces el avance, no es esta pieza: usa Skeleton o un Spinner.", code: "value={bytesSubidos / total * 100}" },
    { id: "success", title: "Listo cuando el servidor lo dice", detail: "No pases a success antes de la confirmación.", code: 'onSuccess={() => setStatus("success")}' },
    { id: "error", title: "El error del servidor", detail: "Pasa el mensaje real para saber si reintentar.", code: "error={err.message}" },
    { id: "label", title: "label siempre", detail: "Es también el nombre de la barra para el lector.", code: 'label="Subiendo clientes…"' },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace UploadProgress", body: "Cinco estados de una carga con barra y porcentaje." }],
};

/* ── ImportCsvPanel ────────────────────────────────────────────────────────────────────── */

const CSV = `nombre,celular,barbero,ultima_visita
Santiago Pérez,3001234567,Mateo,2026-09-12
Julián Torres,3109876543,Camilo,2026-09-03
Andrés Gómez,3157654321,Mateo,2026-08-28
Mateo Rojas,3201112233,Daniela,2026-09-18`;
const COLUMNS: CsvPreviewColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "celular", label: "Celular" },
  { key: "barbero", label: "Barbero" },
  { key: "ultima_visita", label: "Última visita" },
];
const ROWS: CsvPreviewRow[] = CSV.split("\n").slice(1).map((line) => {
  const [nombre, celular, barbero, ultima_visita] = line.split(",");
  return { nombre, celular, barbero, ultima_visita };
});
const csvFile = () => new File([CSV], "clientes-sede-centro.csv", { type: "text/csv" });

function StaticPanel(props: Partial<React.ComponentProps<typeof ImportCsvPanel>> & { withFile?: boolean }) {
  const { withFile = true, ...rest } = props;
  const [file] = React.useState(csvFile);
  return (
    <Mini width={640} scale={0.36}>
      <ImportCsvPanel file={withFile ? file : undefined} previewColumns={withFile ? COLUMNS : undefined} previewRows={withFile ? ROWS : undefined} {...rest} />
    </Mini>
  );
}

function AnatomyPanel() {
  const [file] = React.useState(csvFile);
  return <ImportCsvPanel file={file} previewColumns={COLUMNS} previewRows={ROWS.slice(0, 2)} actions={<Button size="sm">Importar clientes</Button>} />;
}

function ImportClients() {
  const [file, setFile] = React.useState<File>();
  const [status, setStatus] = React.useState<UploadProgressStatus>("idle");
  const [progress, setProgress] = React.useState(0);
  React.useEffect(() => {
    if (status !== "uploading") return;
    const timer = window.setInterval(() => setProgress((prev) => Math.min(100, prev + 10)), 120);
    return () => window.clearInterval(timer);
  }, [status]);
  React.useEffect(() => {
    if (status !== "uploading" || progress < 100) return;
    const timer = window.setTimeout(() => setStatus("success"), 400);
    return () => window.clearTimeout(timer);
  }, [status, progress]);
  const busy = status === "uploading";
  return (
    <ImportCsvPanel
      className="w-full max-w-2xl"
      file={file}
      onFileChange={(next) => {
        setFile(next[0]);
        setStatus("idle");
        setProgress(0);
      }}
      previewColumns={file ? COLUMNS : undefined}
      previewRows={file ? ROWS : undefined}
      status={status}
      progress={progress}
      actions={
        <>
          {!file && (
            <Button variant="outline" onClick={() => setFile(csvFile())}>
              Usar el archivo de ejemplo
            </Button>
          )}
          <Button disabled={!file || busy || status === "success"} onClick={() => setStatus("uploading")}>
            {status === "success" ? "Importados" : "Importar clientes"}
          </Button>
        </>
      }
    />
  );
}

export const importCsvPanelVisual: DocVisual = {
  variants: {
    lead: "Zona, archivo, vista previa y progreso en un solo panel. Toca uno.",
    items: [
      { id: "empty", label: "Por elegir", note: "Sin file, el panel es una UploadZone.", code: "<ImportCsvPanel onFileChange={leer} />", render: () => <StaticPanel withFile={false} /> },
      { id: "preview", label: "Vista previa", note: "Con file y filas ya leídas: las primeras para revisar.", code: "<ImportCsvPanel file={file} previewColumns={cols} previewRows={rows} />", render: () => <StaticPanel /> },
      { id: "uploading", label: "Importando", note: "En uploading la tabla se oculta y manda la barra.", code: '<ImportCsvPanel status="uploading" progress={60} … />', render: () => <StaticPanel status="uploading" progress={60} /> },
    ],
  },
  anatomy: {
    lead: "Una tarjeta que orquesta piezas del sistema; no lee el archivo, se lo dan leído.",
    render: () => (
      <Pinned className="w-full max-w-xl" pins={[{ n: 1, at: "-left-3 top-16" }, { n: 2, at: "-left-3 top-36" }, { n: 3, at: "-right-3 top-56" }, { n: 4, at: "-right-3 bottom-3" }]}>
        <AnatomyPanel />
      </Pinned>
    ),
    marks: [
      "El archivo elegido (FilePreview); sin archivo, una UploadZone.",
      "La vista previa: las columnas y filas que pasa el padre.",
      "UploadProgress con status y progress.",
      "actions: los botones del pie (importar, cancelar).",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin archivo", render: () => <StaticPanel withFile={false} /> },
      { id: "preview", label: "Con vista previa", render: () => <StaticPanel /> },
      { id: "uploading", label: "Importando", render: () => <StaticPanel status="uploading" progress={60} /> },
      { id: "success", label: "Importado", render: () => <StaticPanel status="success" progress={100} /> },
      { id: "error", label: "Error", note: "El archivo se puede quitar y la vista previa sigue para corregir.", render: () => <StaticPanel status="error" error="La fila 3 tiene un celular de 9 dígitos." /> },
    ],
  },
  inAction: { lead: "Traer la base de clientes de otra sede: elegir, revisar las primeras filas e importar.", hint: "Usa el archivo de ejemplo e importa", render: () => <ImportClients /> },
  keyboard: [
    { key: "Tab", does: "pasa por quitar el archivo y los botones del pie" },
    { key: "Enter / Espacio", does: "activa el botón enfocado" },
  ],
  checks: [
    { id: "few", title: "Pocas filas de muestra", detail: "5 a 10: la tabla no pagina.", code: "previewRows={rows.slice(0, 5)}" },
    { id: "server", title: "La validación es del servidor", detail: "El parseo en cliente es solo para la vista previa.", code: "status={mutation.status}" },
    { id: "busy", title: "Importar se apaga mientras trabaja", detail: "Deshabilita el botón en uploading y validating.", code: 'disabled={status === "uploading"}' },
    { id: "error", title: "El error deja corregir", detail: "Muestra el mensaje del servidor con la fila.", code: 'error="La fila 3 tiene un celular de 9 dígitos."' },
    { id: "zone", title: "La zona hereda lo de UploadZone", detail: "Sin foco por teclado: ofrece también un botón para elegir el archivo.", code: "actions={<Button>Elegir archivo</Button>}" },
  ],
  history: [MOLD_HISTORY, { date: "20 sep 2026", title: "Nace ImportCsvPanel", body: "Importación CSV con vista previa y progreso, sin parsear por sí mismo." }],
};

/* ── ImageCropper ──────────────────────────────────────────────────────────────────────── */

const SAMPLE = "/login-barberia.webp";

function LogoCrop() {
  const [value, setValue] = React.useState<ImageCropValue | null>(null);
  return (
    <div className="w-full max-w-md space-y-2">
      <ImageCropper image={SAMPLE} aspect={16 / 9} onChange={setValue} />
      <p className="font-mono text-[11px] tabular-nums text-text-muted">{value ? `${Math.round(value.area.width)} × ${Math.round(value.area.height)} px · ${value.rotation}°` : "Mueve, acerca o gira la portada"}</p>
    </div>
  );
}

const miniCropper = (props: Partial<React.ComponentProps<typeof ImageCropper>>) => (
  <Mini width={420} scale={0.3}>
    <ImageCropper image={SAMPLE} {...props} />
  </Mini>
);

export const imageCropperVisual: DocVisual = {
  variants: {
    lead: "La imagen bajo un marco fijo, con zoom y giro. Lo que cambia es la forma del hueco. Toca uno.",
    items: [
      { id: "square", label: "Cuadrado", note: "aspect={1}: el isologo de la barbería.", code: "<ImageCropper image={src} aspect={1} />", render: () => miniCropper({ aspect: 1 }) },
      { id: "round", label: "Redondo", note: "cropShape=\"round\": la foto de perfil de un barbero.", code: '<ImageCropper image={src} aspect={1} cropShape="round" />', render: () => miniCropper({ aspect: 1, cropShape: "round" }) },
      { id: "wide", label: "Portada", note: "aspect={16 / 9}: la portada de la reserva online.", code: "<ImageCropper image={src} aspect={16 / 9} />", render: () => miniCropper({ aspect: 16 / 9 }) },
      { id: "simple", label: "Sin extras", note: "Sin giro fino ni «Encajar entera»: solo mover y acercar.", code: "<ImageCropper fineRotation={false} allowFit={false} />", render: () => miniCropper({ aspect: 1, fineRotation: false, allowFit: false }) },
    ],
  },
  anatomy: {
    lead: "El área de recorte arriba y, debajo, los controles de zoom, giro y encaje.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ n: 1, at: "-left-3 top-6" }, { n: 2, at: "-right-3 top-1/2" }, { n: 3, at: "-left-3 bottom-24" }, { n: 4, at: "-left-3 bottom-10" }]}>
        <ImageCropper image={SAMPLE} aspect={1} cropShape="round" />
      </Pinned>
    ),
    marks: [
      "El área: se arrastra para mover y se acerca con la rueda, el pellizco o + y −.",
      "La guía del recorte (cuadrada o redonda); lo de fuera se oscurece.",
      "Zoom con su barra; «Encajar entera» baja del mínimo y deja transparente lo que sobra.",
      "Giro de 90° y giro fino de −45° a 45°.",
    ],
  },
  states: {
    items: [
      { id: "rect", label: "Recorte cuadrado", render: () => miniCropper({ aspect: 1 }) },
      { id: "round", label: "Guía redonda", note: "El resultado sigue siendo rectangular.", render: () => miniCropper({ aspect: 1, cropShape: "round" }) },
      { id: "wide", label: "Portada", render: () => miniCropper({ aspect: 16 / 9 }) },
    ],
  },
  inAction: { lead: "Encuadrar la portada de la reserva online: el recorte se calcula en píxeles de la foto original.", hint: "Arrastra, acerca o gira", render: () => <LogoCrop /> },
  keyboard: [
    { key: "Tab", does: "pasa del área a las barras de zoom y giro y a los botones" },
    { key: "← → ↑ ↓", does: "con el área enfocada, mueve la imagen; en una barra, cambia el valor" },
    { key: "+ / −", does: "acerca o aleja con el área enfocada" },
    { key: "Enter / Espacio", does: "gira 90° o encaja la imagen con el botón enfocado" },
  ],
  checks: [
    { id: "shape", title: "El hueco real", detail: "aspect y cropShape del sitio donde se verá (logo, avatar, portada).", code: 'aspect={1} cropShape="round"' },
    { id: "preview", title: "Vista previa en su sitio", detail: "En el diálogo, renderPreview con el lugar real, no la imagen suelta.", code: "renderPreview={(src) => <AvatarPreview src={src} />}" },
    { id: "png", title: "PNG si hay transparencia", detail: "WebP solo para fotos.", code: 'output={{ type: "image/png" }}' },
    { id: "svg", title: "SVG sin rasterizar", detail: "Ofrece onSkip para usarlo sin recortar.", code: "onSkip={usarOriginal}" },
    { id: "labels", title: "Controles con nombre", detail: "labels viene en español; si cambias alguno, que siga diciendo qué hace.", code: 'labels={{ zoom: "Acercar" }}' },
  ],
  history: [MOLD_HISTORY, { date: "29 sep 2026", title: "Nace ImageCropper", body: "Recorte con zoom, giro y encaje, y su ImageCropDialog que exporta el resultado." }],
};
