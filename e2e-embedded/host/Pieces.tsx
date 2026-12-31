import * as React from "react";
import {
  accentStyle, Badge, Button, Card, Checkbox, DataListBlock, DatePicker, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  DrawerShell, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, EmptyState, Heading, Input, Label, Popover, PopoverContent, PopoverTrigger, ResourceDayGrid,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, Textarea, Tooltip, TooltipContent, TooltipTrigger, VahoEmbedded,
} from "@barberlytics/vaho";
import { HostContent } from "./HostContent";

const ROWS = [
  { id: "1", name: "Arriendo", amount: "$ 2.400.000" },
  { id: "2", name: "Cuchillas", amount: "$ 85.000" },
];

const DAY = new Date(2026, 11, 28);
const at = (hour: number, minute = 0) => new Date(2026, 11, 28, hour, minute);

export function Pieces({ locale }: { locale: "es" | "en" }) {
  const [drawer, setDrawer] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>();
  const button = React.useRef<HTMLButtonElement>(null);
  return (
    <VahoEmbedded locale={locale}>
      <div className="text-center" id="pieces" style={{ width: 900, maxWidth: "100%" }}>
        <Button id="primary" ref={button} onClick={() => { document.title = button.current ? "ref" : "sin ref"; }}>Guardar</Button>
        <Button id="accent" style={accentStyle}>Cobrar</Button>
        <Button id="outline" variant="outline" className="btn-propio">Cancelar</Button>
        <Badge id="badge">Nuevo</Badge>
        <Heading level={2} id="heading">Gastos</Heading>
        <Text id="text">Lo que salió este mes.</Text>
        <Card id="card" className="p-4">
          <Label htmlFor="amount">Valor</Label>
          <Input id="amount" type="text" placeholder="0" />
          <Textarea id="notes" />
          <Switch id="switch" />
          <Checkbox id="checkbox" />
        </Card>
        <Select><SelectTrigger id="select"><SelectValue placeholder="Categoría" /></SelectTrigger><SelectContent id="select-content"><SelectItem value="a">Arriendo</SelectItem></SelectContent></Select>
        <DatePicker value={date} onChange={setDate} label="Fecha" />
        <Popover><PopoverTrigger asChild><Button id="popover">Abrir</Button></PopoverTrigger><PopoverContent id="popover-content">Contenido</PopoverContent></Popover>
        <DropdownMenu><DropdownMenuTrigger asChild><Button id="menu">Más</Button></DropdownMenuTrigger><DropdownMenuContent id="menu-content"><DropdownMenuItem>Editar</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        <Tooltip><TooltipTrigger asChild><Button id="tooltip">Ayuda</Button></TooltipTrigger><TooltipContent id="tooltip-content">Una pista</TooltipContent></Tooltip>
        <Dialog>
          <DialogTrigger asChild><Button id="dialog">Modal</Button></DialogTrigger>
          <DialogContent id="dialog-content">
            <DialogHeader><DialogTitle>Editar</DialogTitle><DialogDescription>Con contenido de la app adentro.</DialogDescription></DialogHeader>
            <HostContent id="inside" />
            <DialogFooter><Button>Guardar</Button></DialogFooter>
          </DialogContent>
        </Dialog>
        <Button id="drawer" onClick={() => setDrawer(true)}>Panel</Button>
        <DrawerShell open={drawer} onOpenChange={setDrawer} title="Nuevo gasto"><Input id="drawer-input" /></DrawerShell>
        <EmptyState id="empty" title="Sin gastos" description="Aún no hay nada." />
        <DataListBlock
          tableId="gastos" title="Gastos" noun="gastos" rows={ROWS} getRowId={(r) => r.id} searchBy={(r) => r.name}
          columns={[{ id: "name", label: "Nombre" }, { id: "amount", label: "Valor" }]}
          cells={{ name: { head: "Nombre", cell: (r) => r.name }, amount: { head: "Valor", cell: (r) => r.amount } }}
        />
        <div id="agenda" className="text-left">
          <ResourceDayGrid
            date={DAY} startHour={9} endHour={12} resources={[{ id: "b1", name: "Mateo Ruiz" }, { id: "b2", name: "Andrés Gil" }]}
            events={[{ id: "a1", resourceId: "b1", start: at(10), end: at(11), kind: "appointment", title: "Camilo Torres", subtitle: "Corte", color: 1, fill: "category" }]}
          />
        </div>
      </div>
    </VahoEmbedded>
  );
}
