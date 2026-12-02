'use client'

/**
 * GasLamp — the 1913 gas-filled demonstration lamp: composition root.
 * Parts live in ./lamp2/*, one module per structural region. Every part
 * is its own selectable component with stable id, dim/hover behavior,
 * exploded offset and manufacturing-sequence presence. Evidence classes
 * live in data/langmuir-era.ts.
 */

import { useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'

import {
  LmPart,
  LM_EXPLODED_LIFT,
  LM_LAMP_BASE_Y,
  lmLampPose,
} from './lamp2/shared'
import { LmGlassEnvelope, LmGlassTip, LmGlassStem, LmBlackeningShell } from './lamp2/Glass'
import {
  LmCoiledFilament,
  LmFilamentSupports,
  LmLeadInWires,
  LmMicaBaffle,
} from './lamp2/Filament'
import { LmBase, LmContacts } from './lamp2/Base'
import {
  LmFilamentBloom,
  LmBurnoutFX,
  LmGasMotes,
  LmTipWisp,
} from './lamp2/Effects'

const { damp } = MathUtils

// ── Public API (mirrors the 1904 lamp's import surface) ─────
export { LM_LAMP_BASE_Y, lmLampPose, lmFilamentDeath, getLangmuirComponentWorldPos } from './lamp2/shared'
export { LangmuirLampGlowLight } from './lamp2/Effects'

export default function GasLamp({ incandescent = false }: { incandescent?: boolean }) {
  const root = useRef<THREE.Group>(null!)
  const mode = useExplorer((s) => s.mode)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const lift = mode === 'exploded' ? LM_EXPLODED_LIFT : 0
    lmLampPose.y = damp(lmLampPose.y, LM_LAMP_BASE_Y + lift, 4, dt)
    root.current.position.y = lmLampPose.y
  })

  return (
    <group ref={root} position={[0, LM_LAMP_BASE_Y, 0]}>
      <LmPart id="lm-base">
        <LmBase />
      </LmPart>
      <LmPart id="lm-contacts">
        <LmContacts />
      </LmPart>
      <LmPart id="lm-lead-in-wires">
        <LmLeadInWires />
      </LmPart>
      <LmPart id="lm-glass-stem">
        <LmGlassStem />
      </LmPart>
      <LmPart id="lm-filament-supports">
        <LmFilamentSupports />
      </LmPart>
      {/* the 1913 Mazda C's mica baffle — 1936 coiled-coil lamp omits it, like the tip */}
      {!incandescent && <LmPart id="lm-mica-baffle">
        <LmMicaBaffle />
      </LmPart>}
      <LmPart id="lm-coiled-filament">
        <LmCoiledFilament />
      </LmPart>
      <LmPart id="lm-glass-envelope">
        <LmGlassEnvelope incandescent={incandescent} />
      </LmPart>
      {!incandescent && <LmPart id="lm-glass-tip">
        <LmGlassTip />
      </LmPart>}
      {/* the blackening film — NOT a selectable part: it is the era's
          story told on the glass, driven by the sim loop */}
      <LmBlackeningShell incandescent={incandescent} />
      <LmFilamentBloom />
      <LmBurnoutFX />
      <LmGasMotes />
      {!incandescent && <LmTipWisp />}
    </group>
  )
}
