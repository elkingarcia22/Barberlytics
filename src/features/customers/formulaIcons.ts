import type * as React from "react";
import { Brush } from "@/icons/glyphs/Brush";
import { Ellipsis } from "@/icons/glyphs/Ellipsis";
import { Eye } from "@/icons/glyphs/Eye";
import { Palette } from "@/icons/glyphs/Palette";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import type { FormulaService } from "./formulaFields";

/** El icono de cada servicio: el de las tarjetas para elegirlo y el de sus campos en la ficha. */
export const SERVICE_ICONS: Readonly<Record<FormulaService, React.ComponentType<{ className?: string }>>> = { haircut: Scissors, beard: Brush, color: Palette, eyebrows: Eye, treatment: Sparkles, other: Ellipsis };
