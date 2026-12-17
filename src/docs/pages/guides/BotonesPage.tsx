import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { AIButton } from "@/components/ai-interaction/AIButton";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { GlowCard } from "../dos/DosBits";
import { ButtonDecision, FormFooters, SquintTest, TableRowActions } from "./botones/BotonesElegir";
import { AiScene, IconPlacement, SizeByPlace } from "./botones/BotonesDetalle";

/**
 * La guía de patrones de botones: qué botón en cada caso, cómo se combinan en el pie de un
 * formulario y en la fila de una tabla, qué tamaño según el lugar, dónde va el icono y cuándo es
 * de IA. No repite la ficha del componente (#/components/button): enseña las decisiones con
 * escenas. Todo es el Button del sistema tal como viene; ninguna clase le cambia el color.
 */

const BARBERS = ["Mateo Ruiz", "Daniela Osorio", "Santiago Pérez"];

function BarberCards({ good }: { good: boolean }) {
  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-text-primary">Equipo de hoy</p>
        {good && <Button size="sm">Nueva cita</Button>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {BARBERS.map((name) => (
          <div key={name} className="rounded-xl border border-border/60 bg-surface p-3">
            <p className="truncate text-xs font-semibold text-text-primary">{name}</p>
            <p className="text-[11px] text-text-muted">4 huecos libres</p>
            <Button size="xs" variant={good ? "ghost" : "default"} className="mt-2">
              Agendar
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "Un solo primario, al final del grupo",
    bad: { node: <><Button>Guardar</Button><Button>Enviar</Button><Button>Cobrar</Button></>, note: "Tres primarios juntos: ninguno manda." },
    good: { node: <><Button variant="outline">Enviar</Button><Button>Cobrar $45.000</Button></>, note: "El secundario antes; el primario cierra el grupo." },
  },
  {
    title: "Un primario por pantalla, no por tarjeta",
    bad: { node: <BarberCards good={false} />, note: "Un primario por cada tarjeta de la rejilla: la pantalla grita." },
    good: { node: <BarberCards good />, note: "Un primario en la cabecera; en las tarjetas, terciarios." },
  },
  {
    title: "«Cancelar» siempre es secundario",
    bad: { node: <><Button>Cancelar</Button><Button>Guardar cita</Button></>, note: "Dos botones iguales: salir pesa lo mismo que guardar." },
    good: { node: <><Button variant="outline">Cancelar</Button><Button>Guardar cita</Button></>, note: "Cancelar en contorno, a la izquierda del primario." },
  },
  {
    title: "Un verbo en el texto",
    bad: { node: <Button>OK</Button>, note: "«OK» o «Encuesta» no dicen qué va a pasar." },
    good: { node: <Button>Guardar cita</Button>, note: "Verbo y objeto: se lee lo que hace." },
  },
  {
    title: "24 caracteres como máximo",
    bad: { node: <Button variant="outline">Contactados: cualquier fecha<ThemaIcon name="chevronDown" /></Button>, note: "Una frase en el disparador de un filtro. npm run check avisa (boton-largo)." },
    good: { node: <Button variant="outline">Fecha de contacto<ThemaIcon name="chevronDown" /></Button>, note: "Una etiqueta. Lo que sobre va en el tooltip o en la descripción." },
  },
  {
    title: "Borrar se ve rojo y pregunta",
    bad: { node: <Button variant="ghost"><ThemaIcon name="close" />Eliminar servicio</Button>, note: "En ghost u outline, borrar parece una acción más." },
    good: { node: <Button variant="destructive"><ThemaIcon name="close" />Eliminar servicio</Button>, note: "variant=\"destructive\", rojo suave del tema, y después un ConfirmDialog. npm run check lo exige (eliminar-sin-rojo)." },
  },
  {
    title: "El color lo pone la variante",
    bad: { node: <Button className="bg-success text-primary-foreground hover:bg-success/90">Ver historial</Button>, note: "Un color por className: si no existe la variante, no existe el caso." },
    good: { node: <Button variant="secondary">Ver historial</Button>, note: "La variante sigue al tema y al modo oscuro." },
  },
  {
    title: "Enlace solo para navegar",
    bad: { node: <Button variant="link">Reagendar la cita</Button>, note: "Un enlace que cambia datos: parece que solo lleva a otra pantalla." },
    good: { node: <Button variant="outline">Reagendar</Button>, note: "Lo que cambia datos es un botón; el enlace es para «Ver todo»." },
  },
  {
    title: "El gradiente de IA, solo para la IA",
    bad: { node: <Button className="bg-ai-gradient text-primary-foreground">Exportar agenda</Button>, note: "Exportar no llama a la IA: el gradiente miente." },
    good: { node: <><Button variant="outline">Exportar agenda</Button><AIButton label="Sugerir horario" size="sm" /></>, note: "La identidad de IA solo en lo que hace la IA, con AIButton." },
  },
];

const CHECKS = [
  { id: "eliminar-sin-rojo", text: "Un botón con la papelera que no va en variant=\"destructive\". Es error." },
  { id: "boton-largo", text: "Un texto de más de 24 caracteres en un botón o en el disparador de un filtro." },
];

function MachineChecks() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {CHECKS.map((check) => (
        <GlowCard key={check.id} className="flex items-start gap-3 p-5">
          <ThemaIcon name="bug" className="mt-0.5 size-5 shrink-0 text-primary" />
          <span className="flex min-w-0 flex-col gap-1">
            <code className="font-mono text-sm font-semibold text-text-primary">{check.id}</code>
            <span className="text-sm text-text-secondary">{check.text}</span>
          </span>
        </GlowCard>
      ))}
    </div>
  );
}

const GROUPS: DosGroup[] = [
  {
    id: "elegir",
    label: "Elegir",
    sections: [
      { id: "que-boton", title: "¿Qué botón es?", lead: "Cada nivel responde a cuánta atención merece la acción. Elige una situación de la barbería.", content: <ButtonDecision /> },
      { id: "peso", title: "El peso en la pantalla", lead: "Con los ojos entrecerrados solo debe quedar una cosa por hacer. Compara las dos versiones.", content: <SquintTest /> },
    ],
  },
  {
    id: "combinar",
    label: "Combinar",
    sections: [
      { id: "pie-formulario", title: "Pie de un formulario", lead: "Cancelar como secundario, el primario al final y lo demás en «⋮».", content: <FormFooters /> },
      { id: "fila-tabla", title: "Fila de una tabla", lead: "Acciones de la fila en terciario, de solo icono y con nombre.", content: <TableRowActions /> },
    ],
  },
  {
    id: "tamano-icono",
    label: "Tamaño e icono",
    sections: [
      { id: "tamano", title: "Tamaño según el lugar", lead: "Por defecto 32 px. sm y xs en tablas y barras densas; lg solo en portadas y vacíos.", content: <SizeByPlace /> },
      { id: "icono", title: "Dónde va el icono", lead: "A la izquierda salvo que indique dirección. Solo, necesita nombre.", content: <IconPlacement /> },
    ],
  },
  {
    id: "ia",
    label: "IA",
    sections: [{ id: "boton-ia", title: "El botón de IA", lead: "Significa «esto lo hace la IA». Lleva la identidad del tema; nunca se pinta a mano.", content: <AiScene /> }],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "lo-que-revisa", title: "Lo que revisa npm run check", lead: "Dos reglas no dependen de la memoria: las vigila el script del sistema.", content: <MachineChecks /> },
    ],
  },
];

const AI_BRIEF =
  "Botones en Thema: un solo primario (<Button>) por pantalla, tarjeta o diálogo, al final del grupo. Cancelar y apoyo en outline, a su izquierda. Filtros activos en secondary. Acciones de fila y solo icono en ghost con aria-label. link solo para navegar. Borrar en destructive con ConfirmDialog. Acciones de IA con AIButton. Tamaño por defecto (32 px); sm/xs en tablas y barras; lg en portadas y vacíos. Icono a la izquierda salvo dirección. Textos con verbo, máximo 24 caracteres. Nunca cambies el color con className.";

export function BotonesPage() {
  return (
    <DosDocLayout
      title="Botones"
      lead="Qué botón usar, cómo se combinan y qué tamaño llevan."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="compass" className="size-3.5" />}>Patrón</DosChip>
          <DosChip>Button · AIButton</DosChip>
        </>
      }
      actions={
        <>
          <Button variant="outline" asChild>
            <a href="#/components/button">
              Ficha de Botón
              <ThemaIcon name="arrowRight" />
            </a>
          </Button>
          <CopyAction text={AI_BRIEF} label="Copiar para IA" variant="ghost" />
        </>
      }
      groups={GROUPS}
    />
  );
}
