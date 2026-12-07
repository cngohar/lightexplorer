import { useMemo, useRef, type RefObject } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PointLight,
  SpotLight,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { getSparkShardGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { makeBrushedMetalTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { FactorySign, SWITCH_CONTACT } from '../edison/FactoryProps'
import type { Action } from '../edison/factory-work'
import { brassTexture, plasterTexture, steelTexture } from '../tungsten/period-textures'
import { phosphorGrainTexture } from './cfl-textures'
import { Block } from '../WorkshopAvatar'
import { Dial } from '../hid/HidInstruments'
import { CflLampModel } from './CflLamp'
import { CFL_HOLDERS, cflOutput, evaluateCflFit, type CflHolderId, type CflRun } from './cfl-simulation'

export const CFL_TASK_SWIVEL = 40

const TEST_LEAD_SL = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(-0.36, 0.04, 0.85),
    new Vector3(-0.42, 0.02, 0.56),
    new Vector3(-0.22, 0.02, 0.25),
    new Vector3(0.0, 0.04, 0.05),
  ]),
  24,
  0.012,
  8,
)

const TEST_LEAD_GLS = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(-0.46, 0.04, 0.85),
    new Vector3(-0.58, 0.02, 0.45),
    new Vector3(-0.48, 0.02, 0.14),
    new Vector3(-0.36, 0.04, 0.0),
  ]),
  24,
  0.012,
  8,
)

const WORK_ARM = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(0, 0.06, 0),
    new Vector3(0, 0.42, 0),
    new Vector3(-0.08, 0.58, 0.04),
    new Vector3(-0.28, 0.6, 0.15),
  ]),
  22,
  0.018,
  10,
)

const CRI_PATCHES = [
  { name: 'Warm red', color: '#c45b4d' },
  { name: 'Ochre', color: '#c89b49' },
  { name: 'Sage green', color: '#5f946c' },
  { name: 'Cobalt blue', color: '#4d74a8' },
] as const

function Screw({ at }: { at: [number, number, number] }) {
  return (
    <group position={at}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.01, 0.011, 0.008, 12]} />
        <meshStandardMaterial color="#8c9493" metalness={0.74} roughness={0.32} />
      </mesh>
      <Block at={[0, 0, 0.0045]} size={[0.015, 0.002, 0.002]} color="#2f383a" />
    </group>
  )
}

const CFL_SPARK_CAP = 8
const cflDummy = new Matrix4()
const cflSwitchSparks: BallisticBody[] = Array.from({ length: CFL_SPARK_CAP }, () => ({
  x: 0.29,
  y: 0.115,
  z: 0.24,
  vx: 0,
  vy: 0,
  vz: 0,
  bounces: 0,
}))

function ModulationTrace({ run, reducedMotion }: { run: CflRun; reducedMotion: boolean }) {
  const quality = useQualityRank()
  const traceBars = quality === 2 ? 28 : quality === 1 ? 16 : 8
  const dots = useRef<(Mesh | null)[]>([])
  const electronic = run.variant === 'us-1985-electronic'
  const output = cflOutput(run)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < traceBars; i++) {
      const dot = dots.current[i]
      if (!dot) continue
      const phase = (i / traceBars) * Math.PI * 2
      let y = -0.024
      if (run.power) {
        if (run.starterPhase === 'preheat' && !electronic) {
          const spike = reducedMotion ? 0.5 : Math.abs(Math.sin(phase * 1.5 + t * 14))
          y = -0.02 + spike * 0.036
        } else if (electronic) {
          y = 0.012 * output + (reducedMotion ? 0 : Math.sin(phase * 3 + t * 16) * 0.002)
        } else if (run.show100Hz) {
          // Twice 50 Hz mains modulation envelope (100 Hz ripple)
          const ripple = reducedMotion ? Math.abs(Math.sin(phase)) : Math.abs(Math.sin(phase - t * 9))
          y = -0.018 + (0.28 + 0.72 * ripple) * 0.042 * Math.max(0.35, output)
        } else {
          y = -0.01 + output * 0.026
        }
      }
      dot.position.y = y
    }
  })

  return (
    <group position={[0.29, 0.225, 0.19]} name="100 Hz modulation monitor">
      <RoundedBox args={[0.145, 0.088, 0.016]} radius={0.006} smoothness={2}>
        <meshStandardMaterial color="#152124" roughness={0.35} />
      </RoundedBox>
      {Array.from({ length: traceBars }, (_, i) => (
        <mesh
          key={`${traceBars}:${i}`}
          ref={(el) => {
            dots.current[i] = el
          }}
          position={[-0.056 + (i / (traceBars - 1)) * 0.112, -0.024, 0.01]}
        >
          <boxGeometry args={[0.11 / traceBars, 0.007, 0.003]} />
          <meshBasicMaterial
            color={
              !run.power
                ? '#364d4e'
                : run.starterPhase === 'preheat' && !electronic
                  ? '#ffae52'
                  : electronic
                    ? '#88e3b0'
                    : '#9fe4ff'
            }
          />
        </mesh>
      ))}
    </group>
  )
}

