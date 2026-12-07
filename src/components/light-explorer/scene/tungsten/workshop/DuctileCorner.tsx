'use client'

// Later comparison exhibit. The swaging and drawing props illustrate the process.

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { InstancedMesh, MathUtils, Matrix4 } from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import { useQualityRank } from '@/lib/explorer-quality'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { motionPref } from '@/lib/motion-preference'
import { getSparkShardGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { useWood, useMetal, useJarGlass, CurvedWire, useTiledWood } from './shared'

const damp = MathUtils.damp
const smooth = (t: number) => t * t * (3 - 2 * t)
const SWAGE_SPARK_CAP = 10
const swageDummy = new Matrix4()
const swageSparks: BallisticBody[] = Array.from({ length: SWAGE_SPARK_CAP }, () => ({
  x: -0.42,
  y: 0.99,
  z: 0.05,
  vx: 0,
  vy: 0,
  vz: 0,
  bounces: 0,
}))

/** Helical wire (optionally with short straight leads at both ends). */
function helixGeometry(
  wireR: number,
  coilR: number,
  turns: number,
  height: number,
  lead = 0,
) {
  const pts: THREE.Vector3[] = []
  const n = Math.round(turns * 30)
  if (lead > 0) pts.push(new THREE.Vector3(coilR, -lead, 0))
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = t * turns * Math.PI * 2
    pts.push(new THREE.Vector3(Math.cos(a) * coilR, t * height, Math.sin(a) * coilR))
  }
  if (lead > 0) pts.push(new THREE.Vector3(-coilR, height + lead, 0))
  const curve = new THREE.CatmullRomCurve3(pts)
  return new THREE.TubeGeometry(curve, n + 6, wireR, 6, false)
}

/** Aged-paper plaque texture for the corner display (era-safe: the card
 *  is explicitly dated 1910 — a note from the future, like the story
 *  card says). */
function makePlaqueTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 320
  const x = c.getContext('2d')!
  x.fillStyle = '#f1e7cd'
  x.fillRect(0, 0, 512, 320)
  for (let i = 0; i < 110; i++) {
    x.fillStyle = `rgba(120,90,40,${0.02 + Math.random() * 0.03})`
    x.fillRect(Math.random() * 512, Math.random() * 320, 2, 2)
  }
  const ink = '#3b3226'
  x.strokeStyle = ink
  x.lineWidth = 4
  x.strokeRect(10, 10, 492, 300)
  x.lineWidth = 1.5
  x.strokeRect(18, 18, 476, 284)
  x.fillStyle = '#8a6a3a'
  x.font = 'bold 22px Georgia, serif'
  x.textAlign = 'center'
  x.fillText('THE NEXT CHAPTER', 256, 58)
  x.fillStyle = ink
  x.font = 'bold 64px Georgia, serif'
  x.fillText('1910–1912', 256, 128)
  x.font = 'bold 27px Georgia, serif'
  x.fillText('DUCTILE TUNGSTEN', 256, 172)
  x.fillStyle = '#6a5a42'
  x.font = '19px Georgia, serif'
  x.fillText('drawn wire — Coolidge, Schenectady', 256, 206)
  // small before/after sketch: straight brittle bar → coiled wire
  x.strokeStyle = ink
  x.lineWidth = 5
  x.beginPath()
  x.moveTo(96, 262)
  x.lineTo(168, 262)
  x.stroke()
  x.beginPath()
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 6
    const cx = 330 + Math.cos(a) * 26
    const cy = 262 + Math.sin(a) * 9 - (i / 60) * 0
    if (i === 0) x.moveTo(cx, cy)
    else x.lineTo(cx, cy)
  }
  x.lineWidth = 4.5
  x.stroke()
  x.fillStyle = '#8a6a3a'
  x.font = 'italic 15px Georgia, serif'
  x.fillText('snaps', 132, 288)
  x.fillText('bends — and coils', 330, 292)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export default function DuctileCorner() {
  const ductileStage = useExplorer((s) => s.ductileStage)
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const activeSparks = quality === 2 ? SWAGE_SPARK_CAP : quality === 1 ? 5 : 0

  // ── materials ──────────────────────────────────────────────
  const tableWood = useWood('#7a5a3a', 0.85, useTiledWood('#7a5a3a', '#543a20', 31, 2, 1))
  const woodDark = useWood('#5a4430', 0.9, useTiledWood('#5a4430', '#3c2a16', 32, 1, 1))
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const steel = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5a5d63',
        metalness: 0.85,
        roughness: 0.42,
        bumpMap: brushed,
        bumpScale: brushed ? 0.0022 : 0,
      }),
    [brushed],
  )
  const steelDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#42454b',
        metalness: 0.8,
        roughness: 0.5,
        bumpMap: brushed,
        bumpScale: brushed ? 0.0025 : 0,
      }),
    [brushed],
  )
  useEffect(() => () => {
    steel.dispose()
    steelDark.dispose()
  }, [steel, steelDark])
  const glass = useJarGlass('#e4edee')
  const paper = useWood('#efe6cc', 0.9)
  const plaqueTex = useMemo(() => makePlaqueTexture(), [])
  const plaqueMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.92 }),
    [plaqueTex],
  )

  // the demo sample — one rod whose scale + emissive carry stages 0–2
  const rodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6a6d72',
        roughness: 0.35,
        metalness: 0.9,
        emissive: new THREE.Color('#ff5a1e'),
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  )
  // coiled wire samples — glow with stage 3
  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8a8d94',
        roughness: 0.3,
        metalness: 0.9,
        emissive: new THREE.Color('#ffcf8a'),
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  )
  const wireMat = useMetal('#7a7d84', 0.9, 0.4)

  // ── geometry (built once) ──────────────────────────────────
  const tubeCoilGeo = useMemo(() => helixGeometry(0.0038, 0.014, 6, 0.07, 0.014), [])
  const mazdaHooks = useMemo(() => Array.from({ length: 11 }, (_, i): [number, number, number] => {
    const rotation = (i - 5) * Math.PI / 6
    return [Math.sin(rotation) * 0.025, i % 2 === 0 ? 0.129 : 0.063, Math.cos(rotation) * 0.025]
  }), [])
  const copper = useMetal('#a57655', 0.86, 0.4)

  // ── refs animated by the frame loop ────────────────────────
  const rodRef = useRef<THREE.Mesh>(null!)
  const dieRef = useRef<THREE.Group>(null!)
  const spoolRef = useRef<THREE.Group>(null!)
  const demoLightRef = useRef<THREE.PointLight>(null!)
  const bulbLightRef = useRef<THREE.PointLight>(null!)
  const hoverDotRef = useRef<THREE.Mesh>(null!)
  const swageSparksRef = useRef<InstancedMesh>(null)
  const swageBurst = useRef(0)

  const launchSwageSparks = (intensity = 1) => {
    if (activeSparks <= 0 || motionPref.reduced) return
    swageBurst.current = 0.85
    for (let i = 0; i < activeSparks; i++) {
      const a = (i / activeSparks) * Math.PI * 2 + i * 0.7
      const speed = (0.28 + ((i * 5) % 4) * 0.08) * intensity
      swageSparks[i].x = -0.42 + Math.cos(a) * 0.015
      swageSparks[i].y = 0.992
      swageSparks[i].z = 0.05 + Math.sin(a) * 0.015
      swageSparks[i].vx = Math.cos(a) * speed
      swageSparks[i].vy = 0.35 + ((i * 3) % 4) * 0.11
      swageSparks[i].vz = Math.sin(a) * speed
      swageSparks[i].bounces = 0
    }
  }

  // demo state
  const enterT = useRef(99) // seconds since the stage became 1 (die walk)
  const tapFired = useRef<[boolean, boolean]>([false, false])
  const heat = useRef(0)
  const rodYZ = useRef(1)
  const rodX = useRef(1)
  const spoolVel = useRef(0)
  const glow = useRef(0)
  const prevStage = useRef(0)
  const pendTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  const [hover, setHover] = useState(false)

  const stage = ductileStage

  // stage-change bookkeeping: reset the die timeline, fire the stage
  // sounds (wire ting on 2, switch on/off around the lit lamp)
  useEffect(() => {
    enterT.current = 0
    tapFired.current = [false, false]
    if (stage === 2) {
      const t = setTimeout(() => leAudio.sealTing(), 1100)
      pendTimers.current.push(t)
    }
    if (stage === 3 && prevStage.current !== 3) leAudio.switchClick(true)
    if (stage !== 3 && prevStage.current === 3) leAudio.switchClick(false)
    prevStage.current = stage
  }, [stage])
  useEffect(
    () => () => {
      pendTimers.current.forEach(clearTimeout)
      pendTimers.current = []
    },
    [],
  )

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    enterT.current += dt
    const t1 = enterT.current
    const reduced = motionPref.reduced

    // ── die timeline (stage 1 only, forward) ────────────────
    // rest: on its stand behind the dish · work: above the dish
    const dieX = -0.42
    let dieZ = -0.15
    let dieY = 1.002
    if (stage === 1 && !reduced && t1 < 1.85) {
      if (t1 < 0.5) {
        const k = smooth(t1 / 0.5)
        dieZ = -0.15 + (0.05 - -0.15) * k
        dieY = 1.002 + Math.sin(k * Math.PI) * 0.07 + (1.062 - 1.002) * k
      } else if (t1 < 0.8) {
        dieZ = 0.06
        dieY = 1.062 - smooth((t1 - 0.5) / 0.3) * 0.055
        if (!tapFired.current[0] && t1 > 0.72) {
          tapFired.current[0] = true
          leAudio.buildTick()
          launchSwageSparks(1)
        }
      } else if (t1 < 0.95) {
        dieZ = 0.06
        dieY = 1.007 + smooth((t1 - 0.8) / 0.15) * 0.055
      } else if (t1 < 1.25) {
        dieZ = 0.06
        dieY = 1.062 - smooth((t1 - 0.95) / 0.3) * 0.055
        if (!tapFired.current[1] && t1 > 1.17) {
          tapFired.current[1] = true
          leAudio.buildTick()
          launchSwageSparks(1.15)
        }
      } else if (t1 < 1.4) {
        dieZ = 0.06
        dieY = 1.007 + smooth((t1 - 1.25) / 0.15) * 0.055
      } else {
        const k = smooth((t1 - 1.4) / 0.45)
        dieZ = 0.06 + (-0.155 - 0.06) * k
        dieY = 1.007 + Math.sin(k * Math.PI) * 0.07 + (1.002 - 1.007) * k
      }
    }

    // ── targets per stage ───────────────────────────────────
    // heat: flare while swaging, ember afterwards, cold when drawn
    let heatTarget = 0
    if (stage === 1) {
      heatTarget = t1 < 0.6 ? 1.5 * smooth(t1 / 0.6) : t1 < 1.5 ? 1.5 : 0.32
      if (reduced) heatTarget = 0.9
    }
    const yzTarget = stage === 0 ? 1 : stage === 1 ? 0.72 : 0.26
    const xTarget = stage >= 2 ? 1.3 : 1

    heat.current = damp(heat.current, heatTarget, 3.2, dt)
    rodYZ.current = damp(rodYZ.current, yzTarget, stage === 2 ? 2.4 : 3.2, dt)
    rodX.current = damp(rodX.current, xTarget, 2.6, dt)

    if (rodRef.current) {
      rodRef.current.scale.set(rodX.current, rodYZ.current, rodYZ.current)
      // flicker while hot — a working heat never sits still
      const flick = heat.current > 0.4 && !reduced ? Math.sin(clock.elapsedTime * 21) * 0.08 : 0
      rodMat.emissiveIntensity = Math.max(0, heat.current + flick)
    }
    if (dieRef.current) {
      dieRef.current.position.x = damp(dieRef.current.position.x, dieX, 10, dt)
      dieRef.current.position.y = damp(dieRef.current.position.y, dieY, 10, dt)
      dieRef.current.position.z = damp(dieRef.current.position.z, dieZ, 10, dt)
    }
    if (demoLightRef.current) {
      demoLightRef.current.intensity = damp(
        demoLightRef.current.intensity,
        heat.current * 0.5,
        3.2,
        dt,
      )
      demoLightRef.current.visible = demoLightRef.current.intensity > 0.015
    }

    // ── spool: winds during stage 2, coasts to a stop ───────
    spoolVel.current = damp(spoolVel.current, stage === 2 && !reduced ? 2.6 : 0, 1.8, dt)
    if (spoolRef.current && spoolVel.current > 0.001) {
      spoolRef.current.rotation.y += spoolVel.current * dt
    }

    // ── stage 3: the demonstration lamp lights ──────────────
    glow.current = damp(glow.current, stage === 3 ? 1 : 0, 2.4, dt)
    const g = glow.current
    if (g > 0.001) {
      glowMat.emissiveIntensity = g * 2.3
    } else if (glowMat.emissiveIntensity !== 0) {
      glowMat.emissiveIntensity = 0
    }
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = g * (1.05 + Math.sin(clock.elapsedTime * 13) * 0.04)
      bulbLightRef.current.visible = g > 0.015
    }

    // ── ballistic 3D swaging scale sparks rebounding off the brass dish ──
    if (swageSparksRef.current) {
      if (swageBurst.current <= 0.01 || activeSparks === 0 || reduced) {
        swageSparksRef.current.count = 0
      } else {
        swageBurst.current = Math.max(0, swageBurst.current - dt)
        swageSparksRef.current.count = activeSparks
        const life = swageBurst.current / 0.85
        for (let i = 0; i < activeSparks; i++) {
          const b = swageSparks[i]
          stepBallisticBody(b, dt, { gravity: 3.4, drag: 1.6, floorY: 0.968, restitution: 0.42, maxBounces: 2 })
          const sc = 0.0024 * life
          swageDummy.makeScale(sc, sc * 1.4, sc)
          swageDummy.setPosition(b.x, b.y, b.z)
          swageSparksRef.current.setMatrixAt(i, swageDummy)
        }
        swageSparksRef.current.instanceMatrix.needsUpdate = true
      }
    }

    // ── idle micro-life: the hover marker bobs gently ──
    if (hoverDotRef.current) {
      hoverDotRef.current.position.y = 1.62 + Math.sin(clock.elapsedTime * 2.2) * 0.008
      hoverDotRef.current.visible = hover
    }
  })

  // ── interaction ────────────────────────────────────────────
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useExplorer.getState()
    if (!st.entered || st.buildActive) return
    st.hideHint()
    st.setBenchFocus(2)
    st.setDuctileOpen(true)
  }
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(true)
    setSceneCursor(e, 'pointer')
  }
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    setHover(false)
    setSceneCursor(e, 'grab')
  }

  return (
    <group position={[-4.64, 0, 1.55]} rotation={[0, Math.PI / 2, 0]}>
      {/* ── display table ── */}
      <mesh position={[0, 0.928, 0]} material={tableWood} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.045, 0.52]} />
      </mesh>
      {/* apron */}
      <mesh position={[0, 0.885, 0.215]} material={woodDark} castShadow>
        <boxGeometry args={[1.24, 0.05, 0.02]} />
      </mesh>
      {(
        [
          [-0.58, 0.2],
          [0.58, 0.2],
          [-0.58, -0.2],
          [0.58, -0.2],
        ] as const
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.45, z]} material={woodDark} castShadow>
          <boxGeometry args={[0.05, 0.9, 0.05]} />
        </mesh>
      ))}

      {/* ── plaque, leaning against the wall edge ── */}
      <group position={[0, 1.27, -0.19]} rotation={[-0.09, 0, 0]}>
        <mesh material={woodDark} castShadow>
          <boxGeometry args={[0.78, 0.5, 0.024]} />
        </mesh>
        <mesh position={[0, 0, 0.014]} material={plaqueMat}>
          <planeGeometry args={[0.72, 0.45]} />
        </mesh>
      </group>

      {/* ── note card lying on the table (the plaque's margin note) ── */}
      <group position={[-0.06, 0.954, 0.17]} rotation={[0, -0.28, 0.04]}>
        <mesh material={paper} castShadow receiveShadow>
          <boxGeometry args={[0.085, 0.003, 0.115]} />
        </mesh>
        {/* two faint written lines (thin dark strips) */}
        <mesh position={[-0.012, 0.0022, 0.015]} material={steelDark}>
          <boxGeometry args={[0.055, 0.0006, 0.004]} />
        </mesh>
        <mesh position={[-0.006, 0.0022, 0.03]} material={steelDark}>
          <boxGeometry args={[0.04, 0.0006, 0.004]} />
        </mesh>
      </group>

      {/* ── drawplate lying flat beside the dish — graduated holes up ── */}
      <group position={[-0.13, 0.9555, 0.14]} rotation={[0, 0.5, 0]}>
        <mesh material={steelDark} castShadow>
          <boxGeometry args={[0.095, 0.006, 0.05]} />
        </mesh>
        {[-0.03, 0, 0.03].map((x, i) => (
          <mesh key={i} position={[x, 0.0035, 0]} material={steel}>
            <cylinderGeometry args={[0.006 - i * 0.0012, 0.006 - i * 0.0012, 0.002, 8]} />
          </mesh>
        ))}
      </group>

      {/* ── sample dish + the demo rod (stages 0–2) ── */}
      <mesh position={[-0.42, 0.961, 0.05]} material={brass} castShadow>
        <cylinderGeometry args={[0.058, 0.05, 0.014, 18]} />
      </mesh>
      <mesh
        ref={rodRef}
        position={[-0.42, 0.9835, 0.05]}
        rotation={[0, 0, Math.PI / 2]}
        material={rodMat}
        castShadow
      >
        <cylinderGeometry args={[0.0155, 0.0155, 0.075, 12]} />
      </mesh>

      {/* ── swaging die on its stand (walks to the dish in stage 1) ── */}
      <mesh position={[-0.42, 0.959, -0.15]} material={steelDark} castShadow>
        <boxGeometry args={[0.07, 0.012, 0.07]} />
      </mesh>
      <group ref={dieRef} position={[-0.42, 0.99, -0.15]}>
        <mesh material={steel} castShadow>
          <boxGeometry args={[0.042, 0.05, 0.042]} />
        </mesh>
        {/* die hole through the block — axis along X so it reads as the
            die the rod actually slides through (the rod lies along X) */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={steelDark}>
          <cylinderGeometry args={[0.008, 0.008, 0.046, 10]} />
        </mesh>
      </group>

      {/* ── wire spool — winds during stage 2 ── */}
      <group position={[-0.1, 1.005, 0.06]}>
        <group ref={spoolRef}>
          <mesh material={woodDark} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.085, 12]} />
          </mesh>
          <mesh position={[0, 0.046, 0]} material={tableWood} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.008, 18]} />
          </mesh>
          <mesh position={[0, -0.046, 0]} material={tableWood} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.008, 18]} />
          </mesh>
          {/* wound wire */}
          <mesh position={[0, 0.012, 0]} material={wireMat} castShadow>
            <cylinderGeometry args={[0.027, 0.027, 0.03, 14]} />
          </mesh>
          <mesh position={[0, -0.014, 0]} material={wireMat} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.024, 14]} />
          </mesh>
        </group>
      </group>
      {/* lead-off wire from spool to the dish */}
      <CurvedWire
        points={[
          [-0.1, 1.05, 0.09],
          [-0.24, 1.06, 0.1],
          [-0.36, 1.0, 0.075],
          [-0.41, 0.995, 0.055],
        ]}
        radius={0.0022}
        material={wireMat}
      />

      {/* ── coiled-wire sample under glass — "what it becomes" ── */}
      <group position={[0.18, 1.0, 0.13]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.032, 0.036, 0.01, 16]} />
        </mesh>
        <mesh position={[0, 0.062, 0]} material={glass}>
          <cylinderGeometry args={[0.026, 0.026, 0.1, 14, 1, true]} />
        </mesh>
        <mesh position={[0, 0.114, 0]} material={glass}>
          <sphereGeometry args={[0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 0.062, 0]} material={brass}>
          <cylinderGeometry args={[0.024, 0.024, 0.006, 12]} />
        </mesh>
        <mesh position={[0, 0.119, 0]} material={brass}>
          <sphereGeometry args={[0.007, 8, 8]} />
        </mesh>
        <mesh geometry={tubeCoilGeo} position={[0, 0.026, 0]} material={glowMat} />
      </group>

      {/* The Mazda B study uses six upper and five lower supports. */}
      <group name="Mazda B study · c. 1911" position={[0.42, 0.98, 0.02]} scale={1.4}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.042, 0.048, 0.012, 16]} />
        </mesh>
        <mesh position={[0, 0.026, 0]} material={brass} castShadow>
          <cylinderGeometry args={[0.008, 0.012, 0.03, 10]} />
        </mesh>
        {/* mini envelope */}
        <mesh position={[0, 0.098, 0]} material={glass} scale={[1, 1.6, 1]}>
          <sphereGeometry args={[0.038, 16, 14]} />
        </mesh>
        <mesh position={[0, 0.036, 0]} material={brass}>
          <cylinderGeometry args={[0.012, 0.014, 0.018, 12]} />
        </mesh>
        <CurvedWire points={[[-0.007, 0.044, 0], ...mazdaHooks, [0.007, 0.044, 0]]} radius={0.0014} material={glowMat} />
        {mazdaHooks.map((hook, i) => <CurvedWire key={i} points={[[0, i % 2 === 0 ? 0.123 : 0.068, 0], hook]}
          radius={0.0019} material={copper} />)}
      </group>

      {/* the demonstration lamp's own light — parked when dark */}
      <pointLight
        ref={bulbLightRef}
        position={[0.45, 1.14, 0.02]}
        color="#ffb066"
        distance={2.6}
        decay={1.8}
        intensity={0}
        visible={false}
      />
      {/* swaging heat light over the dish — parked when cold */}
      <pointLight
        ref={demoLightRef}
        position={[-0.42, 1.12, 0.05]}
        color="#ff7a30"
        distance={1.4}
        decay={2}
        intensity={0}
        visible={false}
      />

      {/* ── generous invisible hit zone over the whole display ── */}
      <mesh
        position={[0, 1.28, 0]}
        onPointerDown={onDown}
        onPointerOver={onOver}
        onPointerOut={onOut}
      >
        <boxGeometry args={[1.32, 0.86, 0.62]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* ballistic 3D swaging sparks when hammer/die impacts tungsten */}
      <instancedMesh ref={swageSparksRef} args={[sparkGeo, undefined, SWAGE_SPARK_CAP]} count={0} frustumCulled={false}>
        <meshBasicMaterial color="#ffa648" toneMapped={false} />
      </instancedMesh>

      {/* hover marker (BrittleSample's language) */}
      <mesh ref={hoverDotRef} position={[0, 1.62, 0]} visible={false}>
        <sphereGeometry args={[0.006, 8, 8]} />
        <meshBasicMaterial color="#c98a2e" transparent opacity={0.7} />
      </mesh>
    </group>
  )
}
