'use client'

/**
 * Scene capture — lets HTML-space UI (HUD) grab the WebGL canvas content
 * and download it as a framed, captioned "share card" PNG.
 *
 * LaboratoryRuntime registers the renderer, scene and camera for the
 * lifetime of its canvas. Because the drawing buffer is normally cleared after
 * compositing, we re-render the scene synchronously and immediately draw
 * the WebGL canvas into a 2D canvas — this avoids enabling
 * `preserveDrawingBuffer` (a permanent per-frame perf cost on slow GPUs)
 * and avoids a huge base64 intermediate for the raw capture.
 *
 * Composition (one-shot on click — no rAF loop, nothing persisted):
 *   1280×860 parchment card → double border frame → letterboxed lab
 *   capture → title / subtitle → live status line from the store → date.
 *
 * API contract (Hud.tsx depends on it): registerCaptureTarget(t) plus
 * requestSnapshot(): boolean — the boolean drives the toast + shutter
 * sound; any failure returns false.
 */

import type { Camera, Scene, WebGLRenderer } from 'three'
import { useExplorer, type AppView, type ExplorerState } from '@/lib/explorer-store'
import { kelvinAt } from '@/lib/explorer-physics'
import { filamentDef } from '@/data/filament-materials'
import { FLUORESCENT_SAMPLES, FLUORESCENT_STAGES } from '@/data/fluorescent-era'
import { HALOGEN_MODES } from '@/data/halogen-era'

export interface CaptureTarget {
  gl: WebGLRenderer
  scene: Scene
  camera: Camera
}

let target: CaptureTarget | null = null

/** Publish the live canvas for snapshots and window inspection until unmount. */
export function registerCaptureTarget({ gl, scene, camera }: CaptureTarget): () => void {
  const registration = { gl, scene, camera }
  target = registration
  const debug = globalThis.window as (Window & { __leScene?: Scene; __leCamera?: Camera }) | undefined
  if (debug) {
    debug.__leScene = scene
    debug.__leCamera = camera
  }

  return () => {
    if (target !== registration) return
    target = null
    if (debug?.__leScene === scene) delete debug.__leScene
    if (debug?.__leCamera === camera) delete debug.__leCamera
  }
}

// ── Card layout ─────────────────────────────────────────────────
const CARD_W = 1280
const CARD_H = 860
const PHOTO_X = 50
const PHOTO_Y = 64
const PHOTO_W = 1180
const PHOTO_H = 620

// Caption baselines (canvas text baseline coordinates).
const TITLE_Y = 730
const SUBTITLE_Y = 760
const ORNAMENT_Y = 774
const STATUS_Y = 802
const FOOTER_Y = 826

// Vintage palette — matches the HUD (cream paper, dark brown ink, brass).
const PAPER_IN = '#f9f3e6'
const PAPER_OUT = '#f1e7d1'
const INK = '#3b3226'
const INK_SOFT = '#5a4a35'
const INK_MUTED = '#8a7a62'
const BRASS = '#b08d57'
const BRASS_DARK = '#8a5a20'
const BORDER_LIGHT = '#d8c9a8'
const MAT_DARK = '#2b241b'

const SERIF = 'Georgia, "Times New Roman", serif'

// ── Caption text ─────────────────────────────────────────────────

/** Store fields the status line reads. */
type StatusState = Pick<
  ExplorerState,
  | 'broken'
  | 'powered'
  | 'voltage'
  | 'sealed'
  | 'vacuumRunning'
  | 'vacuumLevel'
  | 'uiHeat'
  | 'nightMode'
  | 'filamentMaterial'
  | 'view'
  | 'gasFill'
  | 'bulbBlackening'
  | 'filamentStyle'
  | 'fluorescentStage'
  | 'fluorescentSample'
  | 'halogenMode'
>

/**
 * Era captions for the share card — derived from the CURRENT view so a
 * snapshot taken inside the 1904 workshop is labelled 1904 (the card
 * used to hardcode the 1879 lab on every era).
 */
