'use client'

/**
 * Atmosphere props — the small truths of a working lab: spare lamps,
 * stool, hanging work lamp, wall clock, tool board, pocket watch,
 * chalkboard, fire bucket, matchbox, wire clippings, ink well,
 * spare-filament vial and the dust motes.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { useExplorer } from '@/lib/explorer-store'
import { useWood, useMetal, useTiledWood, useJarGlass, CurvedWire } from './shared'

const { damp } = MathUtils

/** Spare finished lamps in a crate + one lying on the bench — a lamp
 *  workshop always has test lamps waiting (§6E "test lamps"). */
export function SpareLamps() {
  const wood = useWood('#8a6a45', 0.85, useTiledWood('#8a6a45', '#5f4426', 18, 1, 1))
  const woodDark = useWood('#6a4a2a', 0.9, useTiledWood('#6a4a2a', '#46301a', 19, 1, 1))
  const envelope = useJarGlass('#e4edee')
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const tip = useMetal('#c9a24a', 0.95, 0.3)

  // mini straight-sided envelope — same silhouette as the hero lamp
  const envGeo = useMemo(() => {
    const profile: [number, number][] = [
      [0, 0],
      [0.012, 0.002],
      [0.017, 0.01],
      [0.02, 0.03],
      [0.021, 0.062],
      [0.021, 0.082],
      [0.019, 0.098],
      [0.012, 0.108],
      [0.004, 0.113],
      [0, 0.115],
    ]
    return new THREE.LatheGeometry(
      profile.map(([r, y]) => new THREE.Vector2(r, y)),
      24,
    )
  }, [])

  const spareBase = (key: string) => (
    <group key={key}>
      <mesh geometry={envGeo} material={envelope} castShadow />
      <mesh position={[0, -0.032, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.017, 0.018, 0.028, 14]} />
      </mesh>
      {[-0.026, -0.035, -0.044].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
          <torusGeometry args={[0.0178, 0.0022, 6, 18]} />
        </mesh>
      ))}
      <mesh position={[0, -0.052, 0]} material={tip}>
        <sphereGeometry args={[0.007, 8, 8]} />
      </mesh>
    </group>
  )

  return (
    <group>
      {/* crate on the test-bench rear corner */}
      <group position={[-1.12, 0, 0.14]}>
        <mesh position={[0, 1.045, 0]} material={wood} castShadow>
          <boxGeometry args={[0.26, 0.075, 0.2]} />
        </mesh>
        {/* crate rails */}
        {[-0.128, 0.128].map((x, i) => (
          <mesh key={i} position={[x, 1.085, 0]} material={woodDark}>
            <boxGeometry args={[0.014, 0.045, 0.2]} />
          </mesh>
        ))}
        {[-0.098, 0.098].map((z, i) => (
          <mesh key={i} position={[0, 1.085, z]} material={woodDark}>
            <boxGeometry args={[0.26, 0.045, 0.012]} />
          </mesh>
        ))}
        {/* two spares standing in the crate */}
        {[-0.05, 0.045].map((x, i) => (
          <group
            key={i}
            position={[x, 1.146, i * 0.03 - 0.015]}
            rotation={[0.06, 0, -i * 0.05]}
          >
            {spareBase(`crate-${i}`)}
          </group>
        ))}
      </group>
      {/* one finished lamp lying on the bench, waiting its turn */}
      <group position={[-0.86, 1.068, 0.68]} rotation={[0, 1.35, Math.PI / 2 - 0.04]}>
        {spareBase('lying')}
      </group>
    </group>
  )
}

