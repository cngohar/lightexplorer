'use client'

/**
 * Procedural CanvasTextures for the laboratory — zero external assets.
 * Every factory is lazy (called inside useMemo on the client) and draws
 * to a small canvas; textures are cheap and SwiftShader-friendly.
 */

import * as THREE from 'three'

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d')! }
}

function toTexture(canvas: HTMLCanvasElement, repeat = false) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** Soft radial glow — used for filament bloom, halo sprites, light shafts.
 *  Textures cache AT MODULE LEVEL keyed by their gradient stops: the glow
 *  factories are called from several era components with identical palettes
 *  (the filament core/halo pair repeats across all three laboratories), and
 *  a fresh canvas + GPU upload per era entry is pure waste. Sharing one
 *  texture per palette is safe — consumers only read the map. */
const radialGlowCache = new Map<string, THREE.CanvasTexture>()
export function makeRadialGlowTexture(
  inner = 'rgba(255,190,110,1)',
  mid = 'rgba(255,150,60,0.35)',
  outer = 'rgba(255,120,40,0)',
  size = 128,
) {
  const key = `${size}|${inner}|${mid}|${outer}`
  const hit = radialGlowCache.get(key)
  if (hit) return hit
  const { canvas, ctx } = makeCanvas(size, size)
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, mid)
  g.addColorStop(1, outer)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = toTexture(canvas)
  radialGlowCache.set(key, tex)
  return tex
}

/** Warm pale glow variant for the window shaft and dust.
 *  The default 64px disc is shared by every consumer (bloom sprites,
 *  steam, dust, reflections) via a module-level cache — one canvas,
 *  one GPU upload instead of seven. */
let softDiscCache: THREE.CanvasTexture | null = null
export function makeSoftDiscTexture(size = 64) {
  if (size === 64) {
    if (!softDiscCache) softDiscCache = drawSoftDisc(64)
    return softDiscCache
  }
  return drawSoftDisc(size)
}

function drawSoftDisc(size: number) {
  const { canvas, ctx } = makeCanvas(size, size)
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,244,220,0.9)')
  g.addColorStop(0.5, 'rgba(255,238,205,0.35)')
  g.addColorStop(1, 'rgba(255,235,200,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return toTexture(canvas)
}

let phosphorGrainCache: THREE.CanvasTexture | null = null
export function makePhosphorGrainTexture() {
  if (phosphorGrainCache) return phosphorGrainCache
  const S = 128
  const { canvas, ctx } = makeCanvas(S, S)
  let seed = 77
  const random = () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  ctx.fillStyle = '#f3eee0'
  ctx.fillRect(0, 0, S, S)
  for (let i = 0; i < 1200; i++) {
    const v = Math.round(226 + random() * 28)
    ctx.fillStyle = `rgb(${v},${v - 3},${v - 11})`
    ctx.fillRect(random() * S, random() * S, 1.5, 1.5)
  }
  phosphorGrainCache = toTexture(canvas, true)
  phosphorGrainCache.repeat.set(3, 3)
  return phosphorGrainCache
}

const pipkinEtchCache = new Map<number, THREE.CanvasTexture>()
export function makePipkinEtchTexture(size = 128) {
  const cached = pipkinEtchCache.get(size)
  if (cached) return cached
  const { canvas, ctx } = makeCanvas(size, size)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  let seed = 0x1925
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < size * size / 8; i++) {
    const shade = random() > 0.5 ? '255,255,255' : '0,0,0'
    ctx.fillStyle = `rgba(${shade},${0.035 + random() * 0.07})`
    ctx.fillRect(random() * size, random() * size, 1, 1)
  }
  const texture = toTexture(canvas, true)
  texture.colorSpace = THREE.NoColorSpace
  texture.repeat.set(2, 3)
  pipkinEtchCache.set(size, texture)
  return texture
}

