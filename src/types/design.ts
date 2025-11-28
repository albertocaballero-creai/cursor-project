/**
 * Design System Types
 * Types for mockup analysis and design system
 */

// ============================================================================
// MOCKUP ANALYSIS TYPES
// ============================================================================

export interface MockupAnalysis {
  components: ComponentMeta[]
  layout: LayoutStructure
  assets: AssetMap
  interactions: InteractionFlow[]
  designTokens: DesignTokens
}

export interface ComponentMeta {
  id: string
  type: ComponentType
  name: string
  properties: Record<string, any>
  position: Position
  styling: StyleProperties
  children?: ComponentMeta[]
  states?: ComponentState[]
}

export type ComponentType =
  | 'button'
  | 'input'
  | 'card'
  | 'navigation'
  | 'header'
  | 'footer'
  | 'sidebar'
  | 'modal'
  | 'dropdown'
  | 'tabs'
  | 'accordion'
  | 'table'
  | 'form'
  | 'image'
  | 'text'
  | 'container'
  | 'grid'
  | 'flex'
  | 'custom'

export interface Position {
  x: number
  y: number
  width: number
  height: number
  zIndex?: number
}

export interface StyleProperties {
  backgroundColor?: string
  color?: string
  fontSize?: string
  fontWeight?: string | number
  fontFamily?: string
  padding?: string
  margin?: string
  borderRadius?: string
  border?: string
  boxShadow?: string
  opacity?: number
  display?: string
  flexDirection?: string
  alignItems?: string
  justifyContent?: string
  gap?: string
}

export interface ComponentState {
  name: string // 'default' | 'hover' | 'active' | 'disabled' | 'loading' | 'error'
  styles: Partial<StyleProperties>
}

export interface LayoutStructure {
  type: 'grid' | 'flex' | 'absolute' | 'relative'
  columns?: number
  rows?: number
  gap?: string
  padding?: string
  maxWidth?: string
  breakpoints?: Record<string, LayoutStructure>
}

export interface AssetMap {
  images: ImageAsset[]
  icons: IconAsset[]
  fonts: FontAsset[]
}

export interface ImageAsset {
  id: string
  src: string
  alt: string
  width: number
  height: number
  format: string
}

export interface IconAsset {
  id: string
  name: string
  library: 'lucide-react' | 'ant-design' | 'custom'
  size?: number
  color?: string
}

export interface FontAsset {
  family: string
  weights: number[]
  styles: string[]
  source: 'google' | 'local' | 'system'
}

export interface InteractionFlow {
  componentId: string
  trigger: 'click' | 'hover' | 'focus' | 'change' | 'submit'
  action: string
  target?: string
  animation?: AnimationConfig
}

export interface AnimationConfig {
  type: 'fade' | 'slide' | 'scale' | 'rotate' | 'custom'
  duration: number
  easing: string
  delay?: number
}

// ============================================================================
// DESIGN TOKENS
// ============================================================================

export interface DesignTokens {
  colors: ColorPalette
  typography: TypographyScale
  spacing: SpacingScale
  borderRadius: BorderRadiusScale
  shadows: ShadowScale
  breakpoints: BreakpointScale
  transitions: TransitionScale
}

export interface ColorPalette {
  primary: ColorScale
  secondary: ColorScale
  accent: ColorScale
  neutral: ColorScale
  semantic: SemanticColors
  background: BackgroundColors
  text: TextColors
}

export interface ColorScale {
  50: string
  100: string
  200: string
  300: string
  400: string
  500: string
  600: string
  700: string
  800: string
  900: string
  950: string
}

export interface SemanticColors {
  success: string
  warning: string
  error: string
  info: string
}

export interface BackgroundColors {
  primary: string
  secondary: string
  tertiary: string
  overlay: string
}

export interface TextColors {
  primary: string
  secondary: string
  tertiary: string
  inverse: string
  disabled: string
}

export interface TypographyScale {
  fontFamilies: FontFamilies
  fontSizes: FontSizeScale
  fontWeights: FontWeightScale
  lineHeights: LineHeightScale
  letterSpacing: LetterSpacingScale
}

export interface FontFamilies {
  sans: string[]
  serif: string[]
  mono: string[]
  display: string[]
}

export interface FontSizeScale {
  xs: string
  sm: string
  base: string
  lg: string
  xl: string
  '2xl': string
  '3xl': string
  '4xl': string
  '5xl': string
  '6xl': string
}

export interface FontWeightScale {
  thin: number
  light: number
  normal: number
  medium: number
  semibold: number
  bold: number
  extrabold: number
  black: number
}

export interface LineHeightScale {
  none: number
  tight: number
  snug: number
  normal: number
  relaxed: number
  loose: number
}

export interface LetterSpacingScale {
  tighter: string
  tight: string
  normal: string
  wide: string
  wider: string
  widest: string
}

export interface SpacingScale {
  0: string
  1: string
  2: string
  3: string
  4: string
  5: string
  6: string
  8: string
  10: string
  12: string
  16: string
  20: string
  24: string
  32: string
  40: string
  48: string
  56: string
  64: string
}

export interface BorderRadiusScale {
  none: string
  sm: string
  base: string
  md: string
  lg: string
  xl: string
  '2xl': string
  '3xl': string
  full: string
}

export interface ShadowScale {
  sm: string
  base: string
  md: string
  lg: string
  xl: string
  '2xl': string
  inner: string
  none: string
}

export interface BreakpointScale {
  sm: string
  md: string
  lg: string
  xl: string
  '2xl': string
}

export interface TransitionScale {
  duration: DurationScale
  easing: EasingScale
}

export interface DurationScale {
  fast: string
  base: string
  slow: string
}

export interface EasingScale {
  linear: string
  easeIn: string
  easeOut: string
  easeInOut: string
}

// ============================================================================
// COMPONENT GENERATION TYPES
// ============================================================================

export interface ComponentConfig {
  name: string
  type: ComponentType
  props: ComponentProps
  styles: StyleProperties
  states: ComponentState[]
  interactions: InteractionFlow[]
  accessibility?: AccessibilityConfig
  responsive?: ResponsiveConfig
}

export interface ComponentProps {
  [key: string]: {
    type: string
    required: boolean
    default?: any
    description?: string
  }
}

export interface AccessibilityConfig {
  ariaLabel?: string
  ariaRole?: string
  keyboardNavigation?: boolean
  focusManagement?: boolean
}

export interface ResponsiveConfig {
  breakpoints: Record<string, Partial<StyleProperties>>
}
