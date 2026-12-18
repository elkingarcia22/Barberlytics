import * as React from "react";
import { toast } from "sonner";
import { DrawerShell } from "@/components/overlays";
import { InlineList, PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { VisualStage } from "../../../components/EntryVisuals";
import { BARBER_OPTIONS, CLIENTS, RHYTHM_LABEL, money } from "../patrones/data";
import { PeopleList, PersonAvatar, RuleRows } from "../patrones/kit";

/** El panel de un registro y el vistazo desde una lista: las dos ventanas que más se repiten en el producto. */

export function SideOrDrawer() {
  return (
    <RuleRows
      rows={[
        { name: "SidePanelShell", text: "Cuando hay que seguir viendo lo de atrás: la cita con la agenda al lado. Empuja la pantalla, sin velo, y la agenda se sigue usando." },
        { name: "DrawerShell", text: "Cuando el detalle se lee solo: la ficha de un cliente, un caso de Seguimiento. Entra por encima, con velo." },
        { name: "En el celular", text: "Los dos suben desde abajo y ocupan casi toda la pantalla." },
      ]}
    />
  );
}

/** El panel de una cita: el momento arriba, las preguntas debajo, un botón principal y «Reagendar» como página. */
export function RecordPanelDemo() {
  const [open, setOpen] = React.useState(false);
  const [page, setPage] = React.useState<"main" | "move">("main");
  const [choosing, setChoosing] = React.useState(false);
  const [barber, setBarber] = React.useState("Mateo Ruiz");
  const [time, setTime] = React.useState("10:30");
  const close = () => {
    setOpen(false);
    setPage("main");
    setChoosing(false);
  };
  return (
    <VisualStage className="min-h-[240px]">
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ThemaIcon name="calendar" />
        Abrir la cita de Julián
      </Button>
      <DrawerShell
        open={open}
        onOpenChange={(next) => !next && close()}
        title="Julián Mora"
        description="Viernes 18 de diciembre"
        leading={<PersonAvatar name="Julián Mora" />}
        size="lg"
        actions={
          page === "main" ? (
            <>
              <Button variant="outline" onClick={() => setPage("move")}>
                Reagendar
              </Button>
              <Button
                onClick={() => {
                  close();
                  toast.success("Julián Mora ya ingresó");
                }}
              >
                Ingresar
              </Button>
            </>
          ) : undefined
        }
      >
        {page === "move" ? (
          <PanelSubpage title="Reagendar" onBack={() => setPage("main")}>
            <div className="flex flex-wrap gap-2">
              {["10:30", "11:15", "12:00", "15:30"].map((slot) => (
                <Button
                  key={slot}
                  variant={slot === time ? "default" : "outline"}
                  aria-pressed={slot === time}
                  onClick={() => {
                    setTime(slot);
                    setPage("main");
                  }}
                >
                  {slot}
                </Button>
              ))}
            </div>
          </PanelSubpage>
        ) : (
          <div className="flex flex-col gap-5">
            <PanelCard tone="info">
              <PanelCardHead eyebrow="Próxima cita" title={`Hoy, ${time}`} lead="Fade · 45 minutos · $40.000" />
            </PanelCard>
            <PanelQuestion title="Con quién">
              {choosing ? (
                <InlineList title="Elegir barbero" onClose={() => setChoosing(false)}>
                  {BARBER_OPTIONS.map((option) => (
                    <Button
                      key={option.value}
                      variant={option.value === barber ? "secondary" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => {
                        setBarber(option.value);
                        setChoosing(false);
                      }}
                    >
                      {option.label}
                    </Button>
                  ))}
                </InlineList>
              ) : (
                <PanelField eyebrow="Barbero" value={barber} detail="Toca para cambiarlo" icon="scissors" onOpen={() => setChoosing(true)} />
              )}
            </PanelQuestion>
          </div>
        )}
      </DrawerShell>
    </VisualStage>
  );
}

/** El vistazo: se recorre la lista sin cerrarlo y desde el pie se abre la ficha entera. */
export function PeekDemo() {
  const list = CLIENTS.slice(0, 4);
  const [index, setIndex] = React.useState<number | null>(null);
  const client = index === null ? undefined : list[index];
  const go = (step: number) => setIndex((current) => (current === null ? null : Math.min(list.length - 1, Math.max(0, current + step))));
  return (
    <VisualStage>
      <div className="w-full max-w-xl">
        <PeopleList people={list} onOpen={(item) => setIndex(list.indexOf(item))} />
      </div>
      <DrawerShell
        open={client !== undefined}
        onOpenChange={(open) => !open && setIndex(null)}
        title={client?.name}
        description={index === null ? undefined : `${index + 1} de ${list.length} en la lista`}
        leading={client ? <PersonAvatar name={client.name} /> : undefined}
        size="lg"
        headerActions={
          <>
            <Button size="icon-sm" variant="ghost" aria-label="Cliente anterior" disabled={index === 0} onClick={() => go(-1)}>
              <ThemaIcon name="chevronLeft" />
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Cliente siguiente" disabled={index === list.length - 1} onClick={() => go(1)}>
              <ThemaIcon name="chevronRight" />
            </Button>
          </>
        }
        actions={
          <Button variant="outline" onClick={() => toast("Abriría la ficha completa")}>
            Abrir ficha completa
            <ThemaIcon name="arrowRight" />
          </Button>
        }
      >
        {client && (
          <PanelCard tone={client.rhythm === "onTime" ? "success" : "warning"}>
            <PanelCardHead eyebrow={RHYTHM_LABEL[client.rhythm]} title={`${client.days} días sin venir`} lead={`Con ${client.barber} · deja ${money(client.perYear)} al año`} />
          </PanelCard>
        )}
      </DrawerShell>
    </VisualStage>
  );
}
