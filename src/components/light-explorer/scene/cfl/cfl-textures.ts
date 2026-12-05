'use client'

import * as THREE from 'three'

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d')! }
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
  }
  return tex
}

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

/** Dutch red-brown clinker brickwork with mortar beds and mild base weathering. */
export function terneuzenBrickTexture(): THREE.CanvasTexture {
  return cached('cfl-brick', () => {
    const W = 512
    const H = 384
    const { canvas, ctx } = makeCanvas(W, H)
    const rnd = mulberry(1980)

    ctx.fillStyle = '#a49b8d'
    ctx.fillRect(0, 0, W, H)

    const rows = 8
    const bh = H / rows
    const bw = 72
    const gap = 4
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : -bw / 2
      for (let cx = offset; cx < W; cx += bw + gap) {
        const tone = 0.8 + rnd() * 0.36
        const rr = Math.min(220, Math.floor(146 * tone))
        const gg = Math.min(180, Math.floor(86 * tone))
        const bb = Math.min(150, Math.floor(68 * tone))
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`
        ctx.fillRect(cx + gap / 2, r * bh + gap / 2, bw, bh - gap)
        ctx.strokeStyle = `rgba(62,38,28,${0.18 + rnd() * 0.14})`
        ctx.lineWidth = 1.5
        ctx.strokeRect(cx + gap / 2 + 1, r * bh + gap / 2 + 1, bw - 2, bh - gap - 2)
        for (let s = 0; s < 6; s++) {
          ctx.fillStyle = `rgba(42,26,20,${0.06 + rnd() * 0.09})`
          ctx.fillRect(cx + gap / 2 + rnd() * bw, r * bh + gap / 2 + rnd() * (bh - gap), 2, 2)
        }
      }
    }
    const damp = ctx.createLinearGradient(0, H * 0.72, 0, H)
    damp.addColorStop(0, 'rgba(46,56,48,0)')
    damp.addColorStop(1, 'rgba(46,56,48,0.28)')
    ctx.fillStyle = damp
    ctx.fillRect(0, H * 0.72, W, H * 0.28)
    return toTexture(canvas, 4, 2)
  })
}

/** Ribbed galvanized industrial cladding for the 1985 warehouse. */
export function corrugatedCladdingTexture(): THREE.CanvasTexture {
  return cached('cfl-cladding', () => {
    const W = 256
    const H = 256
    const { canvas, ctx } = makeCanvas(W, H)
    const rnd = mulberry(1985)

    for (let x = 0; x < W; x++) {
      const wave = 0.5 + 0.5 * Math.sin((x / W) * Math.PI * 2 * 16)
      const v = Math.round(138 + wave * 34 + (rnd() - 0.5) * 6)
      ctx.fillStyle = `rgb(${v - 4},${v + 2},${v + 6})`
      ctx.fillRect(x, 0, 1, H)
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(60,72,80,${0.03 + rnd() * 0.06})`
      ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 10 + rnd() * 24)
    }
    return toTexture(canvas, 3, 1)
  })
}

/** Poured factory concrete floor with aggregate speckle, expansion joints, and cart scuffs. */
export function concreteFloorTexture(): THREE.CanvasTexture {
  return cached('cfl-concrete-floor', () => {
    const S = 512
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(1989)

    ctx.fillStyle = '#9ea5a4'
    ctx.fillRect(0, 0, S, S)

    for (let i = 0; i < 160; i++) {
      const r = 6 + rnd() * 34
      ctx.fillStyle = `rgba(${rnd() > 0.5 ? '130,138,138' : '176,182,180'},${0.04 + rnd() * 0.06})`
      ctx.beginPath()
      ctx.arc(rnd() * S, rnd() * S, r, 0, Math.PI * 2)
      ctx.fill()
    }
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(${rnd() > 0.45 ? '70,76,78' : '218,224,222'},${0.06 + rnd() * 0.1})`
      ctx.fillRect(rnd() * S, rnd() * S, 1.5, 1.5)
    }
    // Expansion joint grid
    ctx.strokeStyle = 'rgba(72,78,80,0.34)'
    ctx.lineWidth = 2
    ctx.strokeRect(1, 1, S - 2, S - 2)
    ctx.beginPath()
    ctx.moveTo(S / 2, 0)
    ctx.lineTo(S / 2, S)
    ctx.moveTo(0, S / 2)
    ctx.lineTo(S, S / 2)
    ctx.stroke()

    // Subtle wheel scuffs
    for (let i = 0; i < 10; i++) {
      ctx.strokeStyle = `rgba(60,64,66,${0.05 + rnd() * 0.06})`
      ctx.lineWidth = 3 + rnd() * 4
      ctx.beginPath()
      const y = rnd() * S
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(S * 0.3, y + (rnd() - 0.5) * 28, S * 0.7, y + (rnd() - 0.5) * 28, S, y)
      ctx.stroke()
    }
    return toTexture(canvas, 4, 3)
  })
}

/** 1980s speckled phenolic/linoleum workbench top with tool wear & faint scratches. */
export function benchLaminateTexture(): THREE.CanvasTexture {
  return cached('cfl-bench-laminate', () => {
    const S = 256
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(42)

    ctx.fillStyle = '#dad7cb'
    ctx.fillRect(0, 0, S, S)
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(${rnd() > 0.5 ? '115,112,102' : '244,242,234'},${0.08 + rnd() * 0.12})`
      ctx.fillRect(rnd() * S, rnd() * S, 1.5, 1.5)
    }
    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = `rgba(92,88,78,${0.08 + rnd() * 0.1})`
      ctx.lineWidth = 0.8
      ctx.beginPath()
      const x = rnd() * S
      const y = rnd() * S
      ctx.moveTo(x, y)
      ctx.lineTo(x + (rnd() - 0.5) * 34, y + (rnd() - 0.5) * 18)
      ctx.stroke()
    }
    return toTexture(canvas, 2, 2)
  })
}

