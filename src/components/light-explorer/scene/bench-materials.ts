import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'

export function useBenchMaterial(color: string, metalness = 0, roughness = 0.8) {
  return useMemo(
    () => new MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )
}