export function snapshotCaptions(view: AppView): {
  subtitle: string
  credit: string
} {
  if (view === 'tungsten') {
    return {
      subtitle: 'Just & Hanaman’s 1904 Tungsten-Filament Lamp — Budapest',
      credit: 'ElectraSim · Experimental Lab #002',
    }
  }
  if (view === 'langmuir') {
    return {
      subtitle: 'Langmuir’s 1913 Gas-Filled Lamp — Schenectady',
      credit: 'ElectraSim · Experimental Lab #003',
    }
  }
  if (view === 'incandescent-era') {
    return {
      subtitle: '1936 Coiled-Coil Incandescent Lamp — Lamp Engineering Works',
      credit: 'ElectraSim · Experimental Lab #004',
    }
  }
  if (view === 'fluorescent') {
    return {
      subtitle: '1938 Commercial Fluorescent Lamp — Nela Park',
      credit: 'ElectraSim · Experimental Lab #005',
    }
  }
  if (view === 'halogen') {
    return {
      subtitle: '1959 GE Quartzline Lamp — Nela Park',
      credit: 'ElectraSim · Experimental Lab #006',
    }
  }
  if (view === 'hid') {
    return {
      subtitle: '1962–1965 Metal Halide and High-Pressure Sodium Lamps — Nela Park',
      credit: 'ElectraSim · Experimental Lab #007',
    }
  }
  if (view === 'cfl') {
    return {
      subtitle: '1980 Philips SL-18 Compact Fluorescent — Terneuzen Reconstruction',
      credit: 'ElectraSim · Experimental Lab #008',
    }
  }
  if (view === 'led') {
    return {
      subtitle: '2000–2012 LED General Lighting — Anan Reconstruction & DOE Exhibits',
      credit: 'ElectraSim · Experimental Lab #009',
    }
  }
  return {
    subtitle: 'Edison’s 1879 Incandescent Lamp — Menlo Park',
    credit: 'ElectraSim · Experimental Lab #001',
  }
}

const pct = (v: number): number => Math.round(v * 100)

/**
 * Map the CURRENT lab state to short caption parts (joined with " · ").
 * - night shot first       → "night" (so a lamplit capture is labelled)
 * - broken (1879)         → "<material> filament failed"
 * - broken (1904)         → "filament failed"
 * - powered (1879)        → "<material> filament · <V> V · <vacuum> · heat %"
 * - powered (1904)        → "<V> V · <vacuum> · filament heat <n>% · <K> K"
 * - otherwise             → "circuit open · <vacuum state>"
 * Voltage is shown only while powered (the panel convention: 0 V when off
 * is already implied by "circuit open").
 */
function buildStatusParts(s: StatusState): string[] {
  const parts: string[] = []
  if (s.nightMode) parts.push('night')
  if (s.view === 'hid' || s.view === 'cfl' || s.view === 'led') return parts.length ? parts : ['day']
  if (s.view === 'fluorescent') {
    parts.push(`${FLUORESCENT_SAMPLES[s.fluorescentSample].name} phosphor`, FLUORESCENT_STAGES[s.fluorescentStage].title.toLowerCase())
    return parts
  }
  if (s.view === 'halogen') {
    parts.push(
      HALOGEN_MODES[s.halogenMode].name,
      s.powered ? '500 W energized' : 'circuit open',
    )
    if (s.halogenMode === 'baseline' && s.bulbBlackening > 0.05) {
      parts.push(`wall film ${pct(s.bulbBlackening)}%`)
    }
    return parts
  }

  // The 1913 lab tells the GAS story, not the vacuum story — its card
  // names the filament geometry, the fill state and the glass.
  if (s.view === 'langmuir' || s.view === 'incandescent-era') {
    const style = s.filamentStyle === 'double-coil' ? 'double-coiled' : s.filamentStyle === 'coiled' ? 'coiled' : 'straight'
    const gas = s.view === 'incandescent-era' ? 'argon-rich' : 'N₂'
    const fill =
      s.gasFill >= 0.995 ? `${gas} fill` : s.gasFill > 0.005 ? `${gas} fill ${pct(s.gasFill)}%` : 'evacuated bulb'
    if (s.broken) {
      parts.push(`${style} filament failed`, fill)
      if (s.bulbBlackening > 0.01) parts.push(`glass blackened ${pct(s.bulbBlackening)}%`)
      return parts
    }
    if (s.powered) {
      parts.push(`${style} filament`, `${Math.round(s.voltage)} V`, fill)
      const heat = Math.min(s.uiHeat, 1.45)
      parts.push(`filament heat ${pct(heat)}%`)
      if (heat > 0.02) parts.push(`${kelvinAt(heat).toFixed(0)} K`)
      if (s.bulbBlackening > 0.01) parts.push(`glass ${pct(s.bulbBlackening)}% blackened`)
    } else {
      parts.push('circuit open', fill)
    }
    return parts
  }

  // The 1879 Materials Lab can fit four filaments — the card should name
  // which one is in the lamp (1904's workshop has exactly one, tungsten,
  // already named in the subtitle).
  const material =
    s.view === 'tungsten' ? null : filamentDef(s.filamentMaterial).short.toLowerCase()
  if (s.broken) {
    parts.push(material ? `${material} filament failed` : 'filament failed')
    return parts
  }
  if (s.powered) {
    if (material) parts.push(`${material} filament`)
    parts.push(`${Math.round(s.voltage)} V`)
    if (s.sealed) parts.push('vacuum sealed')
    else if (s.vacuumRunning) parts.push(`evacuating ${pct(s.vacuumLevel)}%`)
    else if (s.vacuumLevel > 0.005) parts.push(`vacuum ${pct(s.vacuumLevel)}%`)
    // PowerPanel caps its filament readout at 1.45 — mirror that so the
    // card always agrees with the on-screen instrument.
    const heat = Math.min(s.uiHeat, 1.45)
    parts.push(`filament heat ${pct(heat)}%`)
    // The 1904 panel leads with color temperature — show it on the card
    // so the snapshot carries the physics story too.
    if (s.view === 'tungsten' && heat > 0.02) {
      parts.push(`${kelvinAt(heat).toFixed(0)} K`)
    }
  } else {
    parts.push('circuit open')
    if (material) parts.push(`${material} filament fitted`)
    if (s.vacuumRunning) parts.push(`evacuating ${pct(s.vacuumLevel)}%`)
    else if (s.sealed) parts.push('vacuum sealed')
    else if (s.vacuumLevel > 0.005) parts.push(`vacuum ${pct(s.vacuumLevel)}%`)
  }
  return parts
}