/** Stamped corrugated cardboard carton texture for 1985 warehouse & dispatch. */
export function cartonTexture(label = 'PHILIPS SL 18W'): THREE.CanvasTexture {
  return cached(`cfl-carton-${label}`, () => {
    const W = 256
    const H = 256
    const { canvas, ctx } = makeCanvas(W, H)
    const rnd = mulberry(88)

    ctx.fillStyle = '#c8b288'
    ctx.fillRect(0, 0, W, H)
    // Kraft paper fibers & flute lines
    for (let y = 0; y < H; y += 6) {
      ctx.fillStyle = 'rgba(120,94,54,0.06)'
      ctx.fillRect(0, y, W, 2)
    }
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = `rgba(96,72,38,${0.05 + rnd() * 0.08})`
      ctx.fillRect(rnd() * W, rnd() * H, 2, 1)
    }
    // Packing tape band & printed stencil
    ctx.fillStyle = 'rgba(218,202,164,0.65)'
    ctx.fillRect(0, 18, W, 24)
    ctx.strokeStyle = '#334654'
    ctx.lineWidth = 3
    ctx.strokeRect(18, 62, W - 36, H - 84)
    ctx.fillStyle = '#2b3b47'
    ctx.font = 'bold 21px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(label, W / 2, 118)
    ctx.font = 'bold 14px monospace'
    ctx.fillText('240V · E27 / B22', W / 2, 148)
    ctx.fillText('TERNEUZEN LINE', W / 2, 174)
    return toTexture(canvas)
  })
}

/** Fine enameled-copper wire turns for the SL-18 magnetic choke bobbin. */
export function copperWindingTexture(): THREE.CanvasTexture {
  return cached('cfl-copper-winding', () => {
    const S = 128
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(50)

    for (let y = 0; y < S; y++) {
      const turn = 0.5 + 0.5 * Math.sin((y / S) * Math.PI * 2 * 24)
      const r = Math.round(145 + turn * 55 + (rnd() - 0.5) * 10)
      const g = Math.round(78 + turn * 38)
      const b = Math.round(40 + turn * 20)
      ctx.fillStyle = `rgb(${r},${g},${b})`
      ctx.fillRect(0, y, S, 1)
    }
    return toTexture(canvas, 2, 1)
  })
}

/** Stacked silicon-steel lamination edge texture for the magnetic choke core. */
export function laminatedIronTexture(): THREE.CanvasTexture {
  return cached('cfl-laminated-iron', () => {
    const S = 128
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(61)

    for (let x = 0; x < S; x++) {
      const plate = x % 4 === 0 ? -18 : 0
      const v = Math.round(98 + plate + (rnd() - 0.5) * 14)
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 7})`
      ctx.fillRect(x, 0, 1, S)
    }
    return toTexture(canvas)
  })
}

/** Micro-granular rare-earth phosphor powder coating texture. */
export function phosphorGrainTexture(): THREE.CanvasTexture {
  return cached('cfl-phosphor-grain', () => {
    const S = 128
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(77)

    ctx.fillStyle = '#f3eee0'
    ctx.fillRect(0, 0, S, S)
    for (let i = 0; i < 1200; i++) {
      const v = Math.round(226 + rnd() * 28)
      ctx.fillStyle = `rgb(${v},${v - 3},${v - 11})`
      ctx.fillRect(rnd() * S, rnd() * S, 1.5, 1.5)
    }
    return toTexture(canvas, 3, 3)
  })
}

/** Vertical prismatic lens micro-fluting bump/color map for the SL-18 diffuser. */
export function prismaticGlassTexture(): THREE.CanvasTexture {
  return cached('cfl-prismatic-glass', () => {
    const S = 256
    const { canvas, ctx } = makeCanvas(S, S)
    for (let x = 0; x < S; x++) {
      const rib = Math.abs(((x / S) * 24) % 1 - 0.5) * 2
      const v = Math.round(188 + rib * 62)
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 2})`
      ctx.fillRect(x, 0, 1, S)
    }
    return toTexture(canvas, 2, 1)
  })
}

/** Tiled workshop dado wall wainscot texture. */
export function dadoTileTexture(): THREE.CanvasTexture {
  return cached('cfl-dado-tile', () => {
    const S = 256
    const { canvas, ctx } = makeCanvas(S, S)
    const rnd = mulberry(91)

    ctx.fillStyle = '#7e8c93'
    ctx.fillRect(0, 0, S, S)
    const step = 32
    for (let y = 0; y < S; y += step) {
      for (let x = 0; x < S; x += step) {
        const shade = Math.round(118 + rnd() * 14)
        ctx.fillStyle = `rgb(${shade - 6},${shade + 5},${shade + 10})`
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4)
      }
    }
    return toTexture(canvas, 6, 1)
  })
}
