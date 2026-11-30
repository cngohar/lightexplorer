'use client'

/**
 * Station D — vacuum / lamp processing (§6D): hand pump, bell jar,
 * VÁKUUM gauge, plus the always-lit glassworking burner and the spare
 * glass tube rack that make the corner breathe.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { useWood, useMetal, useTiledWood, useJarGlass, WireBetween } from './shared'
import { dialTexture } from '../period-textures'

const { damp } = MathUtils

// ── Stage-08-only prop — the exhaust line ────────────────────

/**
 * ExhaustHose — visible ONLY while the manufacturing walk stands on the
 * exhaust stage: a rubber line from the lamp's exhaust tip arcing down
 * to the station's stopcock (so the pumping is finally visible END TO
 * END — the old stage flew the camera to the pump with no connection),
 * plus the fuse-seal ember that warms the glass tip once the in-bulb
 * motes have been drawn out. Same gating pattern as the 1879 trials
 * flame: unmounted outside its stage, so scene probes never see it.
 */
const EXHAUST_HOSE_POINTS: [number, number, number][] = [
  [0.0, 1.84, 0.0], // lamp exhaust tip
  [0.35, 1.7, 0.03],
  [1.0, 1.45, 0.0],
  [1.8, 1.15, -0.06],
  [2.54, 1.0, -0.135], // station stopcock
]

export function ExhaustHose() {
  const buildActive = useExplorer((s) => s.buildActive)
  const buildStep = useExplorer((s) => s.buildStep)
  const on = buildActive && buildStep === 7
  const hoseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2e2a26',
        roughness: 0.7,
        metalness: 0.1,
        transparent: true,
        opacity: 0,
      }),
    [],
  )
  const emberMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeSoftDiscTexture(),
        color: '#ff9a40',
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  )
  const inStep = useRef(0)
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    hoseMat.opacity = damp(hoseMat.opacity, 0.95, 4, dt)
    inStep.current = on ? inStep.current + dt : 0
    // the seal: after ~2 s of pumping the tip warms to fuse heat
    const fuse = Math.min(1, Math.max(0, (inStep.current - 2.0) / 1.6))
    emberMat.opacity = damp(emberMat.opacity, fuse * 0.85, 3, dt)
  })
  if (!on) return null
  return (
    <group>
      {EXHAUST_HOSE_POINTS.slice(0, -1).map((p, i) => (
        <WireBetween
          key={i}
          a={p}
          b={EXHAUST_HOSE_POINTS[i + 1]}
          radius={0.011}
          material={hoseMat}
        />
      ))}
      {/* fuse-seal ember at the tip */}
      <sprite position={[0, 1.875, 0]} material={emberMat} scale={0.14} />
    </group>
  )
}

// ── Station D — vacuum processing (§6D) ──────────────────────

/**
 * VacuumStation — rebuilt after the antique brass air-pump reference
 * photo: a HORIZONTAL brass barrel on a base board, a piston lever with
 * a turned wooden grip rocking over a ratchet arc, dome cap with finial,
 * stopcock, and the bell jar seated on the pump's take-off plate. The
 * whole station is laid out in BENCH-LOCAL coordinates inside the bench
 * transform, so nothing can hang over the edge (the old floating gauge,
 * the barrel-with-no-details pump and the off-bench burner are gone).
 */
