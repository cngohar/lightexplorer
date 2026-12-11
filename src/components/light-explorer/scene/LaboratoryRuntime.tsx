'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type RootState } from '@react-three/fiber'
import { useExplorer, livePerf, type EffectiveQuality } from '@/lib/explorer-store'
import {
  DPR_BY_QUALITY,
  DPR_DROP_FPS,
  DPR_RAISE_FPS,
  AUTO_PROMOTE_FPS,
  AUTO_DEMOTE_HIGH_FPS,
  AUTO_DEMOTE_MEDIUM_FPS,
  HITCH_FRAME_SECONDS,
} from '@/lib/explorer-quality'
import { initRuntimePreferences, pageVis, PAGE_RETURN_GRACE_MS } from '@/lib/motion-preference'
import { registerCaptureTarget } from '@/lib/scene-capture'
import { useToast } from '@/hooks/use-toast'
import SimulationRunner from './SimulationRunner'

export function clearBenchSelection() {
  const st = useExplorer.getState()
  if (st.selectedId !== null) st.selectComponent(null)
}

export function configureCampusCanvas({ gl, scene, camera }: RootState) {
  gl.localClippingEnabled = true
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.18
  const { view } = useExplorer.getState()
  if (view !== 'davy-1802' && view !== 'davy-1808' && view !== 'lindsay-1835' && view !== 'delarue-1840' && view !== 'demoleyns-1841' && view !== 'geissler-1850s' && view !== 'swan-1878' && view !== 'copper-leads-1879' && view !== 'lab' && view !== 'hid' && view !== 'cfl' && view !== 'led') scene.fog = new THREE.Fog('#24221f', 17, 46)
  registerCaptureTarget({ gl, scene, camera })
  const debug = window as unknown as { __leScene?: THREE.Scene; __leCamera?: THREE.Camera }
  debug.__leScene = scene
  debug.__leCamera = camera
}

/**
 * DprGovernor — adaptive resolution INSIDE each tier's dpr window.
 * The quality tier sets the ceiling ([min, max] from DPR_BY_QUALITY);
 * this component steers the live dpr between min and max in three rungs
 * from the shared FPS estimate, with hysteresis and settle cooldowns.
 *
 * It runs in EVERY mode (manual too — it never touches the tier itself),
 * so a struggling low-end device dips toward its floor instead of
 * dropping frames, and a comfortable one earns back sharpness.
 */
function DprGovernor() {
  const setDpr = useThree((s) => s.setDpr)
  const effectiveQuality = useExplorer((s) => s.effectiveQuality)
  const entered = useExplorer((s) => s.entered)
  const m = useRef({ rung: 2, next: 1.5 })

  // Tier changed: the canvas dpr prop re-applies the window max — sync
  // the ladder back to the top rung.
  useEffect(() => {
    const max = DPR_BY_QUALITY[effectiveQuality][1]
    m.current.rung = 2
    m.current.next = 2.5 // let shader compile / shadow realloc settle
    setDpr(max)
    livePerf.dpr = max
  }, [effectiveQuality, setDpr])

  useFrame((_, rawDt) => {
    const s = m.current
    // Just returned from a hidden tab: defer the next evaluation until
    // the FPS estimate has had un-throttled frames to recover.
    if (performance.now() - pageVis.returnedAt < PAGE_RETURN_GRACE_MS) {
      s.next = Math.max(s.next, 1.5)
      return
    }
    if ((s.next -= Math.min(rawDt, 0.25)) > 0) return
    s.next = 1.2 // evaluation cadence
    if (!entered) return
    const fps = livePerf.fps
    if (fps <= 0) return
    const [min, max] = DPR_BY_QUALITY[effectiveQuality]
    const rungs = [min, (min + max) / 2, max]
    const cur = rungs[s.rung]
    let next = cur
    if (fps < DPR_DROP_FPS && s.rung > 0) next = rungs[s.rung - 1]
    else if (fps > DPR_RAISE_FPS && s.rung < 2) next = rungs[s.rung + 1]
    if (next !== cur) {
      s.rung += next > cur ? 1 : -1
      setDpr(next)
      livePerf.dpr = next
      s.next = 2.5 // longer settle after an actual change
    }
  })
  return null
}

/**
 * QualityProbe — the runtime half of auto quality. Auto mode starts at
 * the tier the device detection chose, then continuously watches the
 * real render framerate and steps DOWN one level when the scene cannot
 * sustain itself (measurement windows with cooldowns so a single
 * compile hitch or tab switch never triggers it) — and, new, steps UP
 * when two consecutive windows show sustained headroom, so auto really
 * 'senses the device' instead of only ever degrading. Windows that
 * contained a hitch frame (>120 ms) are discarded entirely.
 * Also feeds the rolling FPS estimate shown in the settings menu.
 */
