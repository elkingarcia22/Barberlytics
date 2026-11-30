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
 * - arriba, sus datos y contacto (con «Editar») y cómo llegó;
 * - luego sus gustos, sacados de sus visitas, y sus etiquetas;
 * - a lo ancho, todas las notas del equipo (con las de salud aparte, para quien puede verlas) y el historial de actitud.
 */
export function ProfilePerson({ detail, customer, nameOf, showContact, now, canTag, onAddNote, onEdit }: ProfileV2TabProps & { canTag: boolean; onAddNote: () => void; onEdit?: () => void }) {
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-person">
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-2 [&>*]:min-w-0">
        {customer ? <ProfilePersonContact customer={customer} showContact={showContact} onEdit={onEdit} /> : <Pending />}
        <ProfileOrigin detail={detail} customer={customer} />
        <ProfileServe detail={detail} nameOf={nameOf} now={now} />
        {customer ? <CustomerTags customer={customer} canEdit={canTag} /> : <Pending />}
      </div>
      {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
      {customer ? <ProfileConduct customer={customer} /> : <Pending className="h-24" />}
    </div>
  );
}