const aluminaGrainCache = new Map<number, THREE.CanvasTexture>()
export function makeSinteredAluminaTexture(size = 128) {
  const cached = aluminaGrainCache.get(size)
  if (cached) return cached
  const { canvas, ctx } = makeCanvas(size, size)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  let seed = 0xa160
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < size * size / 7; i++) {
    const tone = random() > 0.5 ? '246,241,228' : '24,23,20'
    ctx.fillStyle = `rgba(${tone},${0.025 + random() * 0.045})`
    const radius = 0.35 + random() * 0.8
    ctx.beginPath()
    ctx.arc(random() * size, random() * size, radius, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = toTexture(canvas, true)
  texture.colorSpace = THREE.NoColorSpace
  texture.repeat.set(2, 5)
  texture.needsUpdate = true
  aluminaGrainCache.set(size, texture)
  return texture
}

/** Slate chalkboard with period formulas scrawled in chalk. */
export function makeChalkboardTexture(w = 256, h = 192) {
  const { canvas, ctx } = makeCanvas(w, h)
  // slate base with subtle mottling
  ctx.fillStyle = '#2e3835'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.012 + Math.random() * 0.02})`
    const x = Math.random() * w
    const y = Math.random() * h
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1)
  }
  // chalk smear ghosts (old erased writing)
  ctx.strokeStyle = 'rgba(220,228,222,0.06)'
  ctx.lineWidth = 6
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(20 + Math.random() * 40, 30 + Math.random() * 120)
    ctx.quadraticCurveTo(w / 2, 20 + Math.random() * 140, w - 30 - Math.random() * 40, 40 + Math.random() * 110)
    ctx.stroke()
  }
  // chalk text
  ctx.strokeStyle = 'rgba(235,240,235,0.92)'
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.font = '600 22px "Georgia", serif'
  ctx.fillStyle = 'rgba(235,240,235,0.9)'
  const lines = [
    { t: 'R = V / I', x: 26, y: 46, s: 1 },
    { t: 'P = V × I', x: 26, y: 82, s: 1 },
    { t: '113 Ω → 140 Ω', x: 26, y: 120, s: 0.78 },
    { t: '22 Oct 1879', x: 26, y: 156, s: 0.72 },
  ]
  for (const l of lines) {
    ctx.save()
    ctx.translate(l.x, l.y)
    ctx.rotate(-0.015 + Math.random() * 0.03)
    ctx.font = `600 ${Math.round(22 * l.s)}px "Georgia", serif`
    ctx.fillText(l.t, 0, 0)
    ctx.restore()
  }
  // underline flourish
  ctx.strokeStyle = 'rgba(235,240,235,0.5)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(26, 132)
  ctx.quadraticCurveTo(110, 138, 168, 128)
  ctx.stroke()
  return toTexture(canvas)
}

/** Framed wall engraving — technical bulb schematic in ink. */
export function makeEngravingTexture(w = 220, h = 280) {
  const { canvas, ctx } = makeCanvas(w, h)
  // aged paper
  ctx.fillStyle = '#efe3c8'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(120,90,40,${0.015 + Math.random() * 0.025})`
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1)
  }
  // border
  ctx.strokeStyle = '#6a5232'
  ctx.lineWidth = 3
  ctx.strokeRect(10, 10, w - 20, h - 20)
  ctx.lineWidth = 1
  ctx.strokeRect(16, 16, w - 32, h - 32)

  const ink = '#3a3020'
  ctx.strokeStyle = ink
  ctx.fillStyle = ink
  ctx.lineCap = 'round'

  // bulb outline (pear envelope)
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(w / 2, 52)
  ctx.bezierCurveTo(w / 2 + 42, 52, w / 2 + 44, 108, w / 2 + 34, 138)
  ctx.bezierCurveTo(w / 2 + 26, 160, w / 2 + 12, 168, w / 2 + 8, 182)
  ctx.lineTo(w / 2 - 8, 182)
  ctx.bezierCurveTo(w / 2 - 12, 168, w / 2 - 26, 160, w / 2 - 34, 138)
  ctx.bezierCurveTo(w / 2 - 44, 108, w / 2 - 42, 52, w / 2, 52)
  ctx.stroke()

  // horseshoe filament
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(w / 2, 118, 22, Math.PI * 1.05, Math.PI * 1.95, false)
  ctx.stroke()

  // lead wires
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(w / 2 - 34, 150)
  ctx.lineTo(w / 2 - 30, 118)
  ctx.moveTo(w / 2 + 34, 150)
  ctx.lineTo(w / 2 + 30, 118)
  ctx.stroke()

  // hatching for glass shine
  ctx.lineWidth = 0.8
  ctx.strokeStyle = 'rgba(58,48,32,0.45)'
  for (let i = 0; i < 7; i++) {
    ctx.beginPath()
    ctx.moveTo(w / 2 - 30 + i * 4, 66 + i * 2)
    ctx.lineTo(w / 2 - 18 + i * 4, 54 + i * 2)
    ctx.stroke()
  }

  // dimension arrows
  ctx.lineWidth = 1
  ctx.strokeStyle = ink
  ctx.beginPath()
  ctx.moveTo(28, 52)
  ctx.lineTo(28, 182)
  ctx.moveTo(24, 52)
  ctx.lineTo(32, 52)
  ctx.moveTo(24, 182)
  ctx.lineTo(32, 182)
  ctx.stroke()

  // caption
  ctx.font = '700 13px "Georgia", serif'
  ctx.textAlign = 'center'
  ctx.fillText('INCANDESCENT LAMP', w / 2, 212)
  ctx.font = 'italic 11px "Georgia", serif'
  ctx.fillText('T. A. Edison — Menlo Park', w / 2, 230)
  ctx.font = '10px "Georgia", serif'
  ctx.fillStyle = 'rgba(58,48,32,0.7)'
  ctx.fillText('Fig. 1 — carbon hoop filament', w / 2, 250)
  return toTexture(canvas)
}

