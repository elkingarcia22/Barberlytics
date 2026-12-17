import { ProfileTabbedCard } from "./ProfileTabbedCard";
import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { CustomerTags } from "@/features/customers/CustomerLoyalty";
import { CustomerNotes } from "@/features/customers/CustomerOverview";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { CustomerPrivacy, HealthConsentRow } from "@/features/customers/CustomerPrivacy";
import { useCustomerRelationship } from "@/features/customers/relationship";
import { ProfileConduct } from "./ProfileConduct";
import { ProfileConsents } from "./ProfileConsents";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";
import { ProfileOrigin } from "./ProfileOrigin";
import { ProfilePersonContact } from "./ProfilePersonContact";
import { ProfileServe } from "./ProfileServe";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { InfoCardSkeleton } from "../loadingSilhouettes";


/**
 * «Perfil»: la ficha de datos de la persona, lo que se consulta y se edita. El Resumen se lee antes de atenderlo (quién
 * es, su actitud, su último corte, la última nota); aquí va todo y editable, sin repetir lo de allí:
 * - a la izquierda, sus datos y contacto (con «Editar»), todas las notas del equipo (con las de salud aparte, para quien
 *   puede verlas, y junto a ellas el permiso de datos de salud), el historial de actitud y, al final, sus permisos (si
 *   acepta promociones) y lo que pide sobre sus datos: son de la persona, no de su fidelidad;
 * - a la derecha, cómo llegó, sus gustos (sacados de sus visitas) y sus etiquetas.
 */
/** Cada bloque lleva su ancla: el Resumen salta a él («Ver historial», «Ver notas»). */
const Anchor = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <div id={id} className="min-w-0 scroll-mt-24">
    {children}
  </div>
);

export function ProfilePerson({ detail, customer, nameOf, showContact, now, canTag, onAddNote, onEdit }: ProfileV2TabProps & { canTag: boolean; onAddNote: () => void; onEdit?: () => void }) {
  const t = useAppT();
  const act = useProfileActions();
  const perms = useCustomerPermissions();
  // El permiso de datos de salud vive con las notas de salud: es lo que deja anotar alergias y medicamentos.
  const relationship = useCustomerRelationship(detail.item.id);
  void onAddNote;
  return (
    // Dos columnas que se apilan cada una por su lado (sin filas que dejen huecos): a la izquierda lo de la persona
    // —sus datos, las notas, la actitud, sus permisos y su privacidad—; a la derecha, más angosta, el contexto —cómo
    // llegó, sus gustos y etiquetas—.
    <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" data-testid="profile-v2-person">
      <div className="flex min-w-0 flex-col gap-stack">
        <Anchor id={PROFILE_SECTIONS.data}>{customer ? <ProfilePersonContact customer={customer} showContact={showContact} onEdit={onEdit} /> : <InfoCardSkeleton title={t("book.v2.person.contactTitle")} rows={4} />}</Anchor>
        {customer ? (
          <ProfileTabbedCard
            title={t("book.v2.person.notesConductTitle")}
            testId="profile-notes-conduct"
            tabs={[
              {
                id: "notes",
                label: t("book.v2.person.notesTab"),
                badge: customer.notes.filter((note) => showContact || note.kind === "note").length,
                section: PROFILE_SECTIONS.notes,
                content: <CustomerNotes customer={customer} onAddNote={act.addNote} showMedical={showContact} embedded healthConsent={perms.canHealthConsent && relationship.data ? <HealthConsentRow customerId={customer.id} consent={relationship.data.consent.health ?? null} hasMedical={customer.notes.some((note) => note.kind !== "note")} /> : null} />,
              },
              { id: "conduct", label: t("book.v2.person.conductTab"), badge: customer.conduct.length, section: PROFILE_SECTIONS.conduct, content: <ProfileConduct customer={customer} embedded /> },
            ]}
          />
        ) : (
          <InfoCardSkeleton title={t("customers.overview.notes")} description={t("customers.overview.notesHint")} />
        )}
        <Anchor id={PROFILE_SECTIONS.consents}>{customer ? <ProfileConsents customer={customer} /> : <InfoCardSkeleton title={t("customers.consents.title")} description={t("customers.consents.hint")} rows={1} />}</Anchor>
        <Anchor id={PROFILE_SECTIONS.privacy}>{customer ? <CustomerPrivacy customer={customer} withHealth={false} /> : <InfoCardSkeleton title={t("customers.privacy.title")} description={t("customers.privacy.hintRequests")} rows={2} />}</Anchor>
      </div>
      <aside className="flex min-w-0 flex-col gap-stack">
        <Anchor id={PROFILE_SECTIONS.origin}>
          <ProfileOrigin detail={detail} customer={customer} />
        </Anchor>
        <Anchor id={PROFILE_SECTIONS.likes}>
          <ProfileServe detail={detail} nameOf={nameOf} now={now} />
        </Anchor>
        <Anchor id={PROFILE_SECTIONS.tags}>{customer ? <CustomerTags customer={customer} canEdit={canTag} /> : <InfoCardSkeleton title={t("customers.tags.title")} description={t("customers.tags.hint")} rows={1} />}</Anchor>
      </aside>
    </div>
  );
}