/** "14 Jan 2025" style date; ISO fallback if Intl is unavailable. */
function formatSnapshotDate(d: Date): string {
  try {
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return d.toISOString().slice(0, 10)
  }
}

// ── Drawing helpers ──────────────────────────────────────────────

/** Centered, manually letterspaced text (canvas `letterSpacing` is not universal). */
function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  baselineY: number,
  spacing: number,
): void {
  const chars = Array.from(text)
  let total = 0
  for (const c of chars) total += ctx.measureText(c).width
  total += spacing * Math.max(0, chars.length - 1)
  let x = centerX - total / 2
  for (const c of chars) {
    ctx.fillText(c, x, baselineY)
    x += ctx.measureText(c).width + spacing
  }
}

/** Small brass rule with a diamond at its center. */
function drawOrnament(ctx: CanvasRenderingContext2D, cx: number, y: number): void {
  ctx.strokeStyle = BRASS
  ctx.fillStyle = BRASS
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(cx - 44, y)
  ctx.lineTo(cx - 9, y)
  ctx.moveTo(cx + 9, y)
  ctx.lineTo(cx + 44, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx, y - 4)
  ctx.lineTo(cx + 4, y)
  ctx.lineTo(cx, y + 4)
  ctx.lineTo(cx - 4, y)
  ctx.closePath()
  ctx.fill()
}

