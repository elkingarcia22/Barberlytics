import { Ban } from "@/icons/glyphs/Ban";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { ChartNoAxesColumn } from "@/icons/glyphs/ChartNoAxesColumn";
import { Download } from "@/icons/glyphs/Download";
import { Eye } from "@/icons/glyphs/Eye";
import { FileLock2 } from "@/icons/glyphs/FileLock2";
import { Megaphone } from "@/icons/glyphs/Megaphone";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { NotebookPen } from "@/icons/glyphs/NotebookPen";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { Tag } from "@/icons/glyphs/Tag";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { Upload } from "@/icons/glyphs/Upload";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import type { AppMessageKey } from "@/app/i18n/types";
import type { RailActionSpec } from "@/components/action-rail";
import type { CustomerPermissions } from "@/features/customers/customerAccess";

export interface BookListHandlers {
  create: () => void;
  importList: () => void;
  exportList: () => void;
  open: () => void;
  book: () => void;
  note: () => void;
  block: () => void;
  remove: () => void;
  /** Escribirles por WhatsApp a los marcados. Sin él (sin permiso de contacto), la acción no sale. */
  whatsapp?: () => void;
  /** Poner o quitar una etiqueta a los marcados. */
  tag?: () => void;
  /** Mandar una campaña a lo filtrado (o al grupo guardado que coincide), ver las campañas y las solicitudes de datos: solo quien gestiona o lleva la privacidad. */
  campaign?: () => void;
  campaigns?: () => void;
  privacyRequests?: () => void;
}

/**
 * Las acciones de la lista de «Clientes 2», con el mismo modelo que la barra flotante: las de la pantalla (crear,
 * importar, descargar), las de un cliente (vistazo, ficha, agendar, nota, bloquear, borrar) y las de varios (WhatsApp,
 * etiqueta). Cada una sale solo si su permiso lo deja, igual que en Clientes.
 */
export function bookListActions(t: (key: AppMessageKey) => string, on: BookListHandlers, single: { blocked: boolean } | undefined, perms: CustomerPermissions): readonly RailActionSpec[] {
  const blocked = single?.blocked ?? false;
  const actions: (RailActionSpec | false)[] = [
    perms.canCreate && { id: "create", label: t("customers.action.create"), icon: <UserPlus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: on.create },
    perms.canImport && { id: "import", label: t("customers.action.import"), icon: <Upload className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.importList },
    perms.canExport && { id: "export", label: t("customers.action.export"), icon: <Download className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.exportList },
    Boolean(on.campaign) && { id: "campaign", label: t("customers.action.campaign"), icon: <Megaphone className="size-5" strokeWidth={2} />, scope: ["screen", "bulk", "single"], onSelect: on.campaign },
    Boolean(on.campaigns) && { id: "campaigns", label: t("customers.action.campaigns"), icon: <ChartNoAxesColumn className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.campaigns },
    Boolean(on.privacyRequests) && { id: "privacy-requests", label: t("customers.action.privacyRequests"), icon: <FileLock2 className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.privacyRequests },
    { id: "open", label: t("book.action.open"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: on.open },
    { id: "book", label: t("book.action.book"), icon: <CalendarPlus className="size-5" strokeWidth={2} />, scope: ["single"], blockedReason: blocked ? t("customers.action.bookBlocked") : null, onSelect: on.book },
    Boolean(on.whatsapp) && { id: "whatsapp", label: t("customers.action.whatsapp"), icon: <MessageCircle className="size-5" strokeWidth={2} />, scope: ["single", "bulk"], countInLabel: true, onSelect: on.whatsapp },
    Boolean(on.tag) && { id: "tag", label: t("customers.action.tag"), icon: <Tag className="size-5" strokeWidth={2} />, scope: ["single", "bulk"], countInLabel: true, onSelect: on.tag },
    perms.canCreateNotes && { id: "note", label: t("customers.action.note"), icon: <NotebookPen className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: on.note },
    perms.canEdit &&
      (blocked
        ? { id: "unblock", label: t("customers.action.unblock"), icon: <ShieldCheck className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: on.block }
        : { id: "block", label: t("customers.action.block"), icon: <Ban className="size-5" strokeWidth={2} />, scope: ["single"], tone: "danger", overflow: true, onSelect: on.block }),
    perms.canDelete && { id: "delete", label: t("customers.action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["single"], tone: "danger", overflow: true, onSelect: on.remove },
  ];
  return actions.filter((action): action is RailActionSpec => action !== false);
}