export function CflSwitchgear({
  run,
  reducedMotion,
  closing,
  fraction,
  onPower,
  onSelectGear,
}: {
  run: CflRun
  reducedMotion: boolean
  closing: boolean
  fraction: RefObject<number>
  onPower?: () => void
  onSelectGear?: () => void
}) {
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const sparkCount = quality === 2 ? CFL_SPARK_CAP : quality === 1 ? 4 : 0
  const lever = useRef<Group>(null)
  const chassis = useRef<Group>(null)
  const sparksRef = useRef<InstancedMesh>(null)
  const sparkBurst = useRef(0)
  const wasClosed = useRef(false)
  const pilotMat = useRef<MeshPhysicalMaterial>(null)
  const liveWatts = useRef(0)
  const softShadow = useMemo(() => makeSoftDiscTexture(), [])
  const output = cflOutput(run)
  const electronic = run.variant === 'us-1985-electronic'

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08)
    const closed = run.power || (closing && fraction.current > SWITCH_CONTACT)
    if (closed && !wasClosed.current && sparkCount > 0 && !reducedMotion) {
      sparkBurst.current = 0.45
      for (let i = 0; i < sparkCount; i++) {
        const a = (i / sparkCount) * Math.PI * 2
        cflSwitchSparks[i].x = 0.29 + Math.cos(a) * 0.01
        cflSwitchSparks[i].y = 0.115
        cflSwitchSparks[i].z = 0.24
        cflSwitchSparks[i].vx = Math.cos(a) * 0.22
        cflSwitchSparks[i].vy = 0.28 + (i % 3) * 0.1
        cflSwitchSparks[i].vz = 0.22 + Math.sin(a) * 0.12
        cflSwitchSparks[i].bounces = 0
      }
    }
    wasClosed.current = closed
    if (lever.current) {
      const angle = closed ? 0.62 : -0.58
      lever.current.rotation.x = reducedMotion ? angle : MathUtils.damp(lever.current.rotation.x, angle, 16, dt)
    }
    // 520 g magnetic iron-core choke hum micro-vibration on High (absent on 1985 electronic ballast).
    if (chassis.current) {
      chassis.current.position.y =
        quality === 2 && run.power && !electronic && !reducedMotion
          ? Math.sin(clock.elapsedTime * 75) * 0.00065
          : 0
    }
    if (sparksRef.current) {
      if (sparkBurst.current <= 0.01 || sparkCount === 0 || reducedMotion) {
        sparksRef.current.count = 0
      } else {
        sparkBurst.current = Math.max(0, sparkBurst.current - dt)
        sparksRef.current.count = sparkCount
        const life = sparkBurst.current / 0.45
        for (let i = 0; i < sparkCount; i++) {
          const b = cflSwitchSparks[i]
          stepBallisticBody(b, dt, { gravity: 3.4, drag: 2.0, floorY: 0.01, restitution: 0.35, maxBounces: 1 })
          const sc = 0.0028 * life
          cflDummy.makeScale(sc, sc * 1.4, sc)
          cflDummy.setPosition(b.x, b.y, b.z)
          sparksRef.current.setMatrixAt(i, cflDummy)
        }
        sparksRef.current.instanceMatrix.needsUpdate = true
      }
    }
    const baseW = !run.power ? 0 : run.starterPhase === 'preheat' && !electronic ? 22 : 18
    const jitter =
      run.power && run.starterPhase === 'preheat' && !electronic && !reducedMotion
        ? Math.sin(clock.elapsedTime * 27) * 1.4
        : 0
    liveWatts.current = baseW + jitter
    if (pilotMat.current) {
      const breath = run.power && !reducedMotion ? 0.85 + 0.15 * Math.sin(clock.elapsedTime * 5) : 1
      pilotMat.current.emissiveIntensity = (run.power ? 0.7 : 0) * breath
    }
  })

  const pilotColor = run.starterPhase === 'ignited' ? '#8be09e' : run.power ? '#ffb85f' : '#654635'

  return (
    <group>
      <mesh position={[-0.14, 0.001, 0.02]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[0.92, 0.62]} />
        <meshBasicMaterial color="#1f2224" map={softShadow} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <mesh geometry={TEST_LEAD_SL}>
        <meshStandardMaterial color="#34383b" roughness={0.75} />
      </mesh>
      <mesh geometry={TEST_LEAD_GLS}>
        <meshStandardMaterial color="#4a3c35" roughness={0.75} />
      </mesh>
      {/* Molded strain-relief grommets & brass binding posts */}
      {[-0.36, -0.46].map((gx) => (
        <mesh key={gx} position={[gx, 0.04, 0.85]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.02, 0.022, 0.032, 12]} />
          <meshStandardMaterial color="#252728" roughness={0.82} />
        </mesh>
      ))}
      {[-0.28, 0.12].map((bx) => (
        <mesh key={bx} position={[bx, 0.072, 0.14]}>
          <cylinderGeometry args={[0.015, 0.018, 0.014, 12]} />
          <meshStandardMaterial color="#b39258" metalness={0.74} roughness={0.3} />
        </mesh>
      ))}

      <group
        ref={chassis}
        position={[-0.54, 0, 1.03]}
        rotation-y={0.34}
        onClick={onSelectGear && ((e) => { e.stopPropagation(); onSelectGear() })}
      >
        <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[0.96, 0.56]} />
          <meshBasicMaterial color="#1d2224" map={softShadow} transparent opacity={0.36} depthWrite={false} />
        </mesh>
        <RoundedBox args={[0.78, 0.42, 0.34]} position-y={0.21} radius={0.02} smoothness={2}>
          <meshPhysicalMaterial
            color="#354b54"
            bumpMap={brushed ?? steelTexture()}
            bumpScale={quality === 2 ? 0.0065 : 0.0045}
            metalness={0.26}
            roughness={0.48}
            clearcoat={0.2}
          />
        </RoundedBox>
        <RoundedBox args={[0.74, 0.38, 0.024]} position={[0, 0.2, 0.175]} radius={0.01} smoothness={2}>
          <meshStandardMaterial color="#4c646d" bumpMap={brushed ?? steelTexture()} bumpScale={quality === 2 ? 0.005 : 0.0035} metalness={0.24} roughness={0.48} />
        </RoundedBox>
        <instancedMesh ref={sparksRef} args={[sparkGeo, undefined, CFL_SPARK_CAP]} count={0} frustumCulled={false}>
          <meshBasicMaterial color="#a6dcff" toneMapped={false} />
        </instancedMesh>
        {[-0.34, 0.34].flatMap((sx) =>
          [0.04, 0.36].map((sy) => <Screw key={`${sx}:${sy}`} at={[sx, sy, 0.189]} />),
        )}

        <group position={[-0.2, 0.245, 0.195]} scale={0.7}>
          <Dial label="SL-18 WATTS" scale={30} reading={liveWatts} reducedMotion={reducedMotion} />
        </group>

        <group position={[0.08, 0.245, 0.195]} scale={0.7}>
          <Dial label="REL. OUTPUT %" scale={100} reading={output * 100} reducedMotion={reducedMotion} />
        </group>

        <ModulationTrace run={run} reducedMotion={reducedMotion} />

        <mesh position={[0.29, 0.325, 0.195]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.022, 0.018, 16]} />
          <meshStandardMaterial color="#272b2c" roughness={0.44} />
        </mesh>
        <mesh position={[0.29, 0.325, 0.207]} scale={[0.016, 0.016, 0.01]}>
          <sphereGeometry args={[1, 14, 8]} />
          <meshPhysicalMaterial
            ref={pilotMat}
            color={pilotColor}
            roughness={0.25}
            clearcoat={0.75}
            emissive={pilotColor}
            emissiveIntensity={run.power ? 0.65 : 0}
          />
        </mesh>

        <FactorySign name="240 V TEST BENCH · 18 W vs 75 W GLS" color="#cfd6c8" at={[-0.05, 0.06, 0.192]} size={[0.52, 0.05]} />

        <group
          position={[0.29, 0.115, 0.2]}
          onClick={
            onPower &&
            ((e) => {
              e.stopPropagation()
              onPower()
            })
          }
          onPointerOver={onPower && ((e) => setSceneCursor(e, 'pointer'))}
          onPointerOut={onPower && ((e) => setSceneCursor(e, 'grab'))}
        >
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.04, 0.04, 0.016, 10]} />
            <meshStandardMaterial color="#aa8953" bumpMap={brassTexture()} bumpScale={0.006} metalness={0.74} roughness={0.28} />
          </mesh>
          <group ref={lever} name="240 V supply toggle">
            <mesh position-z={0.046} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.0085, 0.013, 0.092, 14]} />
              <meshStandardMaterial color="#c4c7ba" metalness={0.74} roughness={0.28} />
            </mesh>
            <mesh position-z={0.098} rotation-x={Math.PI / 2}>
              <capsuleGeometry args={[0.015, 0.02, 4, 12]} />
              <meshPhysicalMaterial color="#3c221b" roughness={0.38} clearcoat={0.35} />
            </mesh>
          </group>
          {onPower && (
            <mesh position-z={0.04}>
              <boxGeometry args={[0.12, 0.15, 0.13]} />
              <meshBasicMaterial visible={false} />
            </mesh>
          )}
        </group>
      </group>

      <group position={[-0.18, 0.24, -0.45]}>
        <RoundedBox args={[0.72, 0.44, 0.05]} radius={0.015} smoothness={2}>
          <meshStandardMaterial color="#30383c" roughness={0.7} />
        </RoundedBox>
        <FactorySign name="CRI Ra 80 COLOR TEST" color="#ded5bc" at={[0, 0.16, 0.03]} size={[0.58, 0.06]} />
        {CRI_PATCHES.map((patch, idx) => (
          <mesh key={patch.name} position={[-0.22 + idx * 0.145, -0.02, 0.03]}>
            <planeGeometry args={[0.12, 0.22]} />
            <meshStandardMaterial
              color={patch.color}
              roughness={0.65}
              emissive={patch.color}
              emissiveIntensity={run.power ? 0.15 + 0.35 * output : 0}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function CflAssemblyTools({
  action,
  workLampOn,
  workLampAim,
  reducedMotion,
  onToggleLamp,
}: {
  action: Action | null
  workLampOn: boolean
  workLampAim: number
  reducedMotion: boolean
  onToggleLamp?: () => void
}) {
  const joint = useRef<Group>(null)
  const bulbMat = useRef<MeshStandardMaterial>(null)
  const spotRef = useRef<SpotLight>(null)
  const slurry = useRef<Mesh>(null)
  const solderWisps = useRef<(Mesh | null)[]>([])
  const jigLeds = useRef<(MeshStandardMaterial | null)[]>([])
  const target = useMemo(() => new Object3D(), [])
  const phosphorTex = useMemo(() => phosphorGrainTexture(), [])

  const coating = action?.slot === 'cflTubeJig' && action.effect === 'coat'
  const soldering = action?.effect === 'solder'
  const activeJigIdx =
    action?.slot === 'cflTubeJig'
      ? 0
      : action?.slot === 'cflGearJig'
        ? 1
        : action?.slot === 'cflHousingJig'
          ? 2
          : -1

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (joint.current) {
      const angle = MathUtils.degToRad(workLampAim)
      joint.current.rotation.y = reducedMotion ? angle : MathUtils.damp(joint.current.rotation.y, angle, 12, delta)
    }
    const targetLamp = workLampOn ? 1 : 0
    if (bulbMat.current) {
      bulbMat.current.emissiveIntensity = reducedMotion
        ? targetLamp * 1.8
        : MathUtils.damp(bulbMat.current.emissiveIntensity, targetLamp * 1.8, 12, delta)
    }
    if (spotRef.current) {
      spotRef.current.intensity = reducedMotion
        ? targetLamp * 5.2
        : MathUtils.damp(spotRef.current.intensity, targetLamp * 5.2, 12, delta)
    }
    if (slurry.current) {
      slurry.current.position.y = coating && !reducedMotion ? -0.025 + Math.sin(t * 6) * 0.004 : -0.025
    }
    for (let i = 0; i < 3; i++) {
      const wisp = solderWisps.current[i]
      if (!wisp) continue
      wisp.visible = Boolean(soldering && !reducedMotion)
      if (soldering && !reducedMotion) {
        const phase = (t * 0.9 + i * 0.33) % 1
        wisp.position.set(Math.sin(t * 3 + i) * 0.012, 0.16 + phase * 0.16, -0.06)
        wisp.scale.setScalar(0.6 + phase * 0.9)
      }
    }
    for (let i = 0; i < 3; i++) {
      const led = jigLeds.current[i]
      if (!led) continue
      const active = i === activeJigIdx
      led.emissiveIntensity = active ? (reducedMotion ? 1.4 : 0.9 + 0.7 * Math.sin(t * 5)) : 0.1
    }
  })

  return (
    <group>
      {[-0.56, 0, 0.64].map((z, i) => (
        <group key={z} position={[0, 0.025, z]}>
          <RoundedBox args={[0.42, 0.05, 0.36]} radius={0.01} smoothness={2}>
            <meshStandardMaterial color={i === activeJigIdx ? '#657e8c' : '#4f5e66'} roughness={0.52} />
          </RoundedBox>
          <mesh position-y={0.035}>
            <cylinderGeometry args={[0.11, 0.12, 0.024, 20]} />
            <meshStandardMaterial color="#8f948e" metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Active jig status jewel */}
          <mesh position={[-0.17, 0.028, 0.14]}>
            <sphereGeometry args={[0.012, 10, 8]} />
            <meshStandardMaterial
              ref={(el) => {
                jigLeds.current[i] = el
              }}
              color="#7a6443"
              emissive="#ffc76a"
              emissiveIntensity={0.1}
            />
          </mesh>
        </group>
      ))}

      <group position={[0.36, 0.08, -0.56]}>
        <mesh>
          <cylinderGeometry args={[0.075, 0.08, 0.16, 18]} />
          <meshPhysicalMaterial color="#dbe8e5" transparent opacity={0.45} roughness={0.18} />
        </mesh>
        <mesh ref={slurry} position-y={-0.025}>
          <cylinderGeometry args={[0.068, 0.072, 0.09, 16]} />
          <meshStandardMaterial color="#f6f1e2" map={phosphorTex} bumpMap={phosphorTex} bumpScale={0.004} roughness={0.55} />
        </mesh>
      </group>

      <group position={[-0.45, 0.02, 0.96]}>
        <Block at={[0, 0, 0]} size={[0.16, 0.04, 0.16]} color="#3a454d" />
        <mesh position={[0, 0.08, -0.02]} rotation-x={0.55}>
          <cylinderGeometry args={[0.012, 0.012, 0.18, 10]} />
          <meshStandardMaterial color="#9aa1a3" metalness={0.75} roughness={0.3} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              solderWisps.current[i] = el
            }}
            visible={false}
          >
            <sphereGeometry args={[0.013, 8, 6]} />
            <meshBasicMaterial color="#e8eceb" transparent opacity={0.32} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <group position={[0.52, 0, -0.88]}>
        <mesh position-y={0.028}>
          <cylinderGeometry args={[0.12, 0.135, 0.052, 22]} />
          <meshStandardMaterial color="#3f4c52" metalness={0.46} roughness={0.44} />
        </mesh>
        <group
          position={[0.07, 0.055, 0.068]}
          onClick={onToggleLamp && ((e) => { e.stopPropagation(); onToggleLamp() })}
          onPointerOver={onToggleLamp && ((e) => setSceneCursor(e, 'pointer'))}
          onPointerOut={onToggleLamp && ((e) => setSceneCursor(e, 'grab'))}
        >
          <Block at={[0, 0, 0]} size={[0.046, 0.022, 0.04]} color="#262c2e" />
          <Block at={[0, 0.016, 0]} size={[0.032, 0.02, 0.022]} color={workLampOn ? '#e0b868' : '#736850'} />
        </group>
        <group ref={joint}>
          <mesh geometry={WORK_ARM}>
            <meshStandardMaterial color="#8d9692" metalness={0.68} roughness={0.38} />
          </mesh>
          <group position={[-0.31, 0.58, 0.17]}>
            <mesh>
              <cylinderGeometry args={[0.04, 0.135, 0.115, 28, 1, true]} />
              <meshPhysicalMaterial color="#4b6772" metalness={0.25} roughness={0.45} clearcoat={0.42} side={DoubleSide} />
            </mesh>
            <mesh position-y={-0.025} scale={[0.058, 0.036, 0.058]}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial ref={bulbMat} color="#f2e6bf" emissive="#ffd185" emissiveIntensity={1.8} />
            </mesh>
          </group>
          <primitive object={target} position={[-0.36, 0.03, 0.25]} />
          <spotLight
            ref={spotRef}
            position={[-0.31, 0.52, 0.17]}
            target={target}
            color="#ffe5bc"
            distance={2.1}
            intensity={5.2}
            angle={0.62}
            penumbra={0.7}
          />
        </group>
      </group>
    </group>
  )
}

