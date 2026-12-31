import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { defineEntry, definePlayground } from "../types";
import { selectVisual } from "./visuals/formVisuals";

const SIZES = ["sm", "default"] as const;

const BARBERS = [
  { value: "daniela", label: "Daniela Osorio" },
  { value: "mateo", label: "Mateo Ruiz" },
  { value: "camilo", label: "Camilo Vargas" },
];

function ControlledSelect() {
  const [barber, setBarber] = React.useState("daniela");
  return (
    <div className="flex w-64 flex-col gap-2">
      <Label htmlFor="barber">Barbero</Label>
      <Select value={barber} onValueChange={setBarber}>
        <SelectTrigger id="barber">
          <SelectValue placeholder="Elige un barbero" />
        </SelectTrigger>
        <SelectContent>
          {BARBERS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-text-secondary">Filtrando por: {BARBERS.find((item) => item.value === barber)?.label}</p>
    </div>
  );
}

export const selectEntry = defineEntry({
  id: "select",
  name: "Select",
  group: "ui",
  description:
    "Desplegable de una sola opción con chevron que gira al abrir, píldora de resaltado que se desliza entre ítems y entrada en cascada. Úsalo para listas de 5 a ~30 opciones conocidas; para buscar entre muchas, usa Command.",
  importPath: 'import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel, SelectSeparator } from "@/components/ui/select"',
  sourcePath: "src/components/ui/select.tsx",
  status: "stable",
  tags: ["radix", "fluid-highlight", "formulario"],
  playground: definePlayground({
    controls: {
      size: { type: "select", options: SIZES, default: "default" },
      placeholder: { type: "text", default: "Elige un servicio" },
      disabled: { type: "boolean", default: false },
    },
    render: ({ size, placeholder, disabled }) => (
      <Select disabled={disabled}>
        <SelectTrigger aria-label="Servicio" size={size as (typeof SIZES)[number]} className={size === "sm" ? "h-8 w-56 text-xs" : "w-56"}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="cut">Corte clásico</SelectItem>
          <SelectItem value="beard">Arreglo de barba</SelectItem>
          <SelectItem value="combo">Corte + barba</SelectItem>
        </SelectContent>
      </Select>
    ),
    code: ({ size, placeholder, disabled }) => `<Select${disabled ? " disabled" : ""}>
  <SelectTrigger aria-label="Servicio"${size === "sm" ? ' size="sm" className="h-8 w-56 text-xs"' : ' className="w-56"'}>
    <SelectValue placeholder="${placeholder}" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="cut">Corte clásico</SelectItem>
    <SelectItem value="beard">Arreglo de barba</SelectItem>
    <SelectItem value="combo">Corte + barba</SelectItem>
  </SelectContent>
</Select>`,
  }),
  examples: [
    {
      id: "controlled",
      title: "Controlado con Label",
      code: `const [barber, setBarber] = React.useState("daniela");

<Label htmlFor="barber">Barbero</Label>
<Select value={barber} onValueChange={setBarber}>
  <SelectTrigger id="barber"><SelectValue placeholder="Elige un barbero" /></SelectTrigger>
  <SelectContent>
    {barbers.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
  </SelectContent>
</Select>`,
      render: () => <ControlledSelect />,
    },
    {
      id: "groups",
      title: "Grupos y separador",
      description: "SelectLabel titula cada grupo; SelectSeparator dibuja la línea entre ellos.",
      code: `<Select defaultValue="camilo">
  <SelectTrigger aria-label="Barbero" className="w-64"><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Sucursal Norte</SelectLabel>
      <SelectItem value="daniela">Daniela Osorio</SelectItem>
      <SelectItem value="camilo">Camilo Vargas</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Sucursal Centro</SelectLabel>
      <SelectItem value="mateo">Mateo Ruiz</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`,
      render: () => (
        <Select defaultValue="camilo">
          <SelectTrigger aria-label="Barbero" className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Sucursal Norte</SelectLabel>
              <SelectItem value="daniela">Daniela Osorio</SelectItem>
              <SelectItem value="camilo">Camilo Vargas</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Sucursal Centro</SelectLabel>
              <SelectItem value="mateo">Mateo Ruiz</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "popper",
      title: "Posición popper y opción deshabilitada",
      description: "`position=\"popper\"` cuelga el panel bajo el disparador con su mismo ancho, en vez de alinear el ítem activo.",
      code: `<Select>
  <SelectTrigger aria-label="Mensaje" className="w-64"><SelectValue placeholder="Elige un mensaje" /></SelectTrigger>
  <SelectContent position="popper">
    <SelectItem value="reminder">Recordatorio</SelectItem>
    <SelectItem value="comeback">Te extrañamos</SelectItem>
    <SelectItem value="birthday" disabled>Cumpleaños</SelectItem>
  </SelectContent>
</Select>`,
      render: () => (
        <Select>
          <SelectTrigger aria-label="Mensaje" className="w-64">
            <SelectValue placeholder="Elige un mensaje" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="reminder">Recordatorio</SelectItem>
            <SelectItem value="comeback">Te extrañamos</SelectItem>
            <SelectItem value="birthday" disabled>
              Cumpleaños
            </SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ],
  props: [
    { name: "value / defaultValue", type: "string", description: "Opción elegida (controlado / inicial), en `Select`." },
    { name: "onValueChange", type: "(value: string) => void", description: "Se dispara al elegir." },
    { name: "disabled", type: "boolean", default: "false", description: "En `Select` desactiva el control; en `SelectItem`, esa opción." },
    { name: "SelectTrigger.size", type: '"sm" | "default"', default: '"default"', description: "Marca `data-size`; combina con `h-8 text-xs` para la versión compacta." },
    { name: "SelectValue.placeholder", type: "string", description: "Texto cuando no hay valor." },
    { name: "SelectContent.position", type: '"item-aligned" | "popper"', default: '"item-aligned"', description: "Alineado al ítem activo (nativo) o colgando del disparador." },
    { name: "SelectContent.collisionPadding", type: "number", default: "16", description: "Margen con los bordes del viewport." },
  ],
  choose: {
    when: ["Se arma una pieza propia que necesita un desplegable sencillo, sin buscador."],
    instead: [
      { need: "Es un campo de una pantalla", use: "single-select" },
      { need: "Se eligen varias", use: "multi-select" },
      { need: "Son 2 a 4 opciones que caben a la vista", use: "radio-group" },
      { need: "Son acciones, no valores", use: "dropdown-menu" },
    ],
  },
  guidelines: {
    do: ["Pon un placeholder que diga qué se elige, no «Seleccionar».", "Agrupa con SelectLabel cuando hay más de ~8 opciones.", "Asocia un Label con `htmlFor` al id del SelectTrigger."],
  },
  related: ["radio-group", "command", "dropdown-menu", "input", "label"],
  visual: selectVisual,
});