function QualityProbe() {
  const quality = useExplorer((s) => s.quality)
  const { toast } = useToast()
  const m = useRef({ frames: 0, t: 0, armed: false, ema: 0, writeAt: 0, worst: 0, up: 0 })
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  // (Re)start measuring whenever the preference changes — and give the
  // renderer ~1.6 s of grace first so first-frame shader compilation
  // and the intro dolly don't skew the very first window.
  useEffect(() => {
    m.current.frames = 0
    m.current.t = 0
    m.current.worst = 0
    m.current.up = 0
    m.current.armed = false
    const t = setTimeout(() => {
      m.current.armed = true
    }, 1600)
    timers.current.push(t)
    return () => {
      for (const tt of timers.current.splice(0)) clearTimeout(tt)
    }
  }, [quality])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.25) // cap: hidden-tab catch-up spikes
    const s = m.current

    // Just returned from a hidden tab: the browser throttled rAF to
    // zero, so the FPS estimate is momentarily meaningless — discard
    // the tainted window and give the machine a grace period before
    // the next promotion/demotion judgement.
    if (performance.now() - pageVis.returnedAt < PAGE_RETURN_GRACE_MS) {
      s.frames = 0
      s.t = 0
      s.worst = 0
      return
    }

    // Rolling FPS estimate (EMA) for the quality menu + dpr governor.
    const inst = 1 / Math.max(dt, 1 / 240)
    s.ema = s.ema ? s.ema + (inst - s.ema) * Math.min(1, dt * 1.4) : inst
    if ((s.writeAt += dt) > 0.5) {
      s.writeAt = 0
      livePerf.fps = Math.round(s.ema)
    }

    const st = useExplorer.getState()
    if (st.quality !== 'auto' || !st.entered || !s.armed) return

    s.frames += 1
    s.t += dt
    if (dt > s.worst) s.worst = dt
    if (s.t < 3.5) return
    const fps = s.frames / s.t
    const hitched = s.worst > HITCH_FRAME_SECONDS
    s.frames = 0
    s.t = 0
    s.worst = 0

    // A window with a single >120 ms frame is noise (GC pause, tab
    // throttle, first touch of a shader) — never judge it.
    if (hitched) return

    const cur = st.effectiveQuality
    let next: EffectiveQuality | null = null
    if (cur === 'high' && fps < AUTO_DEMOTE_HIGH_FPS) next = 'medium'
    else if (cur === 'medium' && fps < AUTO_DEMOTE_MEDIUM_FPS) next = 'low'
    else if (fps >= AUTO_PROMOTE_FPS) {
      // Promotion needs sustained headroom: two clean windows in a row.
      s.up += 1
      if (s.up >= 2) next = cur === 'medium' ? 'high' : cur === 'low' ? 'medium' : null
    } else {
      s.up = 0
    }

    if (next && next !== cur) {
      const promoted = QUALITY_ORDER.indexOf(next) > QUALITY_ORDER.indexOf(cur)
      s.up = 0 // any switch restarts the headroom streak
      st.setEffectiveQuality(next)
      toast(
        promoted
          ? {
              title: `Auto quality → ${next === 'high' ? 'High' : 'Medium'}`,
              description:
                next === 'high'
                  ? 'This device has headroom — full detail restored.'
                  : 'Extra headroom detected — richer effects enabled.',
            }
          : {
              title: `Auto quality → ${next === 'medium' ? 'Medium' : 'Low'}`,
              description:
                next === 'medium'
                  ? 'The scene runs smoother with lighter shadows — every experiment behaves identically.'
                  : 'Effects trimmed to keep motion smooth — every experiment behaves identically.',
            },
      )
      // Cool down before judging the new tier (material recompiles +
      // shadow-map reallocation cause a one-frame hitch on the switch).
      s.armed = false
      const t = setTimeout(() => {
        s.armed = true
      }, promoted ? 5000 : 3000)
      timers.current.push(t)
    }
  })
  return null
}

/** low → medium → high, for promotion checks. */
const QUALITY_ORDER: EffectiveQuality[] = ['low', 'medium', 'high']

export default function LaboratoryRuntime() {
  useEffect(() => initRuntimePreferences(), [])

  return (
    <>
      <SimulationRunner />
      <QualityProbe />
      <DprGovernor />
    </>
  )
}