export function CflFitRig({
  holderId,
  reducedMotion,
  onSelectHolder,
}: {
  holderId: CflHolderId
  reducedMotion: boolean
  onSelectHolder?: (id: CflHolderId) => void
}) {
  const pendantSag = useRef<Group>(null)
  const sagVel = useRef(0)
  const shadeLamp = useRef<Group>(null)
  const tableLight = useRef<PointLight>(null)
  const fit = evaluateCflFit(holderId)

  const steadyRun = useMemo<CflRun>(
    () => ({
      power: true,
      starterPhase: 'ignited',
      elapsed: 14,
      warmth: 1,
      show100Hz: false,
      variant: 'uk-1980-prismatic',
    }),
    [],
  )
  const coldRun = useMemo<CflRun>(
    () => ({
      power: false,
      starterPhase: 'off',
      elapsed: 0,
      warmth: 0,
      show100Hz: false,
      variant: 'uk-1980-prismatic',
    }),
    [],
  )

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    if (pendantSag.current) {
      const targetY = holderId === 'light-pendant' ? -0.072 : 0
      if (reducedMotion) {
        pendantSag.current.position.y = targetY
        pendantSag.current.rotation.z = holderId === 'light-pendant' ? 0.14 : 0
      } else {
        // Underdamped spring sag when 520 g SL-18 pulls down on unreinforced cord
        sagVel.current = (sagVel.current + (targetY - pendantSag.current.position.y) * 42 * dt) * Math.exp(-5.5 * dt)
        pendantSag.current.position.y += sagVel.current * dt
        const sway = holderId === 'light-pendant' ? 0.14 + Math.sin(t * 2.1) * 0.025 : 0
        pendantSag.current.rotation.z = MathUtils.damp(pendantSag.current.rotation.z, sway, 8, dt)
      }
    }
    if (shadeLamp.current && !reducedMotion) {
      shadeLamp.current.position.y = holderId === 'enclosed-shade' ? 0.09 + Math.abs(Math.sin(t * 3.2)) * 0.012 : 0.09
    }
    if (tableLight.current) {
      const targetIntensity = holderId === 'reinforced-table' ? 1.15 : 0
      tableLight.current.intensity = reducedMotion
        ? targetIntensity
        : MathUtils.damp(tableLight.current.intensity, targetIntensity, 8, dt)
    }
  })

  return (
    <group position-y={1.045}>
      {/* Physical 160 mm height gauge post & 520 g brass counterweight reference */}
      <group position={[-1.08, 0, 0.34]} name="160 mm & 520 g fit reference">
        <Block at={[0, 0.01, 0]} size={[0.14, 0.02, 0.14]} color="#4e5860" />
        <mesh position-y={0.22}>
          <cylinderGeometry args={[0.008, 0.008, 0.42, 10]} />
          <meshStandardMaterial color="#aeb5b4" metalness={0.75} roughness={0.3} />
        </mesh>
        <Block at={[0.04, 0.42, 0]} size={[0.1, 0.012, 0.02]} color="#c99c4c" />
        <mesh position={[0.14, 0.045, 0]}>
          <cylinderGeometry args={[0.045, 0.048, 0.09, 18]} />
          <meshStandardMaterial color="#b5904f" bumpMap={brassTexture()} bumpScale={0.004} metalness={0.76} roughness={0.28} />
        </mesh>
        <mesh position={[0.14, 0.105, 0]}>
          <cylinderGeometry args={[0.014, 0.018, 0.03, 12]} />
          <meshStandardMaterial color="#b5904f" metalness={0.76} roughness={0.28} />
        </mesh>
      </group>
      {CFL_HOLDERS.map((holder, idx) => {
        const x = -0.78 + idx * 0.78
        const active = holder.id === holderId
        return (
          <group
            key={holder.id}
            position={[x, 0, 0.02]}
            onClick={
              onSelectHolder &&
              ((e) => {
                e.stopPropagation()
                onSelectHolder(holder.id)
              })
            }
          >
            <mesh position-y={0.02}>
              <cylinderGeometry args={[0.17, 0.19, 0.04, 24]} />
              <meshStandardMaterial color={active ? (fit.fits ? '#55946d' : '#b85a4f') : '#5d6870'} roughness={0.5} />
            </mesh>

            {holder.id === 'enclosed-shade' && (
              <group>
                <mesh position-y={0.06}>
                  <cylinderGeometry args={[0.09, 0.1, 0.045, 20]} />
                  <meshStandardMaterial color="#d3cec2" roughness={0.5} />
                </mesh>
                <mesh position-y={0.21}>
                  <cylinderGeometry args={[0.165, 0.21, 0.23, 24, 1, true]} />
                  <meshPhysicalMaterial
                    color="#edeae2"
                    transparent
                    opacity={0.52}
                    roughness={0.42}
                    side={DoubleSide}
                  />
                </mesh>
                {active && (
                  <group ref={shadeLamp} position={[0, 0.09, 0]} scale={0.49}>
                    <CflLampModel run={coldRun} reducedMotion={reducedMotion} />
                  </group>
                )}
              </group>
            )}

            {holder.id === 'light-pendant' && (
              <group>
                <Block at={[0, 0.36, -0.11]} size={[0.06, 0.72, 0.06]} color="#424a52" />
                <Block at={[0, 0.7, -0.05]} size={[0.05, 0.05, 0.16]} color="#424a52" />
                <group ref={pendantSag}>
                  <mesh position-y={0.53}>
                    <cylinderGeometry args={[0.009, 0.009, 0.32, 8]} />
                    <meshStandardMaterial color="#252524" roughness={0.8} />
                  </mesh>
                  <mesh position-y={0.36}>
                    <cylinderGeometry args={[0.042, 0.048, 0.055, 16]} />
                    <meshStandardMaterial color="#dfd9ca" roughness={0.5} />
                  </mesh>
                  {active && (
                    <group position={[0, 0.35, 0]} rotation-z={Math.PI} scale={0.46}>
                      <CflLampModel run={coldRun} reducedMotion={reducedMotion} />
                    </group>
                  )}
                </group>
              </group>
            )}

            {holder.id === 'reinforced-table' && (
              <group>
                <mesh position-y={0.075}>
                  <cylinderGeometry args={[0.11, 0.13, 0.07, 22]} />
                  <meshStandardMaterial color="#b08b53" bumpMap={brassTexture()} bumpScale={0.004} metalness={0.72} roughness={0.3} />
                </mesh>
                <mesh position-y={0.145}>
                  <cylinderGeometry args={[0.078, 0.082, 0.07, 20]} />
                  <meshPhysicalMaterial
                    color="#e4dfd0"
                    bumpMap={plasterTexture(15)}
                    bumpScale={0.003}
                    roughness={0.45}
                    clearcoat={0.35}
                  />
                </mesh>
                {active && (
                  <group position={[0, 0.17, 0]} scale={0.48}>
                    <CflLampModel run={steadyRun} reducedMotion={reducedMotion} />
                    <pointLight ref={tableLight} position={[0, 0.6, 0]} intensity={1.15} distance={1.8} color="#fff1d5" />
                  </group>
                )}
              </group>
            )}
          </group>
        )
      })}
    </group>
  )
}

