'use client'

/**
 * AudioDirector — headless bridge between explorer store state and the
 * synthesized audio engine (`leAudio`). Renders no visual output.
 *
 * Responsibilities:
 * - Autoplay policy: create/resume the AudioContext on the first pointer
 *   or key gesture (one-time capture listeners).
 * - Restore the persisted 'le-audio-muted' preference into the store
 *   (the store always boots muted:false) and sync the engine.
 * - Diff store transitions (manual prev/next compare — zustand v5 plain
 *   subscribe) and fire the matching one-shot/loop sounds.
 * - Suspend audio while the tab is hidden; resume when visible again
 *   only if not muted (rAF already halts rendering/physics natively).
 */

import { useEffect } from 'react'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'

export default function AudioDirector() {
  useEffect(() => {
    // ── Autoplay unlock on the first user gesture (once) ──────────
    const unlock = () => leAudio.unlock()
    window.addEventListener('pointerdown', unlock, { capture: true, once: true })
    window.addEventListener('keydown', unlock, { capture: true, once: true })

    // ── Restore persisted mute before the first sound ─────────────
    try {
      if (
        window.localStorage.getItem('le-audio-muted') === '1' &&
        !useExplorer.getState().muted
      ) {
        useExplorer.getState().setMuted(true)
      }
    } catch {
      /* storage unavailable — default unmuted */
    }
    leAudio.setMuted(useExplorer.getState().muted)

    // ── Store → sound transitions (manual prev/next diffing) ──────
    const unsubscribe = useExplorer.subscribe((state, prev) => {
      if (state.view === 'fluorescent') {
        if (state.fluorescentStage !== prev.fluorescentStage) leAudio.switchClick(state.fluorescentStage === 'preheat')
      } else if (state.powered !== prev.powered) leAudio.switchClick(state.powered)

      if (state.vacuumRunning !== prev.vacuumRunning) {
        if (state.vacuumRunning) leAudio.pumpStart()
        else leAudio.pumpStop()
      }

      // The hum tightens as the vacuum deepens (pump working against
      // less air). Guarded in the engine — no-op when the loop is idle.
      if (state.vacuumLevel !== prev.vacuumLevel) leAudio.pumpWork(state.vacuumLevel)

      // sealTip already flips vacuumRunning in the same set(); pumpStop is
      // idempotent so calling it again here just guarantees the hum dies.
      if (state.sealed && !prev.sealed) {
        leAudio.pumpStop()
        leAudio.sealTing()
      }

      if (state.broken && !prev.broken) {
        if (state.view !== 'lab' || !state.vacuumRunning) leAudio.pumpStop()
        leAudio.burnout()
      }

      // Step advances during "How It Was Built" (includes -1→0 start).
      if (state.buildActive && state.buildStep > prev.buildStep) leAudio.buildTick()

      // 1913 — the gas valve breathes on open AND close (a one-shot hiss;
      // no loop to manage, unlike the vacuum pump's hum).
      if (state.gasValve !== prev.gasValve && (state.view === 'langmuir' || state.view === 'incandescent-era')) {
        leAudio.gasValveHiss()
      }

      if (state.muted !== prev.muted) leAudio.setMuted(state.muted)
    })

    // ── Pause everything while the tab is hidden ──────────────────
    const onVisibility = () => {
      if (document.hidden) leAudio.suspend()
      else leAudio.resumeIfUnmuted(useExplorer.getState().muted)
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('keydown', unlock, true)
      document.removeEventListener('visibilitychange', onVisibility)
      unsubscribe()
      leAudio.pumpStop()
    }
  }, [])

  // No visual output — this component only wires effects.
  return null
}
