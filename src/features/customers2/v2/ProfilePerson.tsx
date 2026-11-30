import { Skeleton } from "@/components/ui/skeleton";
import { CustomerTags } from "@/features/customers/CustomerLoyalty";
import { CustomerNotes } from "@/features/customers/CustomerOverview";
import { ProfileConduct } from "./ProfileConduct";
import { ProfileOrigin } from "./ProfileOrigin";
import { ProfilePersonContact } from "./ProfilePersonContact";
import { ProfileServe } from "./ProfileServe";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";

const Pending = ({ className = "h-40" }: { className?: string }) => <Skeleton className={`w-full rounded-2xl ${className}`} />;

/**
 * «Perfil»: la ficha de datos de la persona, lo que se consulta y se edita. El Resumen se lee antes de atenderlo (quién
 * es, su actitud, su último corte, la última nota); aquí va todo y editable, sin repetir lo de allí:
 * - a la izquierda, sus datos y contacto (con «Editar»), todas las notas del equipo (con las de salud aparte, para quien
 *   puede verlas) y el historial de actitud;
 * - a la derecha, cómo llegó, sus gustos (sacados de sus visitas) y sus etiquetas.
 */
export function ProfilePerson({ detail, customer, nameOf, showContact, now, canTag, onAddNote, onEdit }: ProfileV2TabProps & { canTag: boolean; onAddNote: () => void; onEdit?: () => void }) {
  return (
    // Dos columnas que se apilan cada una por su lado (sin filas que dejen huecos): a la izquierda lo de la persona
    // —sus datos, las notas y la actitud—; a la derecha, más angosta, el contexto —cómo llegó, sus gustos y etiquetas—.
    <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" data-testid="profile-v2-person">
      <div className="flex min-w-0 flex-col gap-stack">
        {customer ? <ProfilePersonContact customer={customer} showContact={showContact} onEdit={onEdit} /> : <Pending />}
        {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
        {customer ? <ProfileConduct customer={customer} /> : <Pending className="h-24" />}
      </div>
      <aside className="flex min-w-0 flex-col gap-stack">
        <ProfileOrigin detail={detail} customer={customer} />
        <ProfileServe detail={detail} nameOf={nameOf} now={now} />
        {customer ? <CustomerTags customer={customer} canEdit={canTag} /> : <Pending />}
      </aside>
    </div>
  );
}
