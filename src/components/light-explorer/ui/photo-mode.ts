'use client'

/**
 * Photo-mode enter/exit orchestration — HUD-layer concern, kept out of
 * the store on purpose (togglePhotoMode stays a plain flip).
 *
 * Enter pairs photoMode with the existing cleanUI channel: engaging
 * cleanUI hides every panel/mode-bar/HUD element through the very same
 * path the "Hide interface" button uses, so photo mode never needs its
 * own hiding rules. Exit flips photoMode off and restores the interface.
 *
 * Entry guards mirror the mutual exclusions the guided tour already has:
 * no photo mode before EXPLORE (the intro dolly owns the camera), during
 * a guided tour (the tour owns the camera), during the build walk (the
 * build framing owns the camera) or while the opt-in sintering card is
 * open (photo mode must never pause or hide a live game).
 */

import { useExplorer } from '@/lib/explorer-store'

/** True when the visitor may enter photo mode right now. */
export function canEnterPhotoMode(): boolean {
  const st = useExplorer.getState()
  // Every opt-in card owns its moment: the sinter challenge, the 1879
  // trials, the 1913 burn, the 1913 winding bench and the 1910 corner
  // all hold live state the photo frame must never hide or Space-toggle
  // underneath.
  return (
    (st.entered || st.view === 'langmuir') &&
    st.tourStep < 0 &&
    !st.buildActive &&
    !st.sinterGameOn &&
    !st.trialsGameOn &&
    !st.gasGameOn &&
    !st.windingGameOn &&
    !st.ductileOpen
  )
}

/** Hide the interface and hand the camera to the visitor. */
export function enterPhotoMode(): void {
  const st = useExplorer.getState()
  if (!canEnterPhotoMode()) return
  if (!st.cleanUI) st.toggleCleanUI()
  st.togglePhotoMode()
}

/** Leave photo mode and bring the interface (and the camera director) back. */
export function exitPhotoMode(): void {
  const st = useExplorer.getState()
  if (!st.photoMode) return
  st.togglePhotoMode()
  if (st.cleanUI) st.toggleCleanUI()
}
