import { detectDeviceTier, readQualityPref, tierToQuality, type DeviceTier } from '@/lib/device-capability'
import {
  DEFAULT_FILAMENT,
  filamentDef,
  isFilamentMaterialId,
  type FilamentMaterialId,
} from '@/data/filament-materials'
import { setActiveFilament } from '@/lib/explorer-physics'
import type { EffectiveQuality, QualitySetting } from './types'

/**
 * Boot quality + filament: an explicit persisted preference wins;
 * otherwise the device tier decides. Runs once at store creation
 * (SSR-safe — the detection module short-circuits to conservative
 * defaults on the server).
 */
export const BOOT: {
  tier: DeviceTier
  filament: FilamentMaterialId
  quality: QualitySetting
  effective: EffectiveQuality
} = (() => {
  const tier = detectDeviceTier()
  const pref = readQualityPref()
  // Boot filament: a persisted Materials Lab choice wins; otherwise the
  // documented 1879 carbon thread stays fitted.
  let filament: FilamentMaterialId = DEFAULT_FILAMENT
  try {
    const saved = window.localStorage.getItem('le-filament')
    if (isFilamentMaterialId(saved)) filament = saved
  } catch {
    /* storage unavailable — default filament */
  }
  setActiveFilament(filamentDef(filament).spec)
  return {
    tier,
    filament,
    quality: (pref ?? 'auto') as QualitySetting,
    effective: (pref && pref !== 'auto' ? pref : tierToQuality(tier)) as EffectiveQuality,
  }
})()