/** Simple turned stool — someone works here. */
export function Stool() {
  const seat = useWood('#9a734a', 0.75, useTiledWood('#9a734a', '#6a4c2c', 20, 1, 1))
  const leg = useWood('#7a5a3a', 0.85, useTiledWood('#7a5a3a', '#543a20', 21, 1, 2))
  return (
    <group position={[-0.35, 0, 1.32]}>
      <mesh position={[0, 0.56, 0]} material={seat} castShadow>
        <cylinderGeometry args={[0.17, 0.15, 0.05, 20]} />
      </mesh>
      {[
        [0.1, 0.1],
        [-0.11, 0.07],
        [0, -0.13],
      ].map(([x, z], i) => (
        <mesh
          key={i}
          position={[x * 1.35, 0.28, z * 1.35]}
          rotation={[z * 1.1, 0, -x * 1.1]}
          material={leg}
          castShadow
        >
          <cylinderGeometry args={[0.024, 0.018, 0.56, 10]} />
        </mesh>
      ))}
    </group>
  )
}

// ── Atmosphere props — the small truths of a working lab ─────

/** Hanging work lamp over the test bench — a green-enamel cone shade
 *  on a cloth cord from the ceiling beam, swaying almost imperceptibly.
 *  The bulb is emissive-only: no extra light in the fragment budget. */
export function HangingWorkLamp() {
  const shade = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2e4a3a',
        metalness: 0.5,
        roughness: 0.5,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const cord = useMetal('#3a332c', 0.4, 0.7)
  const bulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f5e2b8',
        emissive: new THREE.Color('#ffcf8a'),
        emissiveIntensity: 0.85,
        roughness: 0.4,
      }),
    [],
  )
  const sway = useRef<THREE.Group>(null!)
  useFrame(({ clock }, rawDt) => {
    const t = clock.elapsedTime
    if (sway.current && !motionPref.reduced) {
      sway.current.rotation.z = Math.sin(t * 0.55) * 0.016
      sway.current.rotation.x = Math.sin(t * 0.4 + 1.1) * 0.011
    }
    // At night the work lamp is the room's worker light — burn brighter.
    const night = useExplorer.getState().nightMode
    bulbMat.emissiveIntensity = damp(bulbMat.emissiveIntensity, night ? 2.1 : 0.85, 2.2, Math.min(rawDt, 0.1))
  })
  return (
    <group position={[-0.65, 0, 0.35]}>
      {/* the sway PIVOTS at the cord's ceiling anchor (y 5.56), not at
          the floor — a real pendulum: the shade swings, the anchor stays */}
      <group ref={sway} position={[0, 5.56, 0]}>
      <group position={[0, -5.56, 0]}>
      {/* cloth cord climbing to unseen ceiling joists high above (the
          room is an open diorama — a visible ceiling would block the
          top-down bench inspections, so the cord simply runs up out of
          casual view instead of ending in mid-air) */}
      <mesh position={[0, 4.35, 0]} material={cord}>
        <cylinderGeometry args={[0.006, 0.006, 2.42, 6]} />
      </mesh>
      <mesh position={[0, 3.16, 0]} material={cord}>
        <cylinderGeometry args={[0.016, 0.02, 0.07, 10]} />
      </mesh>
      {/* enamel cone shade */}
      <mesh position={[0, 3.05, 0]} material={shade} castShadow>
        <cylinderGeometry args={[0.19, 0.055, 0.14, 24, 1, true]} />
      </mesh>
      <mesh position={[0, 3.12, 0]} material={shade}>
        <sphereGeometry args={[0.056, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* warm bulb peeking below the shade */}
      <mesh position={[0, 2.99, 0]} material={bulbMat}>
        <sphereGeometry args={[0.028, 12, 10]} />
      </mesh>
      </group>
      </group>
    </group>
  )
}

/** Wall clock — every period workshop ran on one. Painted face, brass
 *  bezel, blued hands frozen a little past four (Budapest, closing time). */