export function createEngineeringBlueprintTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 352
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#244b6e'
  ctx.fillRect(0, 0, 512, 352)
  ctx.strokeStyle = 'rgba(220,238,255,0.22)'
  ctx.lineWidth = 1
  for (let x = 32; x < 512; x += 32) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 352)
    ctx.stroke()
  }
  for (let y = 32; y < 352; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(512, y)
    ctx.stroke()
  }
  ctx.strokeStyle = '#e6f4ff'
  ctx.lineWidth = 2.5
  ctx.strokeRect(20, 20, 472, 312)
  ctx.beginPath()
  ctx.arc(165, 165, 72, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(165, 165, 36, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeRect(275, 110, 175, 110)
  ctx.fillStyle = '#f2f8ff'
  ctx.font = 'bold 18px monospace'
  ctx.fillText('TU/e 1986 · REINDERS THESIS', 36, 52)
  ctx.font = 'bold 15px monospace'
  ctx.fillStyle = '#ffd996'
  ctx.fillText('PL-LINE MACHINE PLAN ONLY', 36, 76)
  ctx.fillText('(NOT SL-18 FLOOR PLAN)', 36, 298)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

export function createAdoptionBoardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 340
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f5eedc'
  ctx.fillRect(0, 0, 512, 340)
  ctx.strokeStyle = '#6f5c43'
  ctx.lineWidth = 4
  ctx.strokeRect(6, 6, 500, 328)
  ctx.fillStyle = '#2d373d'
  ctx.font = 'bold 21px sans-serif'
  ctx.fillText('SL-18 ADOPTION & SHARE (1980–2001+)', 28, 42)
  ctx.font = '15px monospace'
  ctx.fillStyle = '#4e4132'
  ctx.fillText('1980: Press launch (Mar 28) · limited EU rollout', 28, 86)
  ctx.fillText('1985: Terneuzen warehouse · electronic SL*18', 28, 122)
  ctx.fillText('1991: 1% U.S. bulb sales volume (PNNL App. B)', 28, 158)
  ctx.fillText('1995: Spiral CFLs reach market', 28, 194)
  ctx.fillText('2001+: Promotion expands · overlaps LED era', 28, 230)
  ctx.fillStyle = '#b9823c'
  ctx.fillRect(28, 266, 22, 24)
  ctx.fillStyle = '#41697c'
  ctx.fillRect(28, 296, 310, 14)
  ctx.fillStyle = '#2d373d'
  ctx.font = '13px sans-serif'
  ctx.fillText('1991 U.S. volume share (1%) vs 2001+ growth', 62, 283)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}
