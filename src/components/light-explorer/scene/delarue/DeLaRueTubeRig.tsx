import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, Vector3 } from 'three'
import { Pick, Piece } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Glow } from '../voltaic/VoltaicParts'
import { THERMAL } from '@/data/delarue-era'
import { Brass } from './LondonStreet'
import type { VisitorWork } from '../campus/visitor-work'
import type { Trial, Wire } from './delarue-simulation'

export type Inspection = 'Assembly' | 'Cutaway' | 'X-ray'
export const WIRE_TRAY_Y = 0.065
export const wireTrayZ = (wire: Wire) => wire === 'helix' ? 0.24 : 0.32

function WireShape({ wire, coil }: { wire: Wire; coil: CatmullRomCurve3 }) {
  return wire === 'helix' ? <tubeGeometry args={[coil, 120, 0.0042, 6]} /> : <boxGeometry args={[0.34, 0.006, 0.006]} />
}
function LooseWire({ wire, coil, run, work, choose }: {
  wire: Wire; coil: CatmullRomCurve3; run: Trial; work?: VisitorWork; choose?: (wire: Wire) => void
}) {
  const sample = useRef<Group>(null)
  useFrame(() => {
    const mesh = sample.current
    if (!mesh || !mesh.parent) return
    const held = work?.part === wire
    mesh.visible = held || run.fused || run.wire !== wire
    if (held) mesh.parent.worldToLocal(mesh.position.copy(work.hand))
    else mesh.position.set(0, WIRE_TRAY_Y, wireTrayZ(wire))
  })
  return <group ref={sample} name={'Loose ' + wire + ' wire'} position={[0, WIRE_TRAY_Y, wireTrayZ(wire)]}>
    <mesh><WireShape {...{ wire, coil }} /><meshStandardMaterial color="#c3c1b7" metalness={0.46} /></mesh>
    {choose && !run.closed && (wire !== run.wire || run.fused) && <Pick name={'Pick up ' + wire + ' wire'} at={[0, 0, 0]}
      size={[0.35, 0.065, 0.065]} operate={() => choose(wire)} />}
  </group>
}
export function TubeRig({ run, inspection, work, choose }: {
  run: Trial; inspection: Inspection; work?: VisitorWork; choose?: (wire: Wire) => void
}) {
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
      <Piece at={[0, 0.015, 0.28]} size={[0.47, 0.029, 0.18]} color="#5d5644" />
      <LooseWire wire="helix" {...{ coil, run, work, choose }} /><LooseWire wire="straight" {...{ coil, run, work, choose }} />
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
          <WireShape wire={run.wire} coil={coil} />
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