export function WallClock() {
  const caseMat = useWood('#5a3f24', 0.7, useTiledWood('#5a3f24', '#3a2814', 23, 1, 1))
  const bezel = useMetal('#b08d57', 0.85, 0.35)
  const face = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!
    x.fillStyle = '#f3ecd8'
    x.beginPath()
    x.arc(128, 128, 126, 0, Math.PI * 2)
    x.fill()
    // minute ring
    x.strokeStyle = '#3b3226'
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2
      const long = i % 5 === 0
      x.lineWidth = long ? 4 : 1.5
      x.beginPath()
      x.moveTo(128 + Math.cos(a) * (long ? 100 : 108), 128 + Math.sin(a) * (long ? 100 : 108))
      x.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116)
      x.stroke()
    }
    x.fillStyle = '#3b3226'
    x.font = 'bold 30px Georgia, serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    ;['XII', 'III', 'VI', 'IX'].forEach((n, i) => {
      const a = (i / 4) * Math.PI * 2 - Math.PI / 2
      x.fillText(n, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80)
    })
    x.font = 'italic 13px Georgia, serif'
    x.fillText('BUDAPEST', 128, 166)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [])
  // 16:23 — hour hand past the IV, minute hand low-right
  const hourA = -((4 + 23 / 60) / 12) * Math.PI * 2
  const minA = -(23 / 60) * Math.PI * 2
  return (
    <group position={[4.96, 2.45, -1.5]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh material={caseMat} castShadow>
        <cylinderGeometry args={[0.155, 0.14, 0.055, 24]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={bezel}>
        <torusGeometry args={[0.148, 0.011, 10, 28]} />
      </mesh>
      <mesh position={[0, 0, 0.031]}>
        <circleGeometry args={[0.142, 28]} />
        <meshStandardMaterial map={face} roughness={0.85} />
      </mesh>
      {/* blued hands */}
      <group rotation={[0, 0, hourA]}>
        <mesh position={[0, 0.036, 0.037]}>
          <boxGeometry args={[0.011, 0.072, 0.003]} />
          <meshStandardMaterial color="#20303e" roughness={0.5} />
        </mesh>
      </group>
      <group rotation={[0, 0, minA]}>
        <mesh position={[0, 0.052, 0.038]}>
          <boxGeometry args={[0.008, 0.104, 0.003]} />
          <meshStandardMaterial color="#20303e" roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.04]} material={bezel}>
        <sphereGeometry args={[0.009, 10, 8]} />
      </mesh>
    </group>
  )
}

/** Tool board left of the reconstruction card — pliers and a
 *  screwdriver on hooks. Silhouette-first: the shapes must read from
 *  across the room, exactly as a working board would. */
export function ToolBoard() {
  const board = useWood('#8a6a45', 0.85, useTiledWood('#8a6a45', '#5f4426', 24, 1, 1))
  const iron = useMetal('#4a453e', 0.75, 0.45)
  const handle = useWood('#8a3a2a', 0.7)
  const wood2 = useWood('#b09060', 0.75)
  return (
    <group position={[-3.75, 2.3, -3.29]}>
      <mesh material={board} castShadow>
        <boxGeometry args={[0.92, 0.64, 0.028]} />
      </mesh>
      {/* pliers — two crossed jaws with red-dipped grips */}
      <group position={[-0.2, 0.08, 0.03]}>
        {[0.32, -0.32].map((s, i) => (
          <group key={i} rotation={[0, 0, s]}>
            <mesh position={[0, 0.05, 0]} material={iron}>
              <boxGeometry args={[0.016, 0.15, 0.012]} />
            </mesh>
            <mesh position={[0, -0.06, 0]} material={handle}>
              <boxGeometry args={[0.02, 0.1, 0.014]} />
            </mesh>
          </group>
        ))}
        <mesh material={iron}>
          <cylinderGeometry args={[0.008, 0.008, 0.02, 8]} />
        </mesh>
      </group>
      {/* screwdriver — wooden handle, steel shaft, hanging tip-down */}
      <group position={[0.16, 0.02, 0.03]} rotation={[0, 0, -0.08]}>
        <mesh position={[0, 0.13, 0]} material={wood2}>
          <cylinderGeometry args={[0.018, 0.022, 0.1, 10]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} material={iron}>
          <cylinderGeometry args={[0.005, 0.005, 0.12, 8]} />
        </mesh>
        <mesh position={[0, -0.045, 0]} material={iron}>
          <boxGeometry args={[0.016, 0.014, 0.006]} />
        </mesh>
      </group>
      {/* hooks */}
      {[-0.2, 0.16].map((hx, i) => (
        <mesh key={i} position={[hx, 0.28, 0.03]} material={iron}>
          <torusGeometry args={[0.012, 0.003, 6, 12, Math.PI]} />
        </mesh>
      ))}
    </group>
  )
}