/** Compose the full 1280×860 share card around the freshly rendered capture. */
function composeCard(capture: HTMLCanvasElement, now: Date): HTMLCanvasElement | null {
  const card = document.createElement('canvas')
  card.width = CARD_W
  card.height = CARD_H
  const ctx = card.getContext('2d')
  if (!ctx) return null

  // Era captions come from the live store view (1879 lab vs 1904 lab).
  const { subtitle, credit } = snapshotCaptions(useExplorer.getState().view)

  // Parchment paper with a very subtle radial sheen.
  const paper = ctx.createRadialGradient(
    CARD_W / 2, CARD_H * 0.42, 140,
    CARD_W / 2, CARD_H / 2, CARD_W * 0.75,
  )
  paper.addColorStop(0, PAPER_IN)
  paper.addColorStop(1, PAPER_OUT)
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Double border frame: thin inner hairline + thicker outer brass line.
  ctx.strokeStyle = BORDER_LIGHT
  ctx.lineWidth = 1
  ctx.strokeRect(27, 27, CARD_W - 54, CARD_H - 54)
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 3
  ctx.strokeRect(15, 15, CARD_W - 30, CARD_H - 30)

  // Photo mount: dark mat with a soft drop shadow, capture letterboxed inside.
  const cx = PHOTO_X + PHOTO_W / 2
  ctx.save()
  ctx.shadowColor = 'rgba(59, 50, 38, 0.35)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 6
  ctx.fillStyle = MAT_DARK
  ctx.fillRect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H)
  ctx.restore()

  // Fit the WebGL canvas's ACTUAL aspect inside the photo area.
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const scale = Math.min(PHOTO_W / capture.width, PHOTO_H / capture.height)
  const drawW = capture.width * scale
  const drawH = capture.height * scale
  ctx.drawImage(
    capture,
    cx - drawW / 2,
    PHOTO_Y + (PHOTO_H - drawH) / 2,
    drawW,
    drawH,
  )

  // Thin frames around the photo: brass edge, offset paper hairline,
  // and a faint inner mat line (passe-partout feel).
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 2
  ctx.strokeRect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H)
  ctx.strokeStyle = BORDER_LIGHT
  ctx.lineWidth = 1
  ctx.strokeRect(PHOTO_X - 6, PHOTO_Y - 6, PHOTO_W + 12, PHOTO_H + 12)
  ctx.strokeStyle = 'rgba(246, 239, 224, 0.25)'
  ctx.strokeRect(PHOTO_X + 8, PHOTO_Y + 8, PHOTO_W - 16, PHOTO_H - 16)

  // ── Caption block ──
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  // Title — letterspaced uppercase serif.
  ctx.fillStyle = INK
  ctx.font = `600 28px ${SERIF}`
  drawSpacedText(ctx, 'LIGHT EXPLORER', cx, TITLE_Y, 8)

  // Subtitle.
  ctx.fillStyle = INK_SOFT
  ctx.font = `italic 15px ${SERIF}`
  ctx.textAlign = 'center'
  ctx.fillText(subtitle, cx, SUBTITLE_Y)
  ctx.textAlign = 'left'

  drawOrnament(ctx, cx, ORNAMENT_Y)

  // Status line — assembled from the live store state, centered as a whole.
  const label = 'Status: '
  const main = buildStatusParts(useExplorer.getState()).join(' · ')
  const tail = ' · simulation'
  ctx.font = `600 14px ${SERIF}`
  const wLabel = ctx.measureText(label).width
  ctx.font = `14px ${SERIF}`
  const wMain = ctx.measureText(main).width
  ctx.font = `italic 14px ${SERIF}`
  const wTail = ctx.measureText(tail).width
  let x = cx - (wLabel + wMain + wTail) / 2
  ctx.fillStyle = BRASS_DARK
  ctx.font = `600 14px ${SERIF}`
  ctx.fillText(label, x, STATUS_Y)
  x += wLabel
  ctx.fillStyle = INK
  ctx.font = `14px ${SERIF}`
  ctx.fillText(main, x, STATUS_Y)
  x += wMain
  ctx.fillStyle = INK_MUTED
  ctx.font = `italic 14px ${SERIF}`
  ctx.fillText(tail, x, STATUS_Y)

  // Footer: lab credit bottom-left, dated snapshot bottom-right.
  ctx.fillStyle = INK_MUTED
  ctx.font = `11px ${SERIF}`
  ctx.fillText(credit, PHOTO_X, FOOTER_Y)
  ctx.textAlign = 'right'
  ctx.fillText(`Snapshot · ${formatSnapshotDate(now)}`, PHOTO_X + PHOTO_W, FOOTER_Y)
  ctx.textAlign = 'left'

  return card
}

/**
 * Take a snapshot and download it as a framed, captioned share card PNG
 * (light-explorer-<timestamp>.png). One-shot, synchronous, no persistence.
 * Returns false when the 3D scene is not ready or composition fails.
 */
export function requestSnapshot(): boolean {
  if (!target) return false
  try {
    const { gl, scene, camera } = target
    // Re-render synchronously so the drawing buffer is fresh, then read it
    // immediately by drawing the WebGL canvas into the 2D card.
    gl.render(scene, camera)
    const capture = gl.domElement
    if (!capture.width || !capture.height) return false
    const now = new Date()
    const card = composeCard(capture, now)
    if (!card) return false
    const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19)
    const a = document.createElement('a')
    a.href = card.toDataURL('image/png')
    a.download = `light-explorer-${stamp}.png`
    a.click()
    return true
  } catch {
    return false
  }
}
