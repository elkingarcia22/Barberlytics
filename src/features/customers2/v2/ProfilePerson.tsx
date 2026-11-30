import type * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerTags } from "@/features/customers/CustomerLoyalty";
import { CustomerNotes } from "@/features/customers/CustomerOverview";
import { ProfileConduct } from "./ProfileConduct";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";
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
/** Cada bloque lleva su ancla: el Resumen salta a él («Ver historial», «Ver notas»). */
const Anchor = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <div id={id} className="min-w-0 scroll-mt-24">
    {children}
  </div>
);

export function ProfilePerson({ detail, customer, nameOf, showContact, now, canTag, onAddNote, onEdit }: ProfileV2TabProps & { canTag: boolean; onAddNote: () => void; onEdit?: () => void }) {
  const act = useProfileActions();
  void onAddNote;
  return (
    // Dos columnas que se apilan cada una por su lado (sin filas que dejen huecos): a la izquierda lo de la persona
    // —sus datos, las notas y la actitud—; a la derecha, más angosta, el contexto —cómo llegó, sus gustos y etiquetas—.
    <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" data-testid="profile-v2-person">
      <div className="flex min-w-0 flex-col gap-stack">
        <Anchor id={PROFILE_SECTIONS.data}>{customer ? <ProfilePersonContact customer={customer} showContact={showContact} onEdit={onEdit} /> : <Pending />}</Anchor>
        <Anchor id={PROFILE_SECTIONS.notes}>{customer ? <CustomerNotes customer={customer} onAddNote={act.addNote} showMedical={showContact} /> : <Pending />}</Anchor>
        <Anchor id={PROFILE_SECTIONS.conduct}>{customer ? <ProfileConduct customer={customer} /> : <Pending className="h-24" />}</Anchor>
      </div>
      <aside className="flex min-w-0 flex-col gap-stack">
        <Anchor id={PROFILE_SECTIONS.origin}>
          <ProfileOrigin detail={detail} customer={customer} />
        </Anchor>
        <Anchor id={PROFILE_SECTIONS.likes}>
          <ProfileServe detail={detail} nameOf={nameOf} now={now} />
        </Anchor>
        <Anchor id={PROFILE_SECTIONS.tags}>{customer ? <CustomerTags customer={customer} canEdit={canTag} /> : <Pending />}</Anchor>
      </aside>
    </div>
  );
}