/** Pocket watch on a turned stand, front-left of the test bench —
 *  Just & Hanaman's real race was against TIME (whose filament burned
 *  longest), so the bench that tested filaments carries the instrument
 *  that measured it. Brass case, cream dial, blued hands at 16:23. */
export function TimingWatch() {
  const brass = useMetal('#b08d57', 0.9, 0.3)
  const brassDark = useMetal('#8a6a34', 0.85, 0.4)
  const stand = useWood('#5a3f24', 0.7, useTiledWood('#5a3f24', '#3a2814', 26, 1, 1))
  const dialMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f3ecd8', roughness: 0.85 }),
    [],
  )
  const blued = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#20303e', roughness: 0.5 }),
    [],
  )
  return (
    <group position={[0.45, 0, 0.83]} rotation={[0, -0.4, 0]}>
      {/* turned stand: base disc, stem, tilted cradle */}
      <mesh position={[0, 1.014, 0]} material={stand} castShadow>
        <cylinderGeometry args={[0.052, 0.06, 0.016, 14]} />
      </mesh>
      <mesh position={[0, 1.045, 0]} material={stand} castShadow>
        <cylinderGeometry args={[0.009, 0.014, 0.06, 8]} />
      </mesh>
      {/* watch body tilted back into the cradle */}
      <group position={[0, 1.105, 0.006]} rotation={[-0.42, 0, 0]}>
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 0.011, 22]} />
        </mesh>
        <mesh position={[0, 0, 0.0065]} material={dialMat}>
          <cylinderGeometry args={[0.03, 0.03, 0.002, 22]} />
        </mesh>
        {/* blued hands frozen with the workshop clock (16:23) */}
        <group rotation={[0, 0, -((4 + 23 / 60) / 12) * Math.PI * 2]}>
          <mesh position={[0.011, 0, 0.0085]} material={blued}>
            <boxGeometry args={[0.022, 0.0035, 0.001]} />
          </mesh>
        </group>
        <group rotation={[0, 0, -(23 / 60) * Math.PI * 2]}>
          <mesh position={[0, 0.013, 0.0085]} material={blued}>
            <boxGeometry args={[0.003, 0.026, 0.001]} />
          </mesh>
        </group>
        {/* crown + bow */}
        <mesh position={[0, -0.041, 0]} material={brassDark}>
          <cylinderGeometry args={[0.006, 0.006, 0.008, 10]} />
        </mesh>
        <mesh position={[0, -0.052, 0]} material={brassDark}>
          <torusGeometry args={[0.006, 0.0016, 6, 12]} />
        </mesh>
      </group>
    </group>
  )
}

/** Slate chalkboard on the back wall — the working numbers of the
 *  sintering experiments, chalked up in Hungarian and left half-smudged.
 *  The wooden ledge carries a chalk stick and a felt eraser. */
