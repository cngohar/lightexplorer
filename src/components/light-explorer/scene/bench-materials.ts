import { useEffect, useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeBrushedMetalTexture, makeOakGrainBumpTexture } from '@/lib/scene-textures'

/**
 * Quality-tiered bench material:
 * - Low (0): clean flat PBR without bump/roughness maps
 * - Medium (1): 128px procedural brushed-metal or wood-grain bump map
 * - High (2): 256px procedural bump + roughness relief
 */
export function useBenchMaterial(color: string, metalness = 0, roughness = 0.8) {
  const quality = useQualityRank()
  const mat = useMemo(
    () => new MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness],
  )

  useEffect(() => {
    if (quality === 0) {
      mat.bumpMap = null
      mat.roughnessMap = null
      mat.bumpScale = 0
    } else {
      const size = quality === 2 ? 256 : 128
      const isMetal = metalness >= 0.4
      const tex = isMetal ? makeBrushedMetalTexture(size) : makeOakGrainBumpTexture(size)
      mat.bumpMap = tex
      mat.bumpScale = isMetal ? (quality === 2 ? 0.0028 : 0.0018) : (quality === 2 ? 0.0045 : 0.0028)
      mat.roughnessMap = quality === 2 ? tex : null
    }
    mat.needsUpdate = true
  }, [mat, metalness, quality])

  useEffect(() => () => mat.dispose(), [mat])

  return mat
}
