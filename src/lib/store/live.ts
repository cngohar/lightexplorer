'use client'

import type { TrialProfile } from '@/data/trial-candidates'

/**
 * Non-reactive simulation channels.
 *
 * The render loop writes these every frame; UI readouts poll them at
 * ~5 Hz (throttled store update) to avoid re-rendering React on every
 * frame. Never subscribe to these — read them in effects/loops.
 */

/** Per-step lamp state. The store samples it for the instrument readouts. */
export const liveSim = {
  heat: 0,
  brightness: 0,
  stress: 0,
  life: 1,
  blackening: 0,
  oxidized: false,
}

export const liveBuild = { heat: 0 }

export function resetFilamentSimulation() {
  liveSim.heat = 0
  liveSim.brightness = 0
  liveSim.stress = 0
  liveSim.life = 1
  liveSim.oxidized = false
  return { uiHeat: 0, uiBrightness: 0, uiStress: 0, filamentLife: 1 }
}

/**
 * Non-reactive rolling FPS estimate (written at ~2 Hz by the QualityProbe,
 * polled by the settings menu while it is open — never via subscriptions).
 */
export const livePerf = {
  fps: 0,
  /** Device pixel ratio currently applied by the DprGovernor. */
  dpr: 0,
}

/**
 * Non-reactive state of the OPT-IN sintering challenge (furnace mini
 * game). The SinterGameCard advances it from a rAF loop while the card
 * is open; the 3D furnace reads it every frame to react to the player's
 * hand. Never touched when the visitor ignores the game.
 */
export const liveSinter = {
  /** Furnace charge temperature, 0 = cold … 1 = white sintering heat. */
  temp: 0.12,
  /** Hold-in-band progress, 0 … 1 (1 = the pastille is sintered). */
  progress: 0,
  /** Won state — the pastille is fired; the furnace settles. */
  won: false,
  /** True while the challenge card is open and not yet won. */
  active: false,
}

/**
 * Non-reactive state of the OPT-IN 1879 Filament Trials game. The
 * FilamentTrialsCard advances it from a rAF loop while a burn test
 * runs; the 3D lamp reads it every frame so the exhibit glows with the
 * trial current while the visitor's candidate filament burns. Never
 * touched when the visitor ignores the game.
 */
export const liveTrials = {
  /** Visual brightness contribution of the trial lamp, 0 … 1. */
  glow: 0,
  /** Visual heat (glow color) of the trial lamp, 0 … 1. */
  heat: 0,
  flash: 0,
  failure: null as TrialProfile | null,
  /** True while a burn test is running in the trials card. */
  active: false,
  /**
   * Carbonization furnace heat target, 0 … 1 — written by the bake
   * loop while the visitor holds the feed. The 1879 stove reads it
   * (damped) so the room answers the visitor's hand during the bake.
   */
  furnace: 0,
}

/**
 * Non-reactive state of the OPT-IN 1913 gas-experiment game (the
 * Langmuir burn). The GasExperimentCard drives it from a rAF loop while
 * a run is active; the comparison rack in the 3D scene reads it every
 * frame so the RACK lamp — not the hero bulb — glows and browns with
 * the visitor's run. Never touched when the visitor ignores the game.
 */
export const liveGasGame = {
  /** Visual brightness of the rack's test lamp, 0 … ~1.15. */
  glow: 0,
  /** Glass blackening accumulated by the rack test lamp, 0 … 1. */
  blackening: 0,
  /** True while a 100-hour run is active. */
  active: false,
}

/**
 * Non-reactive state of the OPT-IN 1913 winding challenge (the coil
 * winding bench). The WindingGameCard advances it from a rAF loop while
 * the card is open; the 3D winding bench reads it every frame so the
 * mandrel spins with the visitor's feed and the tension needle answers
 * their hand. Never touched when the visitor ignores the game.
 */
export const liveWinding = {
  /** Wire tension, 0 (slack) … 1+ (snap risk). */
  tension: 0.35,
  /** Feed the visitor is holding, 0 … 1 — drives the mandrel speed. */
  feed: 0,
  /** Coil progress, 0 … 1 (1 = the helix is wound). */
  progress: 0,
  /** Won state — the coil is wound; the mandrel settles. */
  won: false,
  /** True while the challenge card is open and not yet won. */
  active: false,
}

// Pending filament-swap timers — cleared when an era is left so a
// scheduled 'installing' can never fire into the wrong lab.
const swapTimers: number[] = []
export function addSwapTimer(id: number): void {
  swapTimers.push(id)
}
export function clearSwapTimers(): void {
  while (swapTimers.length) window.clearTimeout(swapTimers.pop())
}
