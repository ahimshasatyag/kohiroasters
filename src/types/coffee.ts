export type RoastVariantId = 'dark' | 'light' | 'decaf'

export type GrindSize = 'Whole Bean' | 'Espresso' | 'Pour Over'

export interface RoastVariant {
  id: RoastVariantId
  label: string
  shortLabel: string
  productName: string
  weight: string
  subtitle: string
  price: number
  roastLevel: string
  pouchColor: string
  gussetColor: string
  labelBgColor: string
  labelTextColor: string
  wordmarkColor: string
  accentHex: string
  tastingSummary: string
  altitude: string
  process: string
}

export interface FlavorNote {
  id: string
  name: string
  intensity: string
  description: string
  pairing: string
}

export interface SensoryMetric {
  label: string
  score: number
  max: number
  detail: string
}

export interface OriginSpec {
  label: string
  value: string
}

export interface SectionMeta {
  id: string
  index: string
  label: string
  shortLabel: string
  scrollAnchor: number
}

export interface CartItem {
  key: string
  variantId: RoastVariantId
  productName: string
  variantLabel: string
  grindSize: GrindSize
  unitPrice: number
  quantity: number
  pouchColor: string
  gussetColor: string
}

export interface ToastMessage {
  id: number
  title: string
  description?: string
  tone?: 'crema' | 'success' | 'info'
}

export interface AnnotationScreenPoint {
  id: 'crema' | 'valve' | 'oils'
  label: string
  sublabel: string
  x: number
  y: number
  visible: boolean
  opacity: number
}

export interface SceneSharedRefs {
  scrollProgress: number
  dragRotY: number
  dragRotX: number
  dragVelY: number
  isDragging: boolean
  spotlightX: number
  spotlightOpacity: number
  annotations: Record<'crema' | 'valve' | 'oils', AnnotationScreenPoint>
}