export function VacuumStation() {
  const brass = useMetal('#b08d57', 0.88, 0.3)
  const brassDark = useMetal('#8a6a3a', 0.8, 0.42)
  const iron = useMetal('#3a352e', 0.65, 0.5)
  const glass = useJarGlass('#d8e2e4')
  const hose = useMetal('#2e2a26', 0.4, 0.7)
  const wood = useWood('#5f4426', 0.85, useTiledWood('#5f4426', '#3d2a16', 24, 1, 1))
  const vacuumRunning = useExplorer((s) => s.vacuumRunning)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const lever = useRef<THREE.Group>(null!)
  const needle = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    // the piston lever rocks over its ratchet arc while pumping
    if (lever.current) {
      const target = vacuumRunning ? Math.sin(clock.elapsedTime * 5.2) * 0.2 - 0.06 : -0.06
      lever.current.rotation.z = damp(lever.current.rotation.z, target, 10, dt)
    }
    if (needle.current) {
      needle.current.rotation.z = damp(
        needle.current.rotation.z,
        Math.PI * 0.75 - vacuumLevel * Math.PI * 1.4,
        4,
        dt,
      )
    }
  })

  return (
    <group position={[2.85, 0, -0.45]} rotation={[0, -0.35, 0]}>
      {/* ── the pump ── */}
      {/* wooden base board with chamfered ends */}
      <mesh position={[-0.52, 1.018, 0.02]} material={wood} castShadow>
        <boxGeometry args={[0.52, 0.028, 0.3]} />
      </mesh>
      {/* horizontal brass barrel */}
      <mesh position={[-0.62, 1.1, 0.02]} rotation={[0, 0, Math.PI / 2]} material={brass} castShadow>
        <cylinderGeometry args={[0.052, 0.052, 0.24, 20]} />
      </mesh>
      {[-0.7, -0.54].map((x, i) => (
        <mesh key={i} position={[x, 1.1, 0.02]} rotation={[0, 0, Math.PI / 2]} material={brassDark}>
          <torusGeometry args={[0.0535, 0.005, 8, 22]} />
        </mesh>
      ))}
      {/* rear dome cap + finial */}
      <mesh position={[-0.74, 1.1, 0.02]} rotation={[0, 0, Math.PI / 2]} material={brassDark}>
        <sphereGeometry args={[0.052, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      </mesh>
      <mesh position={[-0.782, 1.1, 0.02]} rotation={[0, 0, -Math.PI / 2]} material={brassDark}>
        <coneGeometry args={[0.011, 0.026, 12]} />
      </mesh>
      {/* front head + gland where the piston rod leaves the barrel */}
      <mesh position={[-0.5, 1.1, 0.02]} rotation={[0, 0, Math.PI / 2]} material={brassDark}>
        <cylinderGeometry args={[0.056, 0.056, 0.018, 20]} />
      </mesh>
      {/* ratchet arc the lever presses against */}
      <mesh position={[-0.42, 1.13, 0.02]} rotation={[0, 0, Math.PI * 0.62]} material={brassDark}>
        <torusGeometry args={[0.09, 0.006, 8, 20, Math.PI * 0.7]} />
      </mesh>
      {/* piston lever with turned wooden grip — rocks while pumping */}
      <group ref={lever} position={[-0.42, 1.13, 0.02]}>
        <mesh position={[-0.1, 0.075, 0]} rotation={[0, 0, 0.5]} material={brass} castShadow>
          <boxGeometry args={[0.21, 0.014, 0.018]} />
        </mesh>
        <mesh position={[-0.005, 0.128, 0]} rotation={[0, 0, -1.1]} material={brassDark}>
          <cylinderGeometry args={[0.006, 0.006, 0.05, 8]} />
        </mesh>
        <mesh position={[-0.028, 0.15, 0]} rotation={[0, 0, -1.1]} material={wood} castShadow>
          <cylinderGeometry args={[0.013, 0.011, 0.06, 10]} />
        </mesh>
        {/* piston rod down into the barrel gland */}
        <WireBetween a={[-0.03, 0.09, 0]} b={[-0.08, -0.016, 0]} radius={0.0045} material={brassDark} />
      </group>
      {/* stopcock between barrel and take-off plate (§6D valves) */}
      <mesh position={[-0.38, 1.05, 0.02]} material={brass} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.05, 12]} />
      </mesh>
      <mesh position={[-0.38, 1.078, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={brassDark}>
        <boxGeometry args={[0.048, 0.007, 0.007]} />
      </mesh>
      {/* take-off plate the bell jar seats on */}
      <mesh position={[-0.3, 1.028, 0.02]} material={brass} castShadow>
        <cylinderGeometry args={[0.105, 0.115, 0.016, 24]} />
      </mesh>
      {/* hose nipple + rubber tube to the bench-edge stopcock */}
      <mesh position={[-0.56, 1.045, 0.1]} rotation={[0.5, 0, 0]} material={brassDark}>
        <cylinderGeometry args={[0.009, 0.009, 0.03, 8]} />
      </mesh>
      <WireBetween a={[-0.56, 1.04, 0.115]} b={[-0.4, 1.005, 0.19]} radius={0.014} material={hose} />
      <WireBetween a={[-0.4, 1.005, 0.19]} b={[-0.26, 1.012, 0.21]} radius={0.014} material={hose} />
      {/* small stopcock the lamp glass line attaches to */}
      <group position={[-0.22, 1.028, 0.205]} rotation={[0, 0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={brass} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.042, 12]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={brassDark}>
          <cylinderGeometry args={[0.006, 0.006, 0.024, 8]} />
        </mesh>
        <mesh position={[0, 0.045, 0]} material={iron}>
          <boxGeometry args={[0.05, 0.006, 0.006]} />
        </mesh>
      </group>

      {/* ── bell jar on the take-off plate ── */}
      <mesh position={[-0.3, 1.06, 0.02]} material={brass} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 0.055, 14]} />
      </mesh>
      <mesh position={[-0.3, 1.178, 0.02]} material={glass} castShadow>
        <sphereGeometry args={[0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      <mesh position={[-0.3, 1.178, 0.02]} material={glass}>
        <cylinderGeometry args={[0.12, 0.12, 0.056, 24, 1, true]} />
      </mesh>
      {/* ground-glass flange — the vacuum seal */}
      <mesh position={[-0.3, 1.142, 0.02]} material={glass}>
        <cylinderGeometry args={[0.124, 0.122, 0.008, 24]} />
      </mesh>
      {/* knob fused on the dome — how a bell jar is lifted */}
      <mesh position={[-0.3, 1.305, 0.02]} material={glass}>
        <sphereGeometry args={[0.015, 12, 8]} />
      </mesh>
      <mesh position={[-0.3, 1.296, 0.02]} material={glass}>
        <cylinderGeometry args={[0.006, 0.01, 0.011, 10]} />
      </mesh>

      {/* ── vacuum gauge on its own brass stem (no more floating) ── */}
      <mesh position={[-0.06, 1.12, -0.1]} material={brassDark}>
        <cylinderGeometry args={[0.009, 0.011, 0.24, 10]} />
      </mesh>
      <mesh position={[-0.06, 1.255, -0.1]} rotation={[0.5, 0, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 18]} />
      </mesh>
      <group position={[-0.06, 1.273, -0.079]} rotation={[0.5, 0, 0]}>
        <mesh>
          <circleGeometry args={[0.043, 18]} />
          <meshStandardMaterial map={dialTexture('VÁKUUM')} roughness={0.7} />
        </mesh>
        <mesh ref={needle} position={[0, 0, 0.004]} rotation={[0, 0, Math.PI * 0.75]}>
          <planeGeometry args={[0.008, 0.036]} />
          <meshStandardMaterial color="#8a2a1a" roughness={0.6} />
        </mesh>
      </group>

      <GlassworkingBurner />
      <GlassTubeRack />
      <VacuumGauge />
    </group>
  )
}

/** Bourdon vacuum gauge on a turned wooden stand — the bench's own
 *  big, readable instrument. The face is calibrated in Hg mm: 760 =
 *  open air (red zone), sweeping down toward 0 = high vacuum (green).
 *  The needle damps with the pump progress and trembles faintly while
 *  the pump handle is working, like the real instrument's chatter. */
function makeBourdonFaceTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  // cream enamel face
  ctx.fillStyle = '#f3ecd8'
  ctx.beginPath()
  ctx.arc(128, 128, 126, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgba(120,90,40,${0.015 + Math.random() * 0.02})`
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
  }
  const cx = 128
  const cy = 128
  // value → canvas angle: 760 Hg mm at 135° (down-left), 0 at 405° (down-right)
  const aOf = (v: number) => ((135 + ((760 - v) / 760) * 270) * Math.PI) / 180
  const pt = (v: number, r: number) => [cx + Math.cos(aOf(v)) * r, cy + Math.sin(aOf(v)) * r]
  // colored zones: red 760–570 (open air), green 60–0 (vacuum reached)
  const arc = (v1: number, v2: number, r: number, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(cx, cy, r, aOf(v1), aOf(v2))
    ctx.stroke()
  }
  arc(760, 570, 108, '#a8432a')
  arc(60, 0, 108, '#4a7a52')
  // ticks: minor every 20, major every 100 with numerals
  ctx.strokeStyle = '#3b3226'
  ctx.fillStyle = '#3b3226'
  for (let v = 0; v <= 760; v += 20) {
    const major = v % 100 === 0
    const [x1, y1] = pt(v, 100)
    const [x2, y2] = pt(v, major ? 84 : 93)
    ctx.lineWidth = major ? 3 : 1.4
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    if (major) {
      const [tx, ty] = pt(v, 68)
      ctx.font = 'bold 15px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(v), tx, ty)
    }
  }
  // lettering
  ctx.fillStyle = '#3b3226'
  ctx.textAlign = 'center'
  ctx.font = 'bold 17px Georgia, serif'
  ctx.fillText('VÁKUUMMÉTER', cx, 66)
  ctx.font = 'italic 12px Georgia, serif'
  ctx.fillStyle = '#6a5a42'
  ctx.fillText('Hg millimeters', cx, 168)
  ctx.font = '10px Georgia, serif'
  ctx.fillText('J & H · BUDAPEST', cx, 200)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function VacuumGauge() {
  const wood = useWood('#5f4426', 0.8, useTiledWood('#5f4426', '#3d2a16', 31, 1, 1))
  const brass = useMetal('#b08d57', 0.9, 0.32)
  const face = useMemo(() => makeBourdonFaceTexture(), [])
  const needle = useRef<THREE.Group>(null!)
  // 760 Hg mm → +135° (left-down, red zone) … 0 Hg mm → −135° (right-down,
  // green zone) — a 270° clockwise sweep matching the printed scale.
  useFrame(({ clock }, rawDt) => {
    if (!needle.current) return
    const st = useExplorer.getState()
    const dt = Math.min(rawDt, 0.1)
    const target = Math.PI * 0.75 - st.vacuumLevel * Math.PI * 1.5
    const jitter = st.vacuumRunning ? Math.sin(clock.elapsedTime * 33) * 0.012 : 0
    needle.current.rotation.z = damp(needle.current.rotation.z, target + jitter, 4.5, dt)
  })
  return (
    <group position={[0.66, 1.02, 0.12]} rotation={[0, 0.42, 0]}>
      {/* turned pedestal: foot, column, collar */}
      <mesh position={[0, 0.011, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.022, 14]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.019, 0.026, 0.28, 10]} />
      </mesh>
      <mesh position={[0, 0.205, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.034, 0.034, 0.014, 10]} />
      </mesh>
      {/* brass case + bezel, face toward the bench front */}
      <group position={[0, 0.4, 0.012]} rotation={[-0.07, 0, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.155, 0.155, 0.05, 28]} />
        </mesh>
        <mesh position={[0, 0, 0.028]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
          <torusGeometry args={[0.148, 0.012, 10, 28]} />
        </mesh>
        <mesh position={[0, 0, 0.027]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.142, 28]} />
          <meshStandardMaterial map={face} roughness={0.55} />
        </mesh>
        <group ref={needle} position={[0, 0, 0.033]} rotation={[0, 0, Math.PI * 0.75]}>
          {/* blade + tail counterweight, pivot on the blade's center */}
          <mesh position={[0, 0.045, 0]}>
            <planeGeometry args={[0.012, 0.125]} />
            <meshStandardMaterial color="#8a2a1a" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.028, 0]}>
            <planeGeometry args={[0.018, 0.05]} />
            <meshStandardMaterial color="#3b3226" roughness={0.6} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.036]}>
          <cylinderGeometry args={[0.011, 0.011, 0.008, 10]} />
          <meshStandardMaterial color="#b08d57" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

/** Small gas burner for glass work — its flame is the corner's ambient
 *  life: a soft blue core with a warm outer tongue, always lit. Sits ON
 *  the bench with its own rubber gas tube to a bench-edge tap. */
function GlassworkingBurner() {
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const brassDark = useMetal('#8a6a3a', 0.8, 0.42)
  const iron = useMetal('#4a453e', 0.7, 0.5)
  const hose = useMetal('#2e2a26', 0.4, 0.7)
  const mid = useQualityAtLeast(1)
  const outer = useRef<THREE.Sprite>(null!)
  const core = useRef<THREE.Sprite>(null!)
  const light = useRef<THREE.PointLight>(null!)

  const outerTex = useMemo(() => makeSoftDiscTexture(), [])
  const outerMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: outerTex,
        color: '#ffb45e',
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [outerTex],
  )
  const coreMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: outerTex,
        color: '#a9c2ff',
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [outerTex],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const fl = motionPref.reduced
      ? 1
      : 1 + Math.sin(t * 11.4) * 0.14 + Math.sin(t * 23.1) * 0.07
    if (outer.current) {
      outer.current.scale.set(0.055 * fl, 0.1 * fl, 1)
    }
    if (core.current) {
      core.current.scale.set(0.03 * fl, 0.062 * fl, 1)
    }
    if (light.current) light.current.intensity = 0.28 * fl
  })

  return (
    <group position={[0.62, 0, 0.18]} rotation={[0, -0.5, 0]}>
      {/* burner body on a small iron foot */}
      <mesh position={[0, 1.03, 0]} material={iron} castShadow>
        <cylinderGeometry args={[0.05, 0.058, 0.02, 14]} />
      </mesh>
      <mesh position={[0, 1.07, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.014, 0.02, 0.09, 12]} />
      </mesh>
      {/* air collar around the stem */}
      <mesh position={[0, 1.062, 0]} material={brassDark}>
        <cylinderGeometry args={[0.018, 0.018, 0.02, 12]} />
      </mesh>
      <mesh position={[0, 1.122, 0]} material={brass}>
        <cylinderGeometry args={[0.02, 0.012, 0.016, 12]} />
      </mesh>
      {/* rubber gas tube to a tap on the bench edge */}
      <WireBetween a={[0, 1.035, 0.045]} b={[0.12, 1.0, 0.14]} radius={0.009} material={hose} />
      <group position={[0.16, 1.0, 0.17]} rotation={[0, 0.4, 0]}>
        <mesh material={brassDark} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.028, 10]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={iron}>
          <boxGeometry args={[0.034, 0.006, 0.006]} />
        </mesh>
      </group>
      {/* flame */}
      <sprite ref={outer} position={[0, 1.16, 0]} material={outerMat} />
      <sprite ref={core} position={[0, 1.152, 0]} material={coreMat} />
      {mid && (
        <pointLight
          ref={light}
          position={[0, 1.17, 0]}
          color="#ffb050"
          distance={0.9}
          decay={2}
          intensity={0.28}
        />
      )}
    </group>
  )
}

/** Rack of spare glass tubing — lamp making is glass working first.
 *  Bench-local: parallel to the bench edge, fully on the top. */
function GlassTubeRack() {
  const wood = useWood('#8a6a45', 0.85, useTiledWood('#8a6a45', '#5f4426', 15, 1, 1))
  const glass = useJarGlass('#dfe8ea')
  return (
    <group position={[0.24, 0, 0.32]} rotation={[0, 0, 0]}>
      {/* two low rails */}
      {[-0.05, 0.05].map((z, i) => (
        <mesh key={i} position={[0, 1.035, z]} material={wood} castShadow>
          <boxGeometry args={[0.3, 0.03, 0.024]} />
        </mesh>
      ))}
      <mesh position={[0, 1.02, 0]} material={wood}>
        <boxGeometry args={[0.3, 0.012, 0.14]} />
      </mesh>
      {/* spare tubes of different bore lying across */}
      {[
        [-0.07, 0.009],
        [0.0, 0.0065],
        [0.07, 0.008],
      ].map(([x, r], i) => (
        <mesh
          key={i}
          position={[x, 1.052 + i * 0.001, 0]}
          rotation={[Math.PI / 2, 0, (i - 1) * 0.06]}
          material={glass}
          castShadow
        >
          <cylinderGeometry args={[r, r, 0.24, 10]} />
        </mesh>
      ))}
    </group>
  )
}