/** Brass battery-box label plate. */
export function makeBatteryLabelTexture(w = 256, h = 144) {
  const { canvas, ctx } = makeCanvas(w, h)
  ctx.fillStyle = '#e9e2cf'
  ctx.fillRect(0, 0, w, h)
  // paper grain
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(120,100,60,${0.02 + Math.random() * 0.03})`
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1)
  }
  ctx.strokeStyle = '#8a6a3a'
  ctx.lineWidth = 4
  ctx.strokeRect(7, 7, w - 14, h - 14)
  ctx.fillStyle = '#4a3a20'
  ctx.textAlign = 'center'
  ctx.font = '700 21px "Georgia", serif'
  ctx.fillText('GALVANIC', w / 2, 48)
  ctx.fillText('BATTERY', w / 2, 74)
  ctx.font = '600 11px Georgia, serif'
  ctx.fillStyle = '#7a5a30'
  ctx.fillText('MENLO PARK · N.J.', w / 2, 100)
  ctx.font = '10px Georgia, serif'
  ctx.fillStyle = 'rgba(90,60,30,0.65)'
  ctx.fillText('EXPERIMENTAL SUPPLY', w / 2, 120)
  return toTexture(canvas)
}

/** Notebook page: faint ruled lines + a rough filament sketch. */
export function makeNotebookPageTexture(w = 256, h = 192) {
  const { canvas, ctx } = makeCanvas(w, h)
  ctx.fillStyle = '#efe6d2'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(140,120,80,0.35)'
  ctx.lineWidth = 1
  for (let y = 28; y < h - 12; y += 20) {
    ctx.beginPath()
    ctx.moveTo(14, y)
    ctx.lineTo(w - 14, y)
    ctx.stroke()
  }
  // red margin
  ctx.strokeStyle = 'rgba(170,80,60,0.4)'
  ctx.beginPath()
  ctx.moveTo(34, 8)
  ctx.lineTo(34, h - 8)
  ctx.stroke()
  // handwriting squiggles
  ctx.strokeStyle = 'rgba(60,50,80,0.62)'
  ctx.lineWidth = 1.4
  ctx.lineCap = 'round'
  const rows = [24, 44, 64, 84, 104, 124]
  for (const y of rows) {
    ctx.beginPath()
    let x = 42
    while (x < w - 24) {
      const len = 5 + Math.random() * 16
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + len / 2, y - 3 - Math.random() * 4, x + len, y)
      x += len + 3
    }
    ctx.stroke()
  }
  // small filament doodle bottom right
  ctx.strokeStyle = 'rgba(60,50,80,0.7)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(w - 65, h - 34)
  ctx.lineTo(w - 39, h - 34)
  ctx.stroke()
  return toTexture(canvas)
}

/** Small workshop notes pinned to the wall — generic, so they fit every era. */
export function makePinnedNoteTexture(variant = 0, w = 128, h = 160) {
  const { canvas, ctx } = makeCanvas(w, h)
  ctx.fillStyle = '#f1e7cd'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(140,120,80,0.4)'
  ctx.lineWidth = 1
  for (let y = 28; y < h - 12; y += 20) {
    ctx.beginPath()
    ctx.moveTo(12, y)
    ctx.lineTo(w - 12, y)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(52,44,34,0.72)'
  ctx.font = 'italic 700 12px Georgia, serif'
  ctx.textAlign = 'center'
  const heading = variant === 1 ? 'TEST RECORD' : variant === 2 ? 'CALCULATIONS' : 'NOTES'
  ctx.fillText(heading, w / 2, 23)
  return toTexture(canvas)
}

/** Dated notes from Batchelor's 22 October 1879 account. */
export function makeEdisonOctoberNoteTexture(variant = 0, w = 128, h = 160) {
  const { canvas, ctx } = makeCanvas(w, h)
  ctx.fillStyle = '#f1e7cd'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(140,120,80,0.4)'
  ctx.lineWidth = 1
  for (let y = 28; y < h - 12; y += 20) {
    ctx.beginPath()
    ctx.moveTo(12, y)
    ctx.lineTo(w - 12, y)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(52,44,34,0.72)'
  ctx.strokeStyle = 'rgba(52,44,34,0.72)'
  if (variant === 0) {
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(w / 2, 34)
    ctx.bezierCurveTo(w / 2 + 24, 34, w / 2 + 26, 64, w / 2 + 19, 82)
    ctx.bezierCurveTo(w / 2 + 14, 94, w / 2 + 6, 98, w / 2 + 5, 108)
    ctx.lineTo(w / 2 - 5, 108)
    ctx.bezierCurveTo(w / 2 - 6, 98, w / 2 - 14, 94, w / 2 - 19, 82)
    ctx.bezierCurveTo(w / 2 - 26, 64, w / 2 - 24, 34, w / 2, 34)
    ctx.stroke()
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(w / 2 - 13, 74)
    ctx.lineTo(w / 2 + 13, 74)
    ctx.stroke()
    ctx.font = 'italic 700 13px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('22 OCT 1879', w / 2, h - 10)
  } else {
    ctx.font = '700 10px Georgia, serif'
    ctx.textAlign = 'left'
    ctx.fillText('18 CARBON CELLS', 12, 38)
    ctx.fillText('113 → 140 Ω', 12, 60)
    ctx.fillText('≈ ½ CANDLE POWER', 12, 82)
    ctx.fillText('13½ h: CELLS INCREASED', 12, 104)
    ctx.fillText('≈1 h LATER: BULB CRACKED', 12, 126)
  }
  return toTexture(canvas)
}

/** Oak plank grain for the 1879 board floor — long grain strokes with
 *  occasional knots, tiled along the board length. Era-safe (generic
 *  wood; the 1904 workshop keeps its own cached painter). */
let plankGrainCache: THREE.CanvasTexture | null = null
export function makePlankGrainTexture(): THREE.CanvasTexture {
  if (plankGrainCache) return plankGrainCache
  const { canvas, ctx } = makeCanvas(128, 128)
  ctx.fillStyle = '#ffffff' // instance colors carry the oak tone
  ctx.fillRect(0, 0, 128, 128)
  // long grain strokes running with the board (v direction)
  for (let i = 0; i < 46; i++) {
    const x = Math.random() * 128
    const w = 0.6 + Math.random() * 1.6
    const dark = Math.random() > 0.5
    ctx.strokeStyle = dark
      ? `rgba(122,92,56,${0.1 + Math.random() * 0.16})`
      : `rgba(214,186,140,${0.12 + Math.random() * 0.14})`
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(x, -4)
    let cx = x
    for (let y = 0; y <= 136; y += 12) {
      cx += (Math.random() - 0.5) * 3.2
      ctx.lineTo(cx, y)
    }
    ctx.stroke()
  }
  // a couple of small knots
  for (let i = 0; i < 2; i++) {
    const x = 24 + Math.random() * 80
    const y = 20 + Math.random() * 88
    const g = ctx.createRadialGradient(x, y, 0, x, y, 7)
    g.addColorStop(0, 'rgba(96,70,42,0.5)')
    g.addColorStop(1, 'rgba(96,70,42,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = toTexture(canvas, true)
  // boards are ~2.6–5.5 m long segments sharing one unit box: 3 tiles
  // along the run keeps grain density plausible across the length range
  tex.repeat.set(1, 3)
  plankGrainCache = tex
  return tex
}

function lcg(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const charcoalGrain = new Map<number, THREE.CanvasTexture>()
/** Longitudinal fissures and pores on the cut charcoal rods. */
export function makeCharcoalGrain(size: number) {
  const cached = charcoalGrain.get(size)
  if (cached) return cached
  const { canvas, ctx } = makeCanvas(size, size)
  const random = lcg(1808)
  ctx.fillStyle = '#afaaa1'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < size; i++) {
    const x = random() * size, y = random() * size
    ctx.strokeStyle = i % 4 ? '#77746e' : '#d1cabe'
    ctx.lineWidth = 0.3 + random() * 1.3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 0.6, y + size * 0.05)
    ctx.lineTo(x + random() * 1.6, y + size * (0.08 + random() * 0.21))
    ctx.stroke()
    ctx.fillStyle = '#68645e'
    ctx.fillRect(random() * size, random() * size, 1.4, 2.2)
  }
  const map = toTexture(canvas, true)
  charcoalGrain.set(size, map)
  return map
}

const brushedMetalCache = new Map<number, THREE.CanvasTexture>()
/** Directional lathe/brush micro-grooves for brass & steel bump/roughness maps. */
export function makeBrushedMetalTexture(size = 128): THREE.CanvasTexture {
  const hit = brushedMetalCache.get(size)
  if (hit) return hit
  const { canvas, ctx } = makeCanvas(size, size)
  const rnd = lcg(0x71b2)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  const lines = Math.round(size * 1.4)
  for (let i = 0; i < lines; i++) {
    const y = rnd() * size
    const v = rnd() > 0.5 ? 215 : 42
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.06 + rnd() * 0.09})`
    ctx.lineWidth = 0.6 + rnd() * 0.9
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y + (rnd() - 0.5) * 1.5)
    ctx.stroke()
  }
  const tex = toTexture(canvas, true)
  tex.colorSpace = THREE.NoColorSpace
  tex.repeat.set(2, 2)
  brushedMetalCache.set(size, tex)
  return tex
}

