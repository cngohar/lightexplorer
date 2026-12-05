'use client'

// Reconstruction of the four-arch Just lamp, c. 1908 (Smithsonian 1997.0388.55).

import { useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'

import {
  TwPart,
  TW_EXPLODED_LIFT,
  TW_LAMP_BASE_Y,
  twLampPose,
} from './lamp/shared'
import { TwGlassEnvelope, TwGlassTip, TwGlassStem } from './lamp/GlassEnvelope'
import {
  TwTungstenFilament,
  TwFilamentSupports,
  TwLeadInWires,
} from './lamp/Filament'
import { TwBase, TwContacts } from './lamp/Base'
import {
  TwFilamentBloom,
  TwBurnoutFX,
  TwVacuumMotes,
} from './lamp/Effects'

const { damp } = MathUtils

// ── Public API (pre-split import surface, unchanged) ─────────
export { TW_LAMP_BASE_Y, twLampPose, filamentDeath, getTungstenComponentWorldPos } from './lamp/shared'
export { TungstenLampGlowLight } from './lamp/Effects'

export default function JustHanamanLamp() {
  const root = useRef<THREE.Group>(null!)
  const mode = useExplorer((s) => s.mode)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const lift = mode === 'exploded' ? TW_EXPLODED_LIFT : 0
    twLampPose.y = damp(twLampPose.y, TW_LAMP_BASE_Y + lift, 4, dt)
    root.current.position.y = twLampPose.y
  })

  return (
    <group name="Just sintered tungsten lamp · c. 1908" ref={root} position={[0, TW_LAMP_BASE_Y, 0]}>
      <TwPart id="tw-base">
        <TwBase />
      </TwPart>
      <TwPart id="tw-contacts">
        <TwContacts />
      </TwPart>
      <TwPart id="tw-lead-in-wires">
        <TwLeadInWires />
      </TwPart>
      <TwPart id="tw-glass-stem">
        <TwGlassStem />
      </TwPart>
      <TwPart id="tw-filament-supports">
        <TwFilamentSupports />
      </TwPart>
      <TwPart id="tw-tungsten-filament">
        <TwTungstenFilament />
      </TwPart>
      <TwPart id="tw-glass-envelope">
        <TwGlassEnvelope />
      </TwPart>
      <TwPart id="tw-glass-tip">
        <TwGlassTip />
      </TwPart>
      <TwFilamentBloom />
      <TwBurnoutFX />
      <TwVacuumMotes />
    </group>
  )
}