export function SlateBoard() {
  const frame = useWood('#4a3524', 0.8, useTiledWood('#4a3524', '#2e2013', 27, 1, 1))
  const chalk = useWood('#e8e6df', 0.9)
  const eraserFelt = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4a4540', roughness: 1 }),
    [],
  )
  const face = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 372
    const x = c.getContext('2d')!
    // slate with faint cloudy streaks
    x.fillStyle = '#39424a'
    x.fillRect(0, 0, c.width, c.height)
    for (let i = 0; i < 26; i++) {
      x.fillStyle = `rgba(${210 + ((i * 37) % 30)},${214 + ((i * 53) % 26)},${208 + ((i * 71) % 24)},0.028)`
      const sx = (i * 197) % c.width
      x.fillRect(sx, (i * 83) % c.height, 60 + ((i * 31) % 90), 5 + ((i * 13) % 16))
    }
    // wiped smudge arcs (the board is reused, never fully clean)
    x.strokeStyle = 'rgba(235,235,228,0.09)'
    x.lineWidth = 26
    for (let i = 0; i < 3; i++) {
      x.beginPath()
      x.arc(140 + i * 120, 120 + ((i * 90) % 150), 60 + i * 14, 0.4, 2.4)
      x.stroke()
    }
    // chalked working numbers — Budapest, 1904
    x.strokeStyle = 'rgba(240,242,236,0.92)'
    x.fillStyle = 'rgba(240,242,236,0.92)'
    x.textAlign = 'left'
    x.font = 'italic bold 44px Georgia, serif'
    x.fillText('VOLFRÁM', 38, 66)
    x.font = 'italic 34px Georgia, serif'
    x.fillText('olvadás ≈ 3400 °C', 38, 118)
    x.fillText('R = ρ·l / A', 38, 176)
    x.fillText('izzás ~ 2000 °C', 38, 228)
    x.fillText('Vákuum < 1 Hgmm', 38, 280)
    x.font = 'italic 26px Georgia, serif'
    x.fillStyle = 'rgba(240,242,236,0.65)'
    x.fillText('J & H — 1904', 38, 336)
    // underlined twice, as a working note
    x.strokeStyle = 'rgba(240,242,236,0.55)'
    x.lineWidth = 2
    x.beginPath()
    x.moveTo(36, 348)
    x.lineTo(190, 348)
    x.moveTo(36, 356)
    x.lineTo(160, 356)
    x.stroke()
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [])
  return (
    <group position={[-0.3, 2.18, -3.29]}>
      {/* wooden frame + slate */}
      <mesh material={frame} castShadow>
        <boxGeometry args={[1.06, 0.78, 0.03]} />
      </mesh>
      <mesh position={[0, 0, 0.017]}>
        <planeGeometry args={[0.96, 0.68]} />
        <meshStandardMaterial map={face} roughness={0.95} />
      </mesh>
      {/* chalk ledge */}
      <mesh position={[0, -0.41, 0.045]} material={frame} castShadow>
        <boxGeometry args={[1.06, 0.035, 0.075]} />
      </mesh>
      {/* chalk stick, half drawn down */}
      <mesh position={[-0.3, -0.378, 0.05]} rotation={[0, 0.2, Math.PI / 2]} material={chalk}>
        <cylinderGeometry args={[0.008, 0.008, 0.075, 8]} />
      </mesh>
      {/* felt eraser: wood back + felt face */}
      <mesh position={[0.26, -0.383, 0.05]} rotation={[0, -0.15, 0]} material={frame}>
        <boxGeometry args={[0.12, 0.03, 0.05]} />
      </mesh>
      <mesh position={[0.26, -0.398, 0.05]} rotation={[0, -0.15, 0]} material={eraserFelt}>
        <boxGeometry args={[0.12, 0.008, 0.05]} />
      </mesh>
    </group>
  )
}

/** Riveted fire bucket under the test-bench aisle — a sand bucket was
 *  the fire code of every gas-lit workshop. Conical sheet-iron body,
 *  hanging handle, lid askew. */
export function FireSandBucket() {
  const iron = useMetal('#4a453e', 0.6, 0.5)
  const ironDark = useMetal('#37332d', 0.55, 0.55)
  const sand = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c2a878', roughness: 1 }),
    [],
  )
  return (
    <group position={[1.68, 0, 0.55]} rotation={[0, 0.4, 0]}>
      <mesh position={[0, 0.13, 0]} material={iron} castShadow>
        <cylinderGeometry args={[0.105, 0.075, 0.26, 14]} />
      </mesh>
      <mesh position={[0, 0.005, 0]} material={ironDark}>
        <cylinderGeometry args={[0.075, 0.07, 0.012, 14]} />
      </mesh>
      {/* sand rim visible above the top edge */}
      <mesh position={[0, 0.245, 0]} material={sand}>
        <cylinderGeometry args={[0.096, 0.096, 0.03, 14]} />
      </mesh>
      {/* rolled top lip */}
      <mesh position={[0, 0.262, 0]} material={ironDark}>
        <torusGeometry args={[0.104, 0.007, 6, 16]} />
      </mesh>
      {/* bail handle hanging down one side */}
      <mesh position={[0.075, 0.2, 0]} rotation={[0, 0, -0.9]} material={ironDark}>
        <torusGeometry args={[0.07, 0.005, 6, 14, Math.PI * 1.1]} />
      </mesh>
    </group>
  )
}

