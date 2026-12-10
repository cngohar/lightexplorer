import type { EffectiveQuality } from '@/lib/explorer-store'

export type DetailProps = { quality: EffectiveQuality; reduced: boolean }

export const APPARATUS_DETAIL = {
  low:    { radial: 10, arcSegments: 12, stems: 1, sparks: 0, bubbles: 2, mist: 4, texture: 0 },
  medium: { radial: 20, arcSegments: 26, stems: 2, sparks: 8, bubbles: 6, mist: 16, texture: 64 },
  high:   { radial: 36, arcSegments: 44, stems: 4, sparks: 20, bubbles: 14, mist: 36, texture: 128 },
} as const

// Position under gravity and linear air drag. Sampling by age keeps a hot
// particle on the same trajectory at lecture speed, slow motion, or low FPS.
export function ballisticOffset(velocity: number, acceleration: number, drag: number, age: number) {
  const travel = -Math.expm1(-drag * age) / drag
  return velocity * travel + acceleration * (age - travel) / drag
}
