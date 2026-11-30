'use client'

/**
 * Explorer quality tiers — the single source of truth every 3D feature
 * gates against. Three levels (low / medium / high) with concrete
 * mappings for resolution, shadow maps and effect toggles, plus small
 * React hooks so scene components subscribe with primitive selectors
 * only (zustand v5 snapshot safety).
 *
 * Tier contract — each mode is its own art direction, not just
 * "fewer effects":
 *  low    — 'baked / stylized' look: fake blob shadows (zero shadow-map
 *           passes), warm light pools instead of dynamic glow, alpha
 *           glass, no per-frame particles, reduced dpr, MSAA off
 *  medium — 'grounded realism': dust/steam/glow particles, bloom halos,
 *           1024px shadows + soft ContactShadows AO, MSAA on
 *  high   — 'premium': everything medium has, plus dense double dust
 *           fields, sparkles drifting in the light shaft, 512px contact
 *           grounding, 2048px shadows, full halo stack, native+ dpr
 */

import { useExplorer, type EffectiveQuality } from '@/lib/explorer-store'
import {
  detectDeviceTier,
  readQualityPref,
  tierToQuality,
} from '@/lib/device-capability'

export type QualityRank = 0 | 1 | 2

export const QUALITY_RANK: Record<EffectiveQuality, QualityRank> = {
  low: 0,
  medium: 1,
  high: 2,
}

export function rankOf(q: EffectiveQuality): QualityRank {
  return QUALITY_RANK[q]
}

/** Reactive rank (0–2) of the quality actually applied to the scene. */
export function useQualityRank(): QualityRank {
  return useExplorer((s) => QUALITY_RANK[s.effectiveQuality])
}

/** Reactive gate — true while the applied quality is `min` or above. */
export function useQualityAtLeast(min: QualityRank): boolean {
  return useExplorer((s) => QUALITY_RANK[s.effectiveQuality] >= min)
}

/** Device pixel ratio window per tier (R3F clamps & scales internally). */
export const DPR_BY_QUALITY: Record<EffectiveQuality, [number, number]> = {
  low: [0.6, 0.85],
  medium: [0.75, 1.25],
  high: [1, 1.75],
}

// ── Per-mode tuning constants ────────────────────────────────
// Centralized so the DprGovernor / QualityProbe and any future
// consumers share one source of truth for thresholds.

/** EMA fps below which the governor steps the dpr DOWN one rung. */
export const DPR_DROP_FPS = 34
/** EMA fps above which the governor steps the dpr UP one rung. */
export const DPR_RAISE_FPS = 57
/** Window mean fps that (twice in a row) earns an AUTO promotion. */
export const AUTO_PROMOTE_FPS = 52
/** Window mean fps that demotes AUTO one level (single window). */
export const AUTO_DEMOTE_HIGH_FPS = 32
export const AUTO_DEMOTE_MEDIUM_FPS = 22
/** A window containing any frame slower than this is discarded —
 *  one GC pause / tab throttle must never trigger a demotion. */
export const HITCH_FRAME_SECONDS = 0.12

/** Directional shadow map size per tier (0 = shadows disabled). */
export const SHADOW_SIZE_BY_QUALITY: Record<EffectiveQuality, 0 | 1024 | 2048> = {
  low: 0,
  medium: 1024,
  high: 2048,
}

/**
 * Quality to boot the canvas into, resolved once at module load:
 * an explicit persisted preference wins; otherwise the device tier
 * decides. SSR-safe (returns 'medium' on the server — the value is
 * only ever *used* inside the browser's WebGL context attributes).
 */
export function resolveInitialEffectiveQuality(): EffectiveQuality {
  if (typeof window === 'undefined') return 'medium'
  const pref = readQualityPref()
  if (pref && pref !== 'auto') return pref
  return tierToQuality(detectDeviceTier())
}