/** Matchbox and a burnt match on the test bench rear edge — burners
 *  all over the shop are lit by hand, so someone keeps matches here. */
export function Matchbox() {
  const sleeve = useWood('#8a5a2e', 0.8)
  const tray = useWood('#a87840', 0.85)
  const striker = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a322c', roughness: 0.95 }),
    [],
  )
  const wood2 = useWood('#d8c8a0', 0.85)
  const char = useWood('#2a2622', 0.9)
  return (
    <group position={[0.28, 0, -0.1]} rotation={[0, 0.42, 0]}>
      {/* outer sleeve (open front) + inner tray pulled out a little */}
      <mesh position={[0, 1.022, 0]} material={sleeve} castShadow>
        <boxGeometry args={[0.098, 0.026, 0.062]} />
      </mesh>
      <mesh position={[0.052, 1.021, 0]} material={striker}>
        <boxGeometry args={[0.004, 0.02, 0.056]} />
      </mesh>
      <mesh position={[-0.016, 1.024, 0]} material={tray}>
        <boxGeometry args={[0.07, 0.02, 0.056]} />
      </mesh>
      {/* matches heads-visible in the tray (seated on the tray floor) */}
      {[-0.014, 0.004].map((z, i) => (
        <mesh key={i} position={[-0.016, 1.0362, z]} rotation={[0, 0, Math.PI / 2]} material={wood2}>
          <cylinderGeometry args={[0.0022, 0.0022, 0.05, 6]} />
        </mesh>
      ))}
      {/* one burnt match dropped beside the box */}
      <group position={[-0.085, 1.004, 0.045]} rotation={[0, -0.7, 0]}>
        <mesh material={char}>
          <cylinderGeometry args={[0.0022, 0.0022, 0.05, 6]} />
        </mesh>
        <mesh position={[0, 0.001, 0.028]} material={char}>
          <sphereGeometry args={[0.0035, 8, 6]} />
        </mesh>
      </group>
    </group>
  )
}

/** Wire offcuts and two loose terminal screws scattered by the
 *  binding posts — a bench mid-work, not a showroom. */
export function WireClippings() {
  const copper = useMetal('#7a5230', 0.8, 0.45)
  const brass = useMetal('#b08d57', 0.9, 0.3)
  return (
    <group>
      {/* two copper curls near the left approach wire */}
      <mesh position={[-0.34, 1.004, 0.58]} rotation={[0, 0.8, Math.PI / 2]} material={copper}>
        <torusGeometry args={[0.011, 0.0022, 5, 10, Math.PI * 1.4]} />
      </mesh>
      <mesh position={[-0.245, 1.003, 0.665]} rotation={[0.1, 2.1, Math.PI / 2]} material={copper}>
        <torusGeometry args={[0.007, 0.002, 5, 8, Math.PI * 1.2]} />
      </mesh>
      {/* a straight clipping + screws by the switch */}
      <mesh position={[-0.5, 1.003, 0.33]} rotation={[0, 0.3, Math.PI / 2]} material={copper}>
        <cylinderGeometry args={[0.002, 0.002, 0.03, 6]} />
      </mesh>
      <mesh position={[-0.56, 1.002, 0.29]} material={brass}>
        <cylinderGeometry args={[0.005, 0.005, 0.004, 8]} />
      </mesh>
      <mesh position={[-0.44, 1.002, 0.27]} material={brass}>
        <cylinderGeometry args={[0.005, 0.005, 0.004, 8]} />
      </mesh>
    </group>
  )
}

