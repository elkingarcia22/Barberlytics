import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Field } from "@/components/forms/Field";
import { DosCompare, type DosCase } from "../../dos/DosCompare";

function Card({ children }: { children: React.ReactNode }) {
  return <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">{children}</div>;
}

const CASES: readonly DosCase[] = [
  {
    title: "Siempre con Field",
    bad: {
      note: "Label e Input sueltos: se pierde el enlace, la ayuda y el error accesible.",
      node: (
        <Card>
          <Label>Celular</Label>
          <Input defaultValue="300 123" />
          <p className="text-xs text-destructive-text">Inválido</p>
        </Card>
      ),
    },
    good: {
      note: "Field enlaza etiqueta, campo, ayuda y error (aria-describedby).",
      node: (
        <Card>
          <Field label="Celular" required error="El celular lleva 10 dígitos; a este le faltan 4.">
            <Input defaultValue="300 123" />
          </Field>
        </Card>
      ),
    },
  },
  {
    title: "El error dice cómo arreglarlo",
    bad: {
      // voz-ignora: ejemplo de lo que no va
      note: "«Inválido» no dice qué cambiar.",
      node: (
        <Card>
          <Field label="Nombre" error="Inválido">
            <Input defaultValue="An" />
          </Field>
        </Card>
      ),
    },
    good: {
      note: "Un mensaje que ayuda a corregir, sin culpar.",
      node: (
        <Card>
          <Field label="Nombre" error="Con al menos 3 letras se entiende mejor.">
            <Input defaultValue="An" />
          </Field>
        </Card>
      ),
    },
  },
  {
    title: "Marca la excepción, no todo",
    bad: {
      note: "Asteriscos en cada campo: la pantalla se llena de ruido.",
      node: (
        <Card>
          <Field label="Nombre" required><Input /></Field>
          <Field label="Celular" required><Input /></Field>
          <Field label="Barbero" required><Input /></Field>
        </Card>
      ),
    },
    good: {
      note: "Si casi todo es obligatorio, marca lo opcional en la ayuda.",
      node: (
        <Card>
          <Field label="Nombre"><Input /></Field>
          <Field label="Celular"><Input /></Field>
          <Field label="Correo" description="Opcional."><Input /></Field>
        </Card>
      ),
    },
  },
  {
    title: "Ayuda o error, nunca los dos",
    bad: {
      note: "Ayuda y error a la vez: dos mensajes compitiendo debajo del campo.",
      node: (
        <Card>
          <div className="space-y-1.5">
            <Label>Correo</Label>
            <Input defaultValue="andres@" aria-invalid />
            <p className="text-[13px] text-text-secondary">Ahí le llega el recibo del cobro.</p>
            <p className="text-[13px] font-medium text-destructive-text">Revisa el correo: parece que le falta algo.</p>
          </div>
        </Card>
      ),
    },
    good: {
      note: "Cuando hay error, el error reemplaza a la ayuda. Field lo hace solo.",
      node: (
        <Card>
          <Field label="Correo" description="Ahí le llega el recibo del cobro." error="Revisa el correo: parece que le falta algo.">
            <Input defaultValue="andres@" />
          </Field>
        </Card>
      ),
    },
  },
  {
    title: "Vertical por defecto",
    bad: {
      note: "Etiquetas a la izquierda en campos de texto: se desalinean y no caben en el celular.",
      node: (
        <Card>
          {["Nombre del cliente", "Celular", "Correo electrónico"].map((label) => (
            <div key={label} className="flex items-center gap-3">
              <Label className="w-28 shrink-0 text-right">{label}</Label>
              <Input />
            </div>
          ))}
        </Card>
      ),
    },
    good: {
      note: "Etiqueta arriba; horizontal solo para interruptores y casillas.",
      node: (
        <Card>
          <Field label="Nombre del cliente"><Input /></Field>
          <Field label="Celular"><Input /></Field>
        </Card>
      ),
    },
  },
  {
    title: "El primario va al final",
    bad: {
      note: "El primario primero y Cancelar con el mismo peso: no se sabe cuál cierra.",
      node: (
        <Card>
          <Field label="Servicio"><Input defaultValue="Corte clásico" /></Field>
          <div className="flex gap-2">
            <Button>Guardar</Button>
            <Button>Cancelar</Button>
          </div>
        </Card>
      ),
    },
    good: {
      note: "Pie a la derecha: Cancelar en contorno y el primario al final.",
      node: (
        <Card>
          <Field label="Servicio"><Input defaultValue="Corte clásico" /></Field>
          <div className="flex justify-end gap-2">
            <Button variant="outline">Cancelar</Button>
            <Button>Guardar</Button>
          </div>
        </Card>
      ),
    },
  },
];

export function FormRules() {
  return <DosCompare cases={CASES} />;
}
