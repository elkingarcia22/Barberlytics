/**
 * Atmósfera y marca: fondos con material, la personalidad del oficio y la
 * aparición al hacer scroll. Los estilos viven en src/styles/atmosphere.css.
 */
export { HairCanvas, type HairCanvasProps } from "./HairCanvas";
export { HairBurst, type HairBurstProps } from "./HairBurst";
export { HairTrail, type HairTrailProps } from "./HairTrail";
export { BarberPole, type BarberPoleProps } from "./BarberPole";
export { PoleRing, type PoleRingProps } from "./PoleRing";
export { CutLine, type CutLineProps } from "./CutLine";
export { Marquee, type MarqueeProps } from "./Marquee";
export { BarberGlyph, type BarberGlyphKind, type BarberGlyphProps } from "./BarberGlyph";
export { RotatingSeal, type RotatingSealProps } from "./RotatingSeal";
export { BarberPiece, type BarberPieceKind, type BarberPieceProps } from "./pieces/BarberPiece";
export { BarberScene, type BarberSceneKind, type BarberSceneProps } from "./scenes/BarberScene";
export { LogoMotion, type LogoMotionKind, type LogoMotionProps } from "./logo/LogoMotion";
export { LogoGrowth, type LogoGrowthProps } from "./logo/LogoGrowth";
export { GrowthScene, type GrowthSceneProps } from "./logo/GrowthScene";
export { LOGO_GROWTH_MS } from "./logo/growthTiming";
export { Foil, type FoilProps } from "./Foil";
export { Reveal, type RevealProps } from "./Reveal";
export { Enter, type EnterProps } from "./Enter";
export { Tilt, type TiltProps } from "./Tilt";
export { Grain, type BackdropScope, type GrainProps } from "./Grain";
export { Vignette, type VignetteProps } from "./Vignette";
export { Halo, type HaloProps } from "./Halo";
export { Vapor, type VaporProps, type VaporVeil } from "./vapor/Vapor";
export { VAPOR_FRAGMENTS, type VaporShape } from "./vapor/shaders";
export { useReducedMotion } from "@/hooks/useReducedMotion";
export { useReveal } from "@/hooks/useReveal";
export { useTilt } from "@/hooks/useTilt";
