'use client'

/**
 * period-textures — procedural canvas textures for the 1904 workshop's
 * realism pass. Zero external assets; every factory is drawn once and
 * cached at module level, so the whole scene shares a handful of small
 * canvases (SwiftShader / low-tier friendly).
 *
 * Design language: aged, hand-made, slightly dirty — machine-perfect
 * surfaces would break the c. 1904 illusion.
 */

import * as THREE from 'three'

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, canvasCtx: canvas.getContext('2d')! }
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
  }
  return tex
}

/** Deterministic pseudo-random (same grain every reload — no shimmer). */
function mulberry(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache = new Map<string, THREE.CanvasTexture>()
function cached(key: string, build: () => THREE.CanvasTexture) {
  let tex = cache.get(key)
  if (!tex) {
    tex = build()
    cache.set(key, tex)
  }
  return tex
}

// ── Wood ─────────────────────────────────────────────────────

/**
 * Aged plank wood: long grain bands, wavy grain lines, occasional
 * knots and worn scuffs. Used for floor, benches, crates, tool handles.
 */
export function woodTexture(
  base = '#a8805a',
  dark = '#6e4f30',
  seed = 7,
): THREE.CanvasTexture {
  return cached(`wood-${base}-${dark}-${seed}`, () => {
    const S = 256
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)

    ctx.fillStyle = base
    ctx.fillRect(0, 0, S, S)

    // broad tonal bands along the grain (horizontal)
    for (let i = 0; i < 9; i++) {
      const y = rnd() * S
      const h = 10 + rnd() * 34
      ctx.fillStyle = `rgba(${40 + rnd() * 40},${28 + rnd() * 30},${14 + rnd() * 22},${0.05 + rnd() * 0.09})`
      ctx.fillRect(0, y, S, h)
    }
    // wavy grain lines — long meandering strokes
    ctx.lineWidth = 1
    for (let i = 0; i < 26; i++) {
      const y0 = rnd() * S
      ctx.strokeStyle = `rgba(58,40,22,${0.1 + rnd() * 0.16})`
      ctx.beginPath()
      ctx.moveTo(-4, y0)
      let y = y0
      for (let x = 0; x <= S; x += 22) {
        y += (rnd() - 0.5) * 5
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    // a couple of knots
    const knots = 1 + Math.floor(rnd() * 2)
    for (let k = 0; k < knots; k++) {
      const kx = 30 + rnd() * (S - 60)
      const ky = 30 + rnd() * (S - 60)
      for (let r = 9; r > 1; r -= 2.2) {
        ctx.beginPath()
        ctx.ellipse(kx, ky, r * 1.7, r, rnd() * 0.4, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(48,32,16,${0.16 + (9 - r) * 0.03})`
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(44,30,14,0.5)'
      ctx.beginPath()
      ctx.ellipse(kx, ky, 2.4, 1.7, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    // scuffs and wear specks
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,240,214' : '40,26,12'},${0.03 + rnd() * 0.05})`
      ctx.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 5, 1)
    }
    // faint plank end-joint shading (helps planks read as boards)
    ctx.fillStyle = 'rgba(30,20,10,0.10)'
    ctx.fillRect(0, 0, 2, S)
    ctx.fillRect(S - 2, 0, 2, S)

    return toTexture(canvas)
  })
}

// ── Plaster ──────────────────────────────────────────────────

/** Aged lime plaster: mottled wash, hairline cracks, patchy repairs. */
export function plasterTexture(seed = 11): THREE.CanvasTexture {
  return cached(`plaster-${seed}`, () => {
    const S = 256
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)

    ctx.fillStyle = '#e7dab9'
    ctx.fillRect(0, 0, S, S)
    // mottling
    for (let i = 0; i < 220; i++) {
      const r = 4 + rnd() * 26
      ctx.fillStyle = `rgba(${rnd() > 0.5 ? '186,166,124' : '242,233,206'},${0.05 + rnd() * 0.07})`
      ctx.beginPath()
      ctx.arc(rnd() * S, rnd() * S, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // hairline cracks — kept faint and SHORT so the tiled texture reads
    // as aged plaster, not pencil scribbles (they were long, dark polylines
    // that repeated into a wall of squiggles at grazing light)
    for (let i = 0; i < 5; i++) {
      let x = rnd() * S
      let y = rnd() * S
      ctx.strokeStyle = `rgba(112,94,66,${0.08 + rnd() * 0.07})`
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(x, y)
      const steps = 4 + Math.floor(rnd() * 4)
      for (let sIdx = 0; sIdx < steps; sIdx++) {
        x += (rnd() - 0.5) * 16
        y += (rnd() - 0.3) * 13
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    // trowel streaks
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = `rgba(255,248,228,${0.04 + rnd() * 0.05})`
      ctx.lineWidth = 3 + rnd() * 7
      ctx.beginPath()
      const y = rnd() * S
      ctx.moveTo(0, y)
      ctx.quadraticCurveTo(S / 2, y + (rnd() - 0.5) * 24, S, y + (rnd() - 0.5) * 18)
      ctx.stroke()
    }
    return toTexture(canvas)
  })
}

/** Fine surface wear for reconstructed outdoor yards and paths. */
// shortcut: exact site paving is undocumented, replace when archaeology or period site photography resolves it.
export function groundGrainTexture(seed = 1879): THREE.CanvasTexture {
  return cached(`ground-${seed}`, () => {
    const S = 256
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)
    ctx.fillStyle = '#c1b7a3'
    ctx.fillRect(0, 0, S, S)
    for (let i = 0; i < 900; i++) {
      const shade = rnd() > 0.52 ? '255,248,229' : '56,48,38'
      ctx.fillStyle = `rgba(${shade},${0.025 + rnd() * 0.1})`
      const size = 0.5 + rnd() * 2
      ctx.fillRect(rnd() * S, rnd() * S, size, size)
    }
    return toTexture(canvas, 32, 32)
  })
}

// ── Brick ────────────────────────────────────────────────────

/**
 * Fire-brick masonry for the muffle furnace: offset brick rows,
 * recessed mortar joints, per-brick tonal variation and a soot bloom
 * that darkens the lower half toward the door mouth.
 */
export function brickTexture(seed = 5, yellow = false): THREE.CanvasTexture {
  return cached(`brick-${seed}-${yellow}`, () => {
    const W = 512
    const H = 384
    const { canvas, canvasCtx: ctx } = makeCanvas(W, H)
    const rnd = mulberry(seed)

    // mortar bed
    ctx.fillStyle = yellow ? '#b3a184' : '#b5a58e'
    ctx.fillRect(0, 0, W, H)

    const rows = 6
    const bh = H / rows
    const bw = 84
    const gap = 5
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : -bw / 2
      for (let cx = offset; cx < W; cx += bw + gap) {
        const heat = 1 - r / rows // upper bricks stay cleaner
        const tone = yellow ? 0.88 + rnd() * 0.24 : 0.72 + rnd() * 0.5
        const rr = Math.floor((yellow ? 195 : 158) * tone)
        const gg = Math.floor((yellow ? 162 : 92) * tone * (0.9 + heat * 0.12))
        const bb = Math.floor((yellow ? 104 : 64) * tone)
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`
        ctx.fillRect(cx + gap / 2, r * bh + gap / 2, bw, bh - gap)
        // inner shading — aged, chipped corners
        ctx.strokeStyle = `rgba(60,34,18,${0.22 + rnd() * 0.16})`
        ctx.lineWidth = 2
        ctx.strokeRect(cx + gap / 2 + 1, r * bh + gap / 2 + 1, bw - 2, bh - gap - 2)
        if (rnd() > 0.72) {
          // chip
          ctx.fillStyle = 'rgba(148,128,102,0.5)'
          ctx.fillRect(cx + gap / 2 + rnd() * bw * 0.7, r * bh + gap / 2, 6 + rnd() * 8, 3 + rnd() * 4)
        }
        // speckle
        for (let sIdx = 0; sIdx < 7; sIdx++) {
          ctx.fillStyle = `rgba(52,28,14,${0.06 + rnd() * 0.1})`
          ctx.fillRect(cx + gap / 2 + rnd() * bw, r * bh + gap / 2 + rnd() * (bh - gap), 2, 2)
        }
      }
    }
    if (!yellow) {
      // soot bloom rising from the bottom center (door area)
      const soot = ctx.createRadialGradient(W / 2, H, 20, W / 2, H, H * 0.85)
      soot.addColorStop(0, 'rgba(24,18,12,0.78)')
      soot.addColorStop(0.5, 'rgba(30,22,14,0.34)')
      soot.addColorStop(1, 'rgba(30,22,14,0)')
      ctx.fillStyle = soot
      ctx.fillRect(0, 0, W, H)
    }
    return toTexture(canvas)
  })
}

// ── Metals ───────────────────────────────────────────────────

/**
 * Drawn brass sheet: horizontal brush streaks, tarnish bloom patches
 * and edge grime. Multiplied over the material color.
 */
export function brassTexture(seed = 3): THREE.CanvasTexture {
  return cached(`brass-${seed}`, () => {
    const S = 128
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)

    ctx.fillStyle = '#b08d57'
    ctx.fillRect(0, 0, S, S)
    // brushed streaks
    for (let i = 0; i < 70; i++) {
      const y = rnd() * S
      const bright = rnd() > 0.5
      ctx.strokeStyle = bright
        ? `rgba(226,196,138,${0.1 + rnd() * 0.22})`
        : `rgba(96,70,38,${0.08 + rnd() * 0.18})`
      ctx.lineWidth = 0.7 + rnd() * 1.3
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(S, y + (rnd() - 0.5) * 4)
      ctx.stroke()
    }
    // tarnish patches
    for (let i = 0; i < 9; i++) {
      const x = rnd() * S
      const y = rnd() * S
      const r = 8 + rnd() * 22
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(82,64,34,${0.14 + rnd() * 0.2})`)
      g.addColorStop(1, 'rgba(82,64,34,0)')
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    return toTexture(canvas, 3, 1)
  })
}

/** Dark oiled steel / cast iron with horizontal drag marks. */
export function steelTexture(seed = 9): THREE.CanvasTexture {
  return cached(`steel-${seed}`, () => {
    const S = 128
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)

    ctx.fillStyle = '#5a5f66'
    ctx.fillRect(0, 0, S, S)
    for (let i = 0; i < 56; i++) {
      const y = rnd() * S
      ctx.strokeStyle = rnd() > 0.5
        ? `rgba(150,158,168,${0.08 + rnd() * 0.16})`
        : `rgba(30,33,38,${0.1 + rnd() * 0.16})`
      ctx.lineWidth = 0.6 + rnd() * 1.4
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(S, y + (rnd() - 0.5) * 3)
      ctx.stroke()
    }
    // oil stains
    for (let i = 0; i < 5; i++) {
      const x = rnd() * S
      const y = rnd() * S
      const r = 10 + rnd() * 20
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(18,18,20,${0.12 + rnd() * 0.16})`)
      g.addColorStop(1, 'rgba(18,18,20,0)')
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    return toTexture(canvas, 2, 2)
  })
}

// ── Gauge dials ──────────────────────────────────────────────

/**
 * Ivory gauge face with printed scale: arc of tick marks, numerals,
 * red caution wedge and a small caption — the kind of dial a 1904
 * European instrument maker would ship.
 */
export function dialTexture(caption = 'AMPERES', seed = 2): THREE.CanvasTexture {
  return cached(`dial-${caption}-${seed}`, () => {
    const S = 256
    const { canvas, canvasCtx: ctx } = makeCanvas(S, S)
    const rnd = mulberry(seed)
    const cx = S / 2
    const cy = S / 2

    // aged ivory face
    ctx.fillStyle = '#f2ead4'
    ctx.fillRect(0, 0, S, S)
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(140,112,70,${0.02 + rnd() * 0.04})`
      ctx.beginPath()
      ctx.arc(rnd() * S, rnd() * S, 2 + rnd() * 10, 0, Math.PI * 2)
      ctx.fill()
    }

    // scale arc from 225° to -45° (sweep left → right)
    const R = S * 0.36
    ctx.strokeStyle = '#3b3226'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(cx, cy, R, Math.PI * 0.75, Math.PI * 0.25, false)
    ctx.stroke()

    // major ticks + numerals 0..10, minor ticks between
    ctx.fillStyle = '#3b3226'
    ctx.strokeStyle = '#3b3226'
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 - (i / 10) * Math.PI * 0.5
      const cosA = Math.cos(a)
      const sinA = -Math.sin(a)
      const long = i % 2 === 0
      ctx.lineWidth = long ? 2.4 : 1.2
      ctx.beginPath()
      ctx.moveTo(cx + cosA * R, cy + sinA * R)
      ctx.lineTo(cx + cosA * (R - (long ? 16 : 9)), cy + sinA * (R - (long ? 16 : 9)))
      ctx.stroke()
      if (long) {
        ctx.font = 'bold 17px Georgia, serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(i / 2), cx + cosA * (R - 28), cy + sinA * (R - 28))
      }
    }
    // red caution wedge near full deflection — drawn with the SAME -y
    // convention as the ticks so it hugs the "10" end at upper-right
    ctx.strokeStyle = '#8a2a1a'
    ctx.lineWidth = 5
    ctx.beginPath()
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI * (0.25 + (k / 6) * 0.09)
      const wx = cx + Math.cos(a) * (R + 4)
      const wy = cy - Math.sin(a) * (R + 4)
      if (k === 0) ctx.moveTo(wx, wy)
      else ctx.lineTo(wx, wy)
    }
    ctx.stroke()

    // caption
    ctx.fillStyle = '#5a4a36'
    ctx.font = 'italic 15px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(caption, cx, cy + 52)
    // maker line
    ctx.font = '10px Georgia, serif'
    ctx.fillStyle = '#8a7a5c'
    ctx.fillText('BUDAPEST', cx, cy + 70)

    return toTexture(canvas)
  })
}

/** Engraved brass plate for the accumulator box. */
export function brassLabelTexture(lines: string[]): THREE.CanvasTexture {
  return cached(`brasslabel-${lines.join('|')}`, () => {
    const W = 256
    const H = 128
    const { canvas, canvasCtx: ctx } = makeCanvas(W, H)
    const rnd = mulberry(21)

    ctx.fillStyle = '#a8894e'
    ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 50; i++) {
      ctx.strokeStyle = `rgba(${rnd() > 0.5 ? '226,196,138' : '92,68,36'},${0.08 + rnd() * 0.14})`
      ctx.lineWidth = 0.8
      const y = rnd() * H
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y + (rnd() - 0.5) * 3)
      ctx.stroke()
    }
    // screw dots in corners
    for (const [sx, sy] of [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]]) {
      ctx.fillStyle = '#6e5528'
      ctx.beginPath()
      ctx.arc(sx, sy, 4.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(50,36,16,0.8)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(sx - 3, sy)
      ctx.lineTo(sx + 3, sy)
      ctx.stroke()
    }
    // engraved text (dark stroke + light offset = stamped look)
    ctx.textAlign = 'center'
    const n = lines.length
    lines.forEach((line, i) => {
      const y = H / 2 + (i - (n - 1) / 2) * 30
      ctx.font = `bold ${i === 0 ? 26 : 17}px Georgia, serif`
      ctx.fillStyle = 'rgba(240,224,186,0.55)'
      ctx.fillText(line, W / 2 + 1, y + 1)
      ctx.fillStyle = '#4a3818'
      ctx.fillText(line, W / 2, y)
    })
    return toTexture(canvas)
  })
}
