'use client'

/**
 * OsramSign — the painted trade wordmark above the test bench, and the
 * workshop's one pure-charm easter egg (the tour's last stop names the
 * legacy: "OSmium + WoLFRAM", the trademark born beside this lamp).
 *
 * Idle: aged painted letters with a barely-there warm shimmer.
 * Click any letter three times (or type "osram" in the 1904 lab) and the
 * letters re-light one by one in gold while a soft five-note chime plays
 * and a Prussian-blue wash sweeps the wall. Everything settles back to
 * paint a few seconds later. No gameplay, no data — just delight.
 */

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { useFrame } from '@react-three/fiber'
import { useToast } from '@/hooks/use-toast'
import { leAudio } from '@/lib/explorer-audio'
import { unlockAchievement } from '@/lib/achievements'
import { setSceneCursor } from '@/lib/safe-canvas-events'

const GOLD = new THREE.Color('#ffc97c')

/** Letter cell centers across the free wall between the slate and the
 *  window (y 2.74 sits above the slate's top rail, below the frame; the
 *  last letter stays clear of the window frame's left edge at x 0.65). */
const LETTER_X = [-0.68, -0.41, -0.14, 0.13, 0.4]
const LETTER_Y = 2.74
const LETTER_Z = -3.29

/** Cheer envelope (seconds, from the cheer's start): letters stagger
 *  0.15 s apart, hold ~5.5 s, fade over ~4 s. The wash mirrors it. */
const STAGGER = 0.15
const FLARE_IN = 0.45
const HOLD = 5.5
const FADE = 4

function makeLetterTexture(ch: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 160
  const ctx = canvas.getContext('2d')!
  // aged paint letter with slightly rough bleed
  ctx.fillStyle = '#e3d5b4'
  ctx.font = 'bold 118px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(ch, 64, 86)
  // faint paint bleed halo
  ctx.strokeStyle = 'rgba(200,182,140,0.35)'
  ctx.lineWidth = 5
  ctx.strokeText(ch, 64, 86)
  // wear: tiny speckles knocked out of the paint
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.4})`
    ctx.beginPath()
    ctx.arc(20 + Math.random() * 88, 30 + Math.random() * 105, 0.6 + Math.random() * 1.7, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export default function OsramSign() {
  const { toast } = useToast()
  const materials = useMemo(
    () =>
      ['O', 'S', 'R', 'A', 'M'].map((ch) => {
        const map = makeLetterTexture(ch)
        return new THREE.MeshStandardMaterial({
          map,
          alphaTest: 0.35,
          emissiveMap: map,
          emissive: GOLD.clone(),
          emissiveIntensity: 0.04,
          roughness: 0.9,
          metalness: 0,
        })
      }),
    [],
  )
  const washRef = useRef<THREE.PointLight>(null!)

  // animation state
  const cheerAt = useRef(-Infinity)
  const pending = useRef(false)
  const clicks = useRef(0)
  const lastClick = useRef(-Infinity)
  const hover = useRef(false)

  const trigger = () => {
    if (pending.current) return
    const now = performance.now()
    // still cheering from a previous trigger — let it finish
    if (now / 1000 - cheerAt.current < HOLD + FADE) return
    pending.current = true
    clicks.current = 0
    leAudio.osramChime()
    try {
      const key = 'le-osram-cheers'
      const n = parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0
      window.localStorage.setItem(key, String(n + 1))
    } catch {
      /* storage unavailable — the charm still plays */
    }
    unlockAchievement('osram-cheers')
    window.setTimeout(() => {
      toast({
        title: 'OSmium + WoLFRAM',
        description: 'The trademark born beside this lamp — it still burns in millions of sockets.',
      })
    }, 1300)
  }

  // The keyboard shortcut reaches the sign only while the workshop is mounted.
  useEffect(() => {
    window.addEventListener('le:osram-cheer', trigger)
    return () => window.removeEventListener('le:osram-cheer', trigger)
  })

  useFrame(({ clock }, rawDt) => {
    const t = clock.elapsedTime
    if (pending.current) {
      pending.current = false
      cheerAt.current = t
    }
    const since = t - cheerAt.current
    const cheering = since >= 0 && since < HOLD + FADE
    const idle = 0.035 + Math.sin(t * 1.4) * 0.03
    for (let i = 0; i < materials.length; i++) {
      const mat = materials[i]
      if (cheering) {
        const at = since - i * STAGGER
        const k = Math.min(1, Math.max(0, at / FLARE_IN))
        const ease = 1 - Math.pow(1 - k, 3)
        // overshoot-and-settle: a hot gold pop (4.5) that relaxes to a
        // warm 2.3 hold, then the slow fade back to paint
        const settle = 4.5 - 2.2 * Math.min(1, Math.max(0, (at - 0.6) / 1.2))
        const decay = Math.min(1, Math.max(0, 1 - (at - HOLD) / FADE))
        mat.emissiveIntensity = idle + ease * settle * decay
      } else {
        mat.emissiveIntensity =
          idle + (hover.current ? 0.16 : 0)
      }
    }
    // Prussian-blue wall wash — rises with the letters, holds, drains.
    if (washRef.current) {
      const target = cheering
        ? Math.min(1, since / 0.8) * Math.min(1, Math.max(0, 1 - (since - HOLD + 1) / (FADE + 1)))
        : 0
      washRef.current.intensity = MathUtils.damp(
        washRef.current.intensity,
        target * 2.6,
        4,
        Math.min(rawDt, 0.1),
      )
      washRef.current.visible = washRef.current.intensity > 0.02
    }
  })

  const onClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    const now = performance.now()
    if (now - lastClick.current > 2500) clicks.current = 0
    lastClick.current = now
    clicks.current += 1
    if (clicks.current >= 3) trigger()
  }

  return (
    <group>
      {LETTER_X.map((x, i) => (
        <mesh
          key={i}
          position={[x, LETTER_Y, LETTER_Z]}
          material={materials[i]}
          onPointerDown={onClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            hover.current = true
            setSceneCursor(e, 'pointer')
          }}
          onPointerOut={(e) => {
            hover.current = false
            setSceneCursor(e, 'grab')
          }}
        >
          <planeGeometry args={[0.24, 0.3]} />
        </mesh>
      ))}
      {/* the Prussian-blue wash that sweeps the wall during the cheer */}
      <pointLight
        ref={washRef}
        position={[0.1, 2.7, -2.25]}
        color="#4a6ea0"
        intensity={0}
        distance={6.5}
        decay={2}
        visible={false}
      />
    </group>
  )
}
