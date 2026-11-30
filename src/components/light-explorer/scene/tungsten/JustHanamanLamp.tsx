'use client'

/**
 * JustHanamanLamp — modular reconstruction of the early 1904
 * non-ductile tungsten-filament lamp (Just & Hanaman, Budapest).
 *
 * Geometry follows the Smithsonian's surviving specimen (nmah_751122):
 *  - "Tipped, STRAIGHT-SIDED envelope with taper at neck" — tall and
 *    slim, not the round blob of the Edison era.
 *  - "Four single-arch tungsten filaments in series" — a chain of ∩
 *    arches, the paste-extruded rods visibly hand-made.
 *  - "4 upper, 6 lower supports" — an elaborate support cage, exactly
 *    why the 1904 lamp looks so complicated inside.
 *  - "Brass medium-screw base with collar, porcelain-dome insulator" —
 *    true helical thread, solder seam, ceramic dome, solder tip.
 *
 * This file is the composition root: the parts live in ./lamp/*,
 * one module per structural region (glass, filament, base, effects).
 * Every part remains its own selectable component with stable id,
 * dim/hover behavior, exploded offset and manufacturing-sequence
 * presence. Evidence classes live in data/tungsten-era.ts.
 */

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
    <group ref={root} position={[0, TW_LAMP_BASE_Y, 0]}>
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
