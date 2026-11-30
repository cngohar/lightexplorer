/**
 * Runtime preferences shared by the 3D scene's imperative useFrame loops.
 *
 * motionPref.reduced — the user's OS-level "reduce motion" preference.
 * The CSS layer already collapses DOM transitions (globals.css); this
 * module extends the same courtesy to the WebGL scene: idle camera drift,
 * dust/steam/moth motion, candle flicker and clock hands all calm down,
 * while *functional* feedback (glow, stress warning, burnout sparks)
 * stays intact.
 *
 * pageVis.returnedAt — performance.now() of the most recent tab
 * hide→show transition. The quality probe and dpr governor consult it to
 * skip the first seconds after returning to the tab, when the FPS
 * estimate is momentarily meaningless (the browser throttles rAF to zero
 * while hidden).
 */

export const motionPref = { reduced: false }

export const pageVis = { returnedAt: 0 }

/** How long (ms) after tab-return before perf judgements resume. */
export const PAGE_RETURN_GRACE_MS = 2500

/** Wire listeners once; returns a cleanup function. */
export function initRuntimePreferences(): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {}
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  const apply = () => {
    motionPref.reduced = mq.matches
  }
  apply()
  mq.addEventListener?.('change', apply)

  const onVisibility = () => {
    if (!document.hidden) pageVis.returnedAt = performance.now()
  }
  document.addEventListener('visibilitychange', onVisibility)

  return () => {
    mq.removeEventListener?.('change', apply)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
