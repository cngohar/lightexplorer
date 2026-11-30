'use client'

/**
 * Safe Canvas event-source factory.
 *
 * Fixes the "can't access property 'addEventListener', target is null"
 * TypeError that fired when leaving a laboratory while its WebGL context
 * was still initializing: @react-three/fiber's <Canvas> connects its
 * pointer-event source inside the async `onCreated` callback of
 * `configure()`. If the Canvas unmounts while that promise is still in
 * flight (e.g. the visitor presses "Return to the timeline" during the
 * first second of an era), the wrapper div ref is already null and the
 * default factory calls `target.addEventListener(...)` on null — an
 * uncaught TypeError surfacing as a Next.js runtime overlay.
 *
 * Wrapping the default manager with a null guard turns that teardown
 * race into a harmless no-op: a canvas that is unmounting has nothing
 * left to receive events anyway.
 */

import { events as createDefaultPointerEvents } from '@react-three/fiber'

/**
 * Canvas-scoped cursor for 3D hover affordances.
 *
 * R3F raycasts against the canvas element, and the lab's SceneCursor sets
 * an inline `cursor: grab` ON THE CANVAS — an inline style always beats a
 * `document.body` style, so the old body-level `cursor: pointer` never
 * showed (every interactive part looked grab-only) and while it *was* set
 * it bled onto the HUD, whose elements inherit the body cursor. Scoping
 * the hover cursor to the event target (the canvas) keeps both behaviors
 * correct: pointer over interactive geometry, grab elsewhere, and the HUD
 * chrome keeps its own cursors.
 */
export function setSceneCursor(
  e: { nativeEvent: { target: EventTarget | null } },
  c: 'pointer' | 'grab',
) {
  const el = e.nativeEvent.target as HTMLElement | null
  if (el && el.style) el.style.cursor = c
}

/** The public default factory: `createPointerEvents` re-exported as `events`. */
type PointerEventsFactory = typeof createDefaultPointerEvents
type Manager = ReturnType<PointerEventsFactory>

export const createSafePointerEvents: PointerEventsFactory = (store) => {
  const base = createDefaultPointerEvents(store)
  const safe: Manager = {
    ...base,
    connect: (target) => {
      // Teardown race — the Canvas DOM is already gone; skip connecting.
      if (!target) return
      base.connect?.(target)
    },
  }
  return safe
}
