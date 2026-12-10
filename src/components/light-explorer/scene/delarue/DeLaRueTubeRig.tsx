import { useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, Vector3 } from 'three'
import { Piece } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Glow } from '../voltaic/VoltaicParts'
import { THERMAL } from '@/data/delarue-era'
import { Brass } from './LondonStreet'
import type { Trial } from './delarue-simulation'

export type Inspection = 'Assembly' | 'Cutaway' | 'X-ray'
export function TubeRig({ run, inspection }: { run: Trial; inspection: Inspection }) {
  const length = 0.58,
    radius = 0.089,
    y = 0.26
  const coil = useMemo(() => {
    const points = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120,
        a = t * Math.PI * 20
      return new Vector3((t - 0.5) * 0.33, 0.032 * Math.cos(a), 0.032 * Math.sin(a))
    })
    return new CatmullRomCurve3(points)
  }, [])
  const hot = Math.max(0, Math.min(1, (run.kelvin - 805) / (THERMAL.glowHigh - 805)))
  const color = hot > 0.78 ? '#ffd19b' : hot > 0.35 ? '#f67a38' : '#b65736'
  const cut = inspection !== 'Assembly',
    ghost = inspection === 'X-ray'
  return (
    <group name={run.vessel === 'legend' ? 'Legend-based evacuated tube' : 'Grove luted globe in air'}>
      <Piece at={[0, 0.024, 0]} size={[0.92, 0.048, 0.32]} color="#584432" />
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * 0.33}>
          <Brass at={[0, 0.15, 0]} radius={0.024} height={0.23} />
          <Brass at={[0, 0.062, 0]} radius={0.055} height={0.028} />
          <group rotation-z={Math.PI / 2} position-y={y}>
            {[
              { offset: 0, height: 0.065, color: '#b08c49' },
              { offset: s * 0.039, height: 0.025, color: '#775532' },
            ].map((ring) => (
              <mesh position-y={ring.offset} key={ring.color}>
                <cylinderGeometry
                  args={[
                    radius * 1.04,
                    radius * 1.04,
                    ring.height,
                    28,
                    1,
                    false,
                    cut ? Math.PI / 2 : 0,
                    cut ? Math.PI : 2 * Math.PI,
                  ]}
                />
                <meshStandardMaterial
                  color={ring.color}
                  metalness={0.46}
                  roughness={0.4}
                  side={DoubleSide}
                  transparent={ghost}
                  opacity={ghost ? 0.22 : 1}
                  depthWrite={!ghost}
                />
              </mesh>
            ))}
          </group>
          <Piece
            at={[-s * 0.083, y, 0]}
            size={[ghost ? 0.23 : 0.16, 0.009, 0.009]}
            color={ghost ? '#efa755' : '#a7a093'}
          />
        </group>
      ))}
      <mesh position-y={y} rotation-z={Math.PI / 2} scale={run.vessel === 'grove' ? [0.15, 0.32, 0.15] : [1, 1, 1]}>
        {run.vessel === 'grove' ? (
          <sphereGeometry args={[1, 32, 20, cut ? Math.PI : 0, cut ? Math.PI : 2 * Math.PI]} />
        ) : (
          <cylinderGeometry
            args={[radius, radius, length, 32, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : 2 * Math.PI]}
          />
        )}
        <meshStandardMaterial
          color="#a9d9dc"
          roughness={0.18}
          transparent
          opacity={ghost ? 0.065 : cut ? 0.15 : 0.27}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      {!run.fused ? (
        <mesh position-y={y}>
          {run.wire === 'helix' ? (
            <tubeGeometry args={[coil, 120, 0.0042, 6, false]} />
          ) : (
            <boxGeometry args={[0.34, 0.006, 0.006]} />
          )}
          <meshStandardMaterial
            color={hot ? color : '#c3c1b7'}
            metalness={0.45}
            roughness={0.32}
            emissive={color}
            emissiveIntensity={hot * 2.8}
            toneMapped={!hot}
          />
        </mesh>
      ) : (
        [-1, 1].map((s) => (
          <Piece key={s} at={[s * 0.123, y - 0.008, 0]} size={[0.081, 0.005, 0.005]} color="#64584b" />
        ))
      )}
      {hot > 0.15 && !run.fused && (
        <>
          <Glow at={[0, y, 0]} width={0.42} height={0.12} color={color} opacity={hot * 0.39} />
          <pointLight position={[0, y + 0.08, 0.02]} intensity={0.45 * hot} distance={1.8} color={color} />
        </>
      )}
      <Plaque
        at={[0, 0.051, 0.117]}
        width={0.26}
        tilt={-Math.PI / 2}
        text={run.vessel === 'grove' ? 'GROVE  ·  AIR' : 'LEGEND  ·  VACUUM'}
      />
    </group>
  )
}
