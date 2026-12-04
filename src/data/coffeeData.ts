import type {
  FlavorNote,
  GrindSize,
  OriginSpec,
  RoastVariant,
  RoastVariantId,
  SectionMeta,
  SensoryMetric,
} from '../types/coffee'

export const ROAST_VARIANTS: Record<RoastVariantId, RoastVariant> = {
  dark: {
    id: 'dark',
    label: 'Dark Roast',
    shortLabel: 'Dark',
    productName: 'GAYO HIGHLAND — 250G',
    weight: '250G',
    subtitle: 'Full-bodied espresso & velvety crema · Medium-Dark micro-lot',
    price: 145000,
    roastLevel: 'MEDIUM-DARK',
    pouchColor: '#1B1614',
    gussetColor: '#C87D55',
    labelBgColor: '#EFE6DA',
    labelTextColor: '#181412',
    wordmarkColor: '#F5EBE0',
    accentHex: '#C87D55',
    tastingSummary: 'DARK CHOCOLATE · HAZELNUT · PALM SUGAR',
    altitude: '1,600 MASL',
    process: 'WASHED PROCESS',
  },
  light: {
    id: 'light',
    label: 'Light',
    shortLabel: 'Light',
    productName: 'GAYO FLORAL — 250G',
    weight: '250G',
    subtitle: 'Bright bergamot & jasmine clarity · Precision filter roast',
    price: 155000,
    roastLevel: 'LIGHT FILTER',
    pouchColor: '#D6C7B5',
    gussetColor: '#9B6B43',
    labelBgColor: '#1B1614',
    labelTextColor: '#F5EBE0',
    wordmarkColor: '#1B1614',
    accentHex: '#9B6B43',
    tastingSummary: 'WHITE JASMINE · BERGAMOT · WILD HONEY',
    altitude: '1,680 MASL',
    process: 'WASHED PROCESS',
  },
  decaf: {
    id: 'decaf',
    label: 'Decaf',
    shortLabel: 'Decaf',
    productName: 'GAYO NIGHTFALL — 250G',
    weight: '250G',
    subtitle: 'Swiss Water chemical-free decaf · Silky evening ritual',
    price: 160000,
    roastLevel: 'MEDIUM DECAF',
    pouchColor: '#182622',
    gussetColor: '#C29368',
    labelBgColor: '#ECE4D7',
    labelTextColor: '#16201D',
    wordmarkColor: '#F5EBE0',
    accentHex: '#C29368',
    tastingSummary: 'TOASTED ALMOND · COCOA NIBS · CARAMEL',
    altitude: '1,550 MASL',
    process: 'SWISS WATER DECAF',
  },
}

export const ROAST_VARIANT_LIST: RoastVariant[] = [
  ROAST_VARIANTS.dark,
  ROAST_VARIANTS.light,
  ROAST_VARIANTS.decaf,
]

export const GRIND_SIZES: GrindSize[] = ['Whole Bean', 'Espresso', 'Pour Over']

export const ORIGIN_SPECS: OriginSpec[] = [
  { label: 'ROAST LEVEL', value: 'Medium-Dark' },
  { label: 'HARVEST', value: 'Oct – Dec 2026' },
  { label: 'VARIETAL', value: 'Abyssinia' },
  { label: 'MOISTURE', value: '11.2%' },
]

export const SENSORY_METRICS: SensoryMetric[] = [
  {
    label: 'BODY',
    score: 8,
    max: 10,
    detail: 'Syrupy, structured mouthfeel with dense golden crema.',
  },
  {
    label: 'ACIDITY',
    score: 5,
    max: 10,
    detail: 'Rounded stone-fruit brightness that stays silky on the palate.',
  },
  {
    label: 'SWEETNESS',
    score: 9,
    max: 10,
    detail: 'Lingering caramelized palm sugar finish with zero bitterness.',
  },
]

export const FLAVOR_NOTES: FlavorNote[] = [
  {
    id: 'dark-chocolate',
    name: 'Dark Chocolate',
    intensity: 'PRIMARY NOTE · 72% CACAO',
    description:
      'Deep bittersweet cacao emerges on the first sip, anchored by our slow drum-roast Maillard development that preserves aromatic oils without scorching.',
    pairing: 'Ideal for 1:2 ristretto extraction at 93°C.',
  },
  {
    id: 'roasted-hazelnut',
    name: 'Roasted Hazelnut',
    intensity: 'MID-PALATE · WARM PRALINE',
    description:
      'Toasted Piedmont hazelnut warmth unfolds as the cup cools, harmonizing effortlessly with textured oat milk or enjoyed neat as an espresso.',
    pairing: 'Shines in cortados, flat whites, and moka pot brews.',
  },
  {
    id: 'palm-sugar',
    name: 'Palm Sugar',
    intensity: 'FINISH · GAYO AREN SWEETNESS',
    description:
      'A clean, molasses-kissed Sumatran palm sugar sweetness lingers long after the finish, reflecting the mineral-rich volcanic loam of Central Aceh.',
    pairing: 'Balanced clarity in V60 pour over (1:15 ratio).',
  },
]

export const SECTIONS: SectionMeta[] = [
  {
    id: 'section-hero',
    index: '01',
    label: 'SINGLE ORIGIN',
    shortLabel: 'HERO',
    scrollAnchor: 0.0,
  },
  {
    id: 'section-origin',
    index: '02',
    label: 'THE ORIGIN',
    shortLabel: 'ORIGIN',
    scrollAnchor: 0.3,
  },
  {
    id: 'section-tasting',
    index: '03',
    label: 'TASTING PROFILE',
    shortLabel: 'TASTING',
    scrollAnchor: 0.56,
  },
  {
    id: 'section-shop',
    index: '04',
    label: 'SELECT YOUR ROAST',
    shortLabel: 'ROAST',
    scrollAnchor: 0.78,
  },
  {
    id: 'section-footer',
    index: '05',
    label: 'ROASTERY & BAR',
    shortLabel: 'ROASTERY',
    scrollAnchor: 0.96,
  },
]

export const MOBILE_TASTING_CALLOUTS = [
  {
    title: 'GOLDEN CREMA LAYER',
    detail: 'Dense micro-foam trapping volatile roasted aromatics.',
  },
  {
    title: 'AROMA DEGASSING VALVE',
    detail: 'One-way Swiss valve locks oxygen out while releasing CO₂.',
  },
  {
    title: 'ROASTED ARABICA OILS',
    detail: 'Slow-developed surface oils delivering velvety body.',
  },
]
