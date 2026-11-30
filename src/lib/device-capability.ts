'use client'

/**
 * Device capability detection — classifies the visitor's hardware into
 * three tiers BEFORE the 3D laboratory mounts, so low-end PCs, phones
 * and tablets start in a graphics mode they can actually sustain
 * instead of stuttering until the runtime FPS probe reacts.
 *
 * Signals (all cheap, synchronous, no downloads):
 *  - WebGL renderer string (WEBGL_debug_renderer_info): software
 *    rasterizers, integrated GPUs, discrete GPUs, mobile SoC GPUs
 *  - navigator.hardwareConcurrency / navigator.deviceMemory
 *  - form factor: coarse pointer + touch (phones & tablets)
 *
 * Tier contract:
 *  0 — modest   → 'low'    detail (essential effects, no shadows,
 *                            reduced resolution, no transmission glass)
 *  1 — mainstream → 'medium' detail (most effects, lighter shadows)
 *  2 — high-performance → 'high' detail (everything)
 *
 * The result is memoized for the page lifetime. The temporary WebGL
 * context used for the renderer string is destroyed immediately.
 */

export type DeviceTier = 0 | 1 | 2

/** Rasterizers that never reach interactive framerates on this scene. */
const SOFTWARE_GPU =
  /swiftshader|llvmpipe|softpipe|software rasterizer|basic render|angle \(software|blitter|opengl \(via software/

/** Discrete / flagship-class GPUs — safe to run the full detail mode. */
const STRONG_GPU =
  /nvidia|geforce|quadro|rtx|gtx|radeon (rx|pro|vii)|firepro|intel (arc|iris)|apple m[1-9]|apple a1[5-9]|apple a2[0-9]|adreno (7|8)[0-9][0-9]|mali-g7[2-9]|mali-g9[0-9]/

/** Weak-but-real GPUs (older integrated, budget mobile) — cap at medium. */
const WEAK_GPU =
  /intel (hd|uhd) graphics|hd graphics [2-6]|radeon (vega|6[0-9]{2}m)|radeon\(tm\) [5-8][0-9]{2}|adreno [1-6][0-9][0-9]|powervr|videocore|vivante|apple a[0-9] |apple a[1-9]$/;

/** Phones & tablets: coarse primary pointer + touch capability. */
function isMobileLike(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const coarse =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  const touch = navigator.maxTouchPoints || 0
  const uaMobile = /android|iphone|ipad|ipod|mobile|silk|kindle|tablet|nintendo/i.test(ua)
  // iPadOS 13+ masquerades as desktop Safari — expose it via touch points.
  const iPadOS = /macintosh/i.test(ua) && touch > 1
  return coarse && (uaMobile || iPadOS || touch > 1)
}

function hardwareCores(): number {
  if (typeof navigator === 'undefined') return 4
  return navigator.hardwareConcurrency || 4
}

function deviceMemoryGb(): number {
  if (typeof navigator === 'undefined') return 4
  return (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4
}

/** Renderer string from a throwaway WebGL context ('' when unavailable). */
function gpuRendererString(): string {
  if (typeof document === 'undefined') return ''
  let gl: WebGLRenderingContext | null = null
  try {
    const canvas = document.createElement('canvas')
    gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return 'no-webgl'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const raw = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER))
    return raw.toLowerCase()
  } catch {
    return ''
  } finally {
    // Release the probe context right away (mobile GPUs are stingy).
    try {
      ;(gl as WebGLRenderingContext & { getExtension: (n: string) => unknown })
        .getExtension('WEBGL_lose_context')
        ?.loseContext?.()
    } catch {
      /* nothing to release */
    }
  }
}

let cachedTier: DeviceTier | null = null

/** Detect (once) and classify this device. SSR-safe → defaults to 1. */
export function detectDeviceTier(): DeviceTier {
  if (cachedTier !== null) return cachedTier
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return (cachedTier = 1)
  }

  const gpu = gpuRendererString()
  const cores = hardwareCores()
  const mem = deviceMemoryGb()
  const mobile = isMobileLike()

  let tier: DeviceTier
  if (gpu === 'no-webgl' || SOFTWARE_GPU.test(gpu) || cores <= 2 || mem <= 2) {
    // Software rasterizer or starved hardware — the floor tier.
    tier = 0
  } else if (mobile) {
    // Phones & tablets default to the light mode; only genuinely
    // flagship SoCs (A15+/M-series, Adreno 7xx/8xx) earn full detail.
    tier = STRONG_GPU.test(gpu) && cores >= 6 ? 2 : 0
  } else if (STRONG_GPU.test(gpu)) {
    tier = 2
  } else if (cores >= 8 && mem >= 8) {
    tier = 2
  } else if (WEAK_GPU.test(gpu)) {
    tier = 1
  } else {
    // Unknown integrated-class desktop GPU — mainstream is the safe bet.
    tier = 1
  }

  cachedTier = tier
  return tier
}

/** Human label for the settings menu. */
export function deviceTierLabel(tier: DeviceTier): string {
  return tier === 2 ? 'High-performance' : tier === 1 ? 'Mainstream' : 'Low-end'
}

/** Tier → the quality mode it should boot into. */
export function tierToQuality(tier: DeviceTier): 'low' | 'medium' | 'high' {
  return tier === 2 ? 'high' : tier === 1 ? 'medium' : 'low'
}

export const QUALITY_PREF_KEY = 'le-quality'

/** Persisted preference ('auto' | 'low' | 'medium' | 'high') or null. */
export function readQualityPref(): 'auto' | 'low' | 'medium' | 'high' | null {
  try {
    const v = window.localStorage.getItem(QUALITY_PREF_KEY)
    return v === 'auto' || v === 'low' || v === 'medium' || v === 'high' ? v : null
  } catch {
    return null // private mode / storage disabled — session-only default
  }
}

/** Persist the user's quality preference (silently no-ops when unavailable). */
export function persistQualityPref(pref: 'auto' | 'low' | 'medium' | 'high') {
  try {
    window.localStorage.setItem(QUALITY_PREF_KEY, pref)
  } catch {
    /* storage unavailable — preference is session-only */
  }
}