/** Stoppered ink bottle and a dip pen beside the test notebook —
 *  readings were logged in ink, not pencil, on a formal run. */
export function InkWell() {
  const glass = useJarGlass('#3a4638')
  const cork = useWood('#b09060', 0.8)
  const pen = useWood('#2e2a26', 0.5)
  const nib = useMetal('#8a8d92', 0.85, 0.4)
  return (
    <group position={[0.98, 0, 0.74]} rotation={[0, -0.3, 0]}>
      <mesh position={[0, 1.028, 0]} material={glass} castShadow>
        <cylinderGeometry args={[0.028, 0.032, 0.056, 14]} />
      </mesh>
      <mesh position={[0, 1.062, 0]} material={cork}>
        <cylinderGeometry args={[0.014, 0.02, 0.018, 10]} />
      </mesh>
      {/* dip pen laid alongside, nib toward the notebook */}
      <group position={[-0.055, 1.008, -0.01]} rotation={[0, 0.9, Math.PI / 2 - 0.03]}>
        <mesh material={pen}>
          <cylinderGeometry args={[0.0038, 0.005, 0.13, 8]} />
        </mesh>
        <mesh position={[0, -0.072, 0]} material={nib}>
          <cylinderGeometry args={[0.0008, 0.0038, 0.022, 6]} />
        </mesh>
      </group>
    </group>
  )
}

/** Spare-filament vial — three sintered rods in a glass tube resting
 *  in a turned wooden cradle on the test bench. "Mount a new filament"
 *  has a physical source on the bench now. */
export function FilamentVial() {
  const glass = useJarGlass('#e2ecec')
  const cork = useWood('#b09060', 0.8)
  const cradle = useWood('#6a4a2a', 0.85, useTiledWood('#6a4a2a', '#46301a', 25, 1, 1))
  const rod = useMetal('#8a8d92', 0.85, 0.45)
  return (
    <group position={[-0.52, 1.0075, 0.72]} rotation={[0, 0.55, 0]}>
      {/* cradle: two rails with a gap the tube sits in */}
      {[-0.018, 0.018].map((z, i) => (
        <mesh key={i} position={[0, 0.012, z]} material={cradle} castShadow>
          <boxGeometry args={[0.13, 0.024, 0.014]} />
        </mesh>
      ))}
      {/* glass tube lying in the gap */}
      <group position={[0, 0.032, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={glass}>
          <cylinderGeometry args={[0.013, 0.013, 0.115, 12]} />
        </mesh>
        <mesh position={[0.064, 0, 0]} material={cork}>
          <cylinderGeometry args={[0.011, 0.0125, 0.018, 10]} />
        </mesh>
        {/* three sintered rods inside */}
        {[-0.004, 0, 0.004].map((z, i) => (
          <mesh key={i} position={[-0.008, z * 1.6, z]} rotation={[0, 0, 0.03 * i]} material={rod}>
            <cylinderGeometry args={[0.0016, 0.0016, 0.07, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function WorkshopDust() {
  const high = useQualityAtLeast(2)
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: makeSoftDiscTexture(),
        color: '#d8c8a8',
        size: 0.02,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  )
  const geo = useMemo(() => {
    const n = 46
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      arr[i * 3] = -2.5 + Math.random() * 5
      arr[i * 3 + 1] = 0.4 + Math.random() * 2.2
      arr[i * 3 + 2] = -2.6 + Math.random() * 3.6
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [])
  const ref = useRef<THREE.Points>(null!)
  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    if (!ref.current) return
    ref.current.rotation.y = clock.elapsedTime * 0.012
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.22) * 0.06
    void dt
  })
  if (!high) return null
  return <points ref={ref} geometry={geo} material={mat} />
}

/** LOW-tier grounding: soft blob shadows under the benches. */