const oakBumpCache = new Map<number, THREE.CanvasTexture>()
/** Neutral-grey wood grain relief map so tinted bench timber catches grazing light. */
export function makeOakGrainBumpTexture(size = 128): THREE.CanvasTexture {
  const hit = oakBumpCache.get(size)
  if (hit) return hit
  const { canvas, ctx } = makeCanvas(size, size)
  const rnd = lcg(0x3a91)
  ctx.fillStyle = '#828282'
  ctx.fillRect(0, 0, size, size)
  const strokes = Math.round(size * 0.45)
  for (let i = 0; i < strokes; i++) {
    const y0 = rnd() * size
    const tone = rnd() > 0.45 ? 48 : 205
    ctx.strokeStyle = `rgba(${tone},${tone},${tone},${0.08 + rnd() * 0.14})`
    ctx.lineWidth = 0.7 + rnd() * 1.4
    ctx.beginPath()
    ctx.moveTo(-2, y0)
    let y = y0
    for (let x = 0; x <= size + 8; x += 14) {
      y += (rnd() - 0.5) * 3.5
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  const tex = toTexture(canvas, true)
  tex.colorSpace = THREE.NoColorSpace
  tex.repeat.set(2, 2)
  oakBumpCache.set(size, tex)
  return tex
}

const labEnamelCache = new Map<number, THREE.CanvasTexture>()
/** Subtle stippled laboratory wall/bench surface finish (white-tinted for color multiply). */
export function makeLabEnamelTexture(size = 128): THREE.CanvasTexture {
  const hit = labEnamelCache.get(size)
  if (hit) return hit
  const { canvas, ctx } = makeCanvas(size, size)
  const rnd = lcg(0x1938)
  ctx.fillStyle = '#f4f2ec'
  ctx.fillRect(0, 0, size, size)
  const specks = Math.round((size * size) / 14)
  for (let i = 0; i < specks; i++) {
    const d = rnd() > 0.5 ? 255 : 210
    ctx.fillStyle = `rgba(${d},${d - 2},${d - 6},${0.04 + rnd() * 0.06})`
    ctx.fillRect(rnd() * size, rnd() * size, 1.5, 1.5)
  }
  const tex = toTexture(canvas, true)
  tex.repeat.set(3, 3)
  labEnamelCache.set(size, tex)
  return tex
}
