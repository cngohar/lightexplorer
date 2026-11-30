'use client'

/**
 * PhotoOrbit — the canvas OrbitControls, photo-mode aware.
 *
 * ONE controls instance serves both modes. While photoMode is off it
 * behaves exactly like the always-mounted controls it replaces; while
 * photoMode is on it only WIDENS the clamp envelope (min 0.6 / max 9)
 * so a framed shot can pull further back. Mounting a second controls
 * instance on top would double-handle every pointer gesture, and
 * swapping instances would re-apply the mount target on exit (a visible
 * snap) — so the always-mounted instance simply re-clamps instead.
 *
 * The era camera directors suspend all their writes while photoMode is
 * on (early return in their useFrame — see CameraDirector and
 * TungstenCameraDirector), making this the only camera writer during a
 * photo session: a pure free-camera orbit around the lab's natural
 * look-at point (the `target` prop — also the overview pose).
 *
 * maxPolarAngle stays at the shared 1.62 rad (≈ PI/2 + 0.05) in both
 * modes: both floors sit at y ≈ 0 and both targets at y 1.5, so the
 * lowest reachable camera is ≈ 0.79 above the floor at max distance —
 * and exiting photo mode never re-clamps the view.
 */

import { OrbitControls } from '@react-three/drei'
import { useExplorer } from '@/lib/explorer-store'

/** Photo-mode free-camera envelope (spec: min ~0.6 · max ~9). */
const PHOTO_MIN_DISTANCE = 0.6
const PHOTO_MAX_DISTANCE = 9
/** Normal-mode zoom-in limit (identical in both eras today). */
const NORMAL_MIN_DISTANCE = 0.5

export default function PhotoOrbit({
  target,
  maxDistance,
}: {
  /** The lab's natural look-at point (overview pose). Call sites pass a
   *  module-level constant so re-renders can never re-apply it mid-flight. */
  target: [number, number, number]
  /** Normal-mode zoom-out limit (1879: 8 · 1904: 9). */
  maxDistance: number
}) {
  const photoMode = useExplorer((s) => s.photoMode)

  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={photoMode ? PHOTO_MIN_DISTANCE : NORMAL_MIN_DISTANCE}
      maxDistance={photoMode ? PHOTO_MAX_DISTANCE : maxDistance}
      maxPolarAngle={1.62}
      panSpeed={0.7}
      rotateSpeed={0.85}
      zoomSpeed={0.9}
      target={target}
    />
  )
}
