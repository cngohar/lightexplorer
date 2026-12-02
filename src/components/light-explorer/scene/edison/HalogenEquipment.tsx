'use client'

import type { RefObject } from 'react'
import { HalogenEndCap, HalogenFixture, HalogenSupports, QuartzlineTube } from '../halogen/QuartzlineTube'
import { PeriodApparatus } from './PeriodEquipment'
import type { Effect, Portable, StationId } from './factory-work'

export function HalogenPiece({
  part,
  sealed,
  bound,
  lit,
  ramp,
}: {
  part: Portable
  sealed: boolean
  bound: boolean
  lit: boolean
  ramp?: RefObject<number>
}) {
  switch (part) {
    case 'halogenQuartz':
    case 'lamp':
      return (
        <group rotation-y={Math.PI / 2} scale={0.78}>
          <QuartzlineTube
            mounted={part === 'lamp'}
            iodine={part === 'lamp'}
            capped={part === 'lamp' && bound}
            exhaustOpen={part === 'lamp' && !sealed}
            lit={lit && part === 'lamp'}
            ramp={ramp}
          />
        </group>
      )
    case 'halogenSupports':
    case 'halogenMounts':
      return (
        <group position-y={0.075} scale={1.45}>
          {part === 'halogenMounts' ? <HalogenSupports /> : null}
          {[-0.08, 0.08].map((z) => (
            <mesh key={z} position-z={z} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.004, 0.004, 0.18, 8]} />
              <meshStandardMaterial color="#a8a59e" metalness={0.75} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )
    case 'halogenCaps':
      return (
        <group position-y={0.06} scale={1.2}>
          <HalogenEndCap position={[0, 0, -0.075]} />
          <HalogenEndCap position={[0, 0, 0.075]} />
        </group>
      )
    default:
      return null
  }
}

export function HalogenApparatus({
  station,
  effect,
  fraction,
  reducedMotion,
  filled,
  evacuating,
}: {
  station: StationId
  effect?: Effect
  fraction: RefObject<number>
  reducedMotion: boolean
  filled: boolean
  evacuating: boolean
}) {
  switch (station) {
    case 'stores':
    case 'stem':
    case 'vacuum':
    case 'filament':
      return (
        <PeriodApparatus
          station={station}
          gas
          doubleCoil={false}
          lowPressure={false}
          effect={effect}
          fraction={fraction}
          reducedMotion={reducedMotion}
          lit={false}
          filled={filled}
          evacuating={evacuating}
        />
      )
    case 'test':
      return (
        <>
          <group position={[-0.27, 1.17, -0.02]} rotation-y={Math.PI / 2} scale={0.78}>
            <HalogenFixture />
          </group>
          <mesh position={[-0.28, 1.08, 0.49]}>
            <boxGeometry args={[0.32, 0.11, 0.2]} />
            <meshStandardMaterial color="#4b554b" />
          </mesh>
          <mesh position={[-0.28, 1.17, 0.49]}>
            <cylinderGeometry args={[0.041, 0.05, 0.08, 12]} />
            <meshStandardMaterial color="#a28559" />
          </mesh>
        </>
      )
    default:
      return (
        <group position={[0.02, 1.035, 0]}>
          {[-0.45, 0.45].map((z) => (
            <mesh key={z} position={[0.075, 0.035, z]}>
              <boxGeometry args={[0.52, 0.072, 0.1]} />
              <meshStandardMaterial color={station === 'glass' ? '#688177' : '#997855'} />
            </mesh>
          ))}
        </group>
      )
  }
}
