'use client'

/**
 * SimulationRunner — advances the deterministic electrical/thermal model
 * on a FIXED 60 Hz timestep that is independent of the render framerate,
 * writes per-step values into liveSim and pushes throttled samples into
 * the store for UI readouts. Also drives the vacuum pump.
 *
 * Fixed-step integration keeps the physics real-time even on slow
 * renderers (software WebGL, weak GPUs): frames may stutter, but the
 * pump speed, heating curve and burnout timing stay faithful to the
 * model constants in explorer-physics.ts.
 */

import { useRef } from 'react'
import { MathUtils } from 'three'
import { useFrame, type RootState } from '@react-three/fiber'
import { liveSim, useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import { leAudio } from '@/lib/explorer-audio'
import { liveBuild } from '@/lib/store/live'
import { MENLO_ROUGH_AT, menloPumpStage, type OctoberRun } from '@/lib/menlo-progress'
import {
  HEAT_TIME_CONSTANT,
  equilibriumHeat,
  stressRateAt,
  menloOxidationRate,
  brightnessAt,
  getActiveFilament,
} from '@/lib/explorer-physics'
import {
  gasEquilibriumHeat,
  blackeningRate,
  lifeDrainRate,
} from '@/lib/langmuir-physics'

const damp = MathUtils.damp

/** Simulation frequency (Hz). */
const FIXED_DT = 1 / 60
/**
 * Max simulated time caught up per rendered frame. Prevents the
 * spiral of death after long pauses (tab switch, breakpoint) while
 * still letting very slow renderers (software WebGL ≈ 1–2 fps) run
 * the cheap physics in real time. The sim step itself is a handful
 * of scalar ops, so even 30 catch-up steps cost nothing.
 */
const MAX_FRAME_TIME = 0.5

export default function SimulationRunner() {
  const uiAcc = useRef(0)
  const vac = useRef(0)
  const vacPublished = useRef(0)
  const vacAcc = useRef(0)
  const vacIdle = useRef(0)
  const dropClock = useRef(0)
  const october = useRef<{ phase: OctoberRun; seconds: number }>({ phase: 'idle', seconds: 0 })
  const lastStep = useRef(-1)
  const stepEnter = useRef(0)
  const acc = useRef(0)
  const gasFill = useRef(0)
  const gasAcc = useRef(0)

  useFrame((state, rawDt) => {
    acc.current = Math.min(acc.current + rawDt, MAX_FRAME_TIME)
    while (acc.current >= FIXED_DT) {
      acc.current -= FIXED_DT
      step(FIXED_DT, state)
    }
  })

  function step(dt: number, state: RootState) {
    const st = useExplorer.getState()
    if (st.view === 'fluorescent') return
    if (st.view === 'halogen') {
      const targetHeat = st.powered ? (st.halogenMode === 'iodine' ? 1.08 : 1.0) : 0
      const heat = damp(liveSim.heat, targetHeat, 1.4, dt)
      if (st.powered && st.halogenMode === 'baseline') {
        liveSim.blackening = Math.min(1, liveSim.blackening + dt / 9)
      }
      const brightness = brightnessAt(heat) * (1 - 0.35 * liveSim.blackening)
      liveSim.heat = heat
      liveSim.brightness = brightness
      liveSim.stress = 0
      uiAcc.current += dt
      if (uiAcc.current > 0.2) {
        uiAcc.current = 0
        st.pushSimSample(heat, brightness, 0, 1)
        st.setBulbBlackening(liveSim.blackening)
      }
      return
    }
    const gasLab = st.view === 'langmuir' || st.view === 'incandescent-era'

    let heat = liveSim.heat
    let brightness = liveSim.brightness
    let stress = liveSim.stress
    if (october.current.phase !== st.octoberRun) october.current = { phase: st.octoberRun, seconds: 0 }
    if (st.view === 'lab' && st.powered && (st.octoberRun === 'baseline' || st.octoberRun === 'boost')) {
      october.current.seconds += dt
      if (october.current.seconds >= (st.octoberRun === 'baseline' ? 5 : 2.5)) st.advanceOctoberRun()
    }

    if (st.buildActive && st.view === 'lab') {
      if (st.buildStep !== lastStep.current) {
        lastStep.current = st.buildStep
        stepEnter.current = state.clock.elapsedTime
      }
      const t = state.clock.elapsedTime - stepEnter.current
      liveBuild.heat = st.buildStep === 3 ? Math.max(0, Math.min(t / 0.9 * 1.06, 1.06 - (t - 0.9) / 1.6))
        : damp(liveBuild.heat, st.buildStep === 8 ? 1 : 0, 2.6, dt)
    } else if (st.view === 'lab') {
      lastStep.current = -1
      liveBuild.heat = 0
    }

    if (st.buildActive && st.view !== 'lab') {
      // "How It Was Built" choreography
      if (st.buildStep !== lastStep.current) {
        lastStep.current = st.buildStep
        stepEnter.current = state.clock.elapsedTime
      }
      const t = state.clock.elapsedTime - stepEnter.current
      if (gasLab) {
        // The fill-cycle walk ends in a burn test (step 8); the bulb
        // stays dark through exhaust and fill — it lights at the end.
        heat = st.buildStep === 8 ? damp(heat, 1.02, 1.2, dt) : damp(heat, 0, 1.6, dt)
      } else if (st.buildStep === 3) {
        // carbonize: heat up fast, then cool to black
        heat = t < 0.9 ? (t / 0.9) * 1.06 : Math.max(0, 1.06 - (t - 0.9) / 1.6)
      } else if (st.buildStep === 8) {
        heat = damp(heat, 1, 1.2, dt)
      } else {
        heat = damp(heat, 0, 1.6, dt)
      }
      brightness = brightnessAt(heat)
      stress = 0
    } else {
      // Filament swap in progress: the circuit is physically open —
      // the old rod is out, the new one is not seated yet.
      const swapHold = st.filamentSwap !== 'none'
      const dead = st.broken || swapHold || !st.powered
      const target = dead
        ? 0
        : gasLab
          ? gasEquilibriumHeat(st.voltage, st.gasFill, getActiveFilament())
          : equilibriumHeat(st.voltage)
      heat = damp(heat, target, 1 / HEAT_TIME_CONSTANT, dt)
      brightness = st.broken ? damp(brightness, 0, 6, dt) : brightnessAt(heat)

      // Filament life — a slow tungsten-evaporation clock on top of the
      // fast overload model. Only incandescent time wears the metal.
      // The 1904 lab adds a poor-vacuum penalty; the 1913 lab uses the
      // gas model's own life rate (geometry × nitrogen suppression).
      if (gasLab) {
        if (liveSim.life <= 0) {
          if (!st.broken && !swapHold) st.breakFilament()
        } else if (!dead && heat > 0.55) {
          liveSim.life = Math.max(
            0,
            liveSim.life - lifeDrainRate(heat, st.gasFill, getActiveFilament()) * dt,
          )
        }
      } else if (st.view === 'tungsten') {
        if (liveSim.life <= 0) {
          // worn out — the metal gives way even at normal heat
          if (!st.broken && !swapHold) st.breakFilament()
        } else if (!dead && heat > 0.55) {
          const over = (heat - 0.55) / 0.45
          const vacuumFactor = st.vacuumLevel >= 0.99 ? 1 : 6
          liveSim.life = Math.max(0, liveSim.life - over * over * vacuumFactor * (dt / 260))
        }
      }
      brightness *= 0.86 + 0.14 * liveSim.life

      const overloadRate = stressRateAt(heat)
      let rate = st.octoberRun === 'boost' ? 0 : overloadRate
      if (!dead) {
        if (st.view === 'lab') rate += menloOxidationRate(heat, st.sealed, st.vacuumLevel)
        else if (st.view === 'tungsten' && st.vacuumLevel < 0.6) rate += 1 / 1.6
      }
      stress = rate > 0 ? stress + rate * dt : Math.max(0, stress - dt * 0.6)
      if (stress >= 1 && !st.broken) {
        st.breakFilament()
        if (st.view === 'lab' && overloadRate > 0) unlockAchievement('overload')
      }

      // 1913: the glass remembers. Evaporated tungsten settles on the
      // envelope while the lamp burns hot — at a rate the fill controls.
      if (gasLab && st.powered && !st.broken) {
        liveSim.blackening = Math.min(
          1,
          liveSim.blackening + blackeningRate(heat, st.gasFill, getActiveFilament()) * dt,
        )
      }
    }

    liveSim.heat = heat
    liveSim.brightness = brightness
    liveSim.stress = stress

    // Vacuum pump progression (user-driven experiment, 1879/1904)
    if ((!st.buildActive || st.view === 'lab') && !gasLab) {
      if (vacPublished.current !== st.vacuumLevel) vac.current = vacPublished.current = st.vacuumLevel
      if (st.vacuumRunning && !st.sealed) {
        vacIdle.current = 0
        const { target, rate } = st.view === 'lab' ? menloPumpStage(st.vacuumLevel, st.warmingVacuum) : { target: 1, rate: 1 / 3.5 }
        vac.current = Math.min(target, vac.current + rate * dt)
        if (st.view === 'lab' && st.vacuumLevel >= MENLO_ROUGH_AT) {
          dropClock.current += dt
          if (dropClock.current >= 0.32) {
            dropClock.current = 0
            leAudio.mercuryTick()
          }
        }
        vacAcc.current += dt
        if (vacAcc.current > 0.12) {
          vacAcc.current = 0
          vacPublished.current = vac.current
          st.setVacuumLevel(vac.current)
          if (vac.current >= target) st.stopVacuum()
        }
      } else {
        dropClock.current = 0
        vacIdle.current += dt
        if (st.view === 'lab' && st.menloProgress.unforgiving && !st.sealed && st.vacuumLevel > 0 && vacIdle.current > 5) {
          vac.current = Math.max(0, vac.current - dt * 0.055)
          vacAcc.current += dt
          if (vacAcc.current > 0.12 || vac.current === 0) {
            vacAcc.current = 0
            vacPublished.current = vac.current
            st.setVacuumLevel(vac.current)
          }
        } else vac.current = st.vacuumLevel
      }
    } else if (!gasLab) {
      vac.current = st.buildStep >= 6 ? 1 : 0
    }

    // 1913: gas valve progression — filling releases toward the
    // regulator setting, evacuating pumps back toward zero. Same
    // throttled-mirror pattern as the vacuum pump.
    if (gasLab && !st.buildActive && st.gasValve !== 'closed') {
      const target = st.gasValve === 'filling' ? st.gasRegulator : 0
      gasFill.current =
        target > gasFill.current
          ? Math.min(target, gasFill.current + dt / 4)
          : Math.max(target, gasFill.current - dt / 3)
      gasAcc.current += dt
      if (gasAcc.current > 0.12) {
        gasAcc.current = 0
        st.setGasFillLevel(gasFill.current)
        if (st.gasValve === 'filling' && gasFill.current >= st.gasRegulator) st.setGasValve('closed')
        if (st.gasValve === 'evacuating' && gasFill.current <= 0) st.setGasValve('closed')
      }
    } else if (gasLab) {
      // Valve closed — the working value FOLLOWS the store, never the
      // other way around. Era re-entry, the filament-style swap and the
      // build walk all reset st.gasFill to 0; without this resync a
      // stale mirror would snap the next fill to its old level the
      // moment the valve reopened (the vacuum pump's else-branch has
      // always done exactly this).
      gasFill.current = st.gasFill
    }

    // Throttled UI sample (~5 Hz of simulation time)
    uiAcc.current += dt
    if (uiAcc.current > 0.2) {
      uiAcc.current = 0
      st.pushSimSample(heat, brightness, stress, liveSim.life)
      if (gasLab) st.setBulbBlackening(liveSim.blackening)
    }
  }

  return null
}
