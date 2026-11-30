'use client'

import type { RefObject } from 'react'
import { Cathode, EndCap, FluorescentFixture, FluorescentTube } from '../fluorescent/FluorescentTube'
import { PeriodApparatus } from './PeriodEquipment'
import type { Effect, Portable, StationId } from './factory-work'

export function FluorescentPiece({ part, sealed, bound, lit, preheat, mercury, ramp, coating }: {
  part: Portable; sealed: boolean; bound: boolean; lit: boolean; preheat: boolean; mercury: boolean
  ramp?: RefObject<number>; coating?: RefObject<number>
}) {
  switch (part) {
    case 'fluorescentBlank':
    case 'fluorescentWet':
    case 'fluorescentCoated':
    case 'lamp':
      return <group rotation-y={Math.PI / 2} scale={0.76}>
        <FluorescentTube surface={part === 'fluorescentBlank' ? 'clear' : part === 'fluorescentWet' ? 'wet' : 'coated'}
          mounted={part === 'lamp'} mercury={part === 'lamp' && mercury} capped={part === 'lamp' && bound}
          exhaustOpen={part === 'lamp' && !sealed} lit={lit && part === 'lamp'} preheat={preheat && part === 'lamp'}
          ramp={ramp} coating={part === 'fluorescentBlank' ? coating : undefined} />
      </group>
    case 'fluorescentPhosphor':
      return <>
        <mesh position-y={0.1}><cylinderGeometry args={[0.116, 0.083, 0.20, 20]} /><meshStandardMaterial color="#918d7c" metalness={0.32} /></mesh>
        <mesh position-y={0.202} rotation-x={-Math.PI / 2}><circleGeometry args={[0.093, 20]} /><meshStandardMaterial color="#f4ecd0" /></mesh>
      </>
    case 'leads':
    case 'fluorescentCathodes':
    case 'fluorescentMounts':
      return <group position-y={0.075} scale={1.5}>
        {[-0.08, 0.08].map((z) => <group key={z} position-z={z}>
          {part === 'leads' ? <>
            <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.03, 0.037, 0.035, 16]} /><meshStandardMaterial color="#a9c6b8" /></mesh>
            {[-0.014, 0.014].map((y) => <mesh key={y} position-y={y} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.003, 0.003, 0.15, 6]} /><meshStandardMaterial color="#bba88b" />
            </mesh>)}
          </> : <Cathode mounted={part === 'fluorescentMounts'} />}
        </group>)}
      </group>
    case 'fluorescentCaps':
      return <group position-y={0.06} scale={1.25}>
        <EndCap side={-1} position={[0, 0, -0.075]} /><EndCap side={1} position={[0, 0, 0.075]} />
      </group>
    default:
      return null
  }
}

export function FluorescentApparatus({ station, effect, fraction, reducedMotion, filled, evacuating }: {
  station: StationId; effect?: Effect; fraction: RefObject<number>; reducedMotion: boolean; filled: boolean; evacuating: boolean
}) {
  switch (station) {
    case 'stores':
    case 'stem':
    case 'vacuum':
      return <PeriodApparatus station={station} gas doubleCoil={false} lowPressure effect={effect}
        fraction={fraction} reducedMotion={reducedMotion} lit={false} filled={filled} evacuating={evacuating} />
    case 'test':
      return <>
        <group position={[-0.27, 1.17, -0.02]} rotation-y={Math.PI / 2} scale={0.76}><FluorescentFixture /></group>
        <mesh position={[-0.28, 1.08, 0.49]}><boxGeometry args={[0.32, 0.11, 0.2]} /><meshStandardMaterial color="#4b554b" /></mesh>
        <mesh position={[-0.28, 1.17, 0.49]}><cylinderGeometry args={[0.041, 0.05, 0.08, 12]} /><meshStandardMaterial color="#a28559" /></mesh>
      </>
    case 'filament':
      return <group position={[-0.18, 1.05, 0.65]}>
        <mesh position={[-0.13, 0.23, 0]}><boxGeometry args={[0.33, 0.46, 0.82]} /><meshStandardMaterial color="#65544a" /></mesh>
        <mesh position={[0.03, 0.053, 0]}><boxGeometry args={[0.5, 0.09, 1.18]} />
          <meshStandardMaterial color="#49433e" emissive="#ff8032" emissiveIntensity={effect === 'bake' ? 1.3 : 0} />
        </mesh>
      </group>
    default:
      return <group position={[0.02, 1.035, 0]}>
        {[-0.51, 0.45].map((z) => <mesh key={z} position={[0.075, 0.035, z]}>
          <boxGeometry args={[0.58, 0.076, 0.1]} /><meshStandardMaterial color={station === 'glass' ? '#688177' : '#997855'} />
        </mesh>)}
      </group>
  }
}
