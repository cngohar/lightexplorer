'use client'

import type { StateCreator } from 'zustand'
import { persistQualityPref, tierToQuality } from '@/lib/device-capability'
import { BOOT } from '../boot'
import type { ExplorerState, QualitySetting, SettingsSlice } from '../types'

type SettingsCreator = StateCreator<ExplorerState, [], [], SettingsSlice>

export const createSettingsSlice: SettingsCreator = (set) => ({
  muted: false,
  quality: BOOT.quality,
  effectiveQuality: BOOT.effective,
  detectedTier: BOOT.tier,

  setMuted: (v) => {
    try {
      window.localStorage.setItem('le-audio-muted', v ? '1' : '0')
    } catch {
      /* storage unavailable — preference is session-only */
    }
    set({ muted: v })
  },
  setQuality: (q: QualitySetting) => {
    persistQualityPref(q)
    set((s) => ({
      quality: q,
      // An explicit choice immediately becomes the applied quality;
      // 'auto' hands control back to device tier + the FPS probe.
      effectiveQuality: q === 'auto' ? tierToQuality(s.detectedTier) : q,
    }))
  },
  setEffectiveQuality: (q) => set({ effectiveQuality: q }),
})
