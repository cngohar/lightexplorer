import type { StationId } from '../davy/davy-layout'
import type { WalkTarget } from '../davy/davy-route'
import { bankReady, type ArcRun } from './davy-arc-simulation'

export type ArcObjective = { title: string; detail: string; target?: WalkTarget }
export function arcObjective(run: ArcRun, station: StationId | null, entered: boolean, saved: boolean, outside: boolean): ArcObjective {
  if (!entered) return { title: 'Enter the Royal Institution', detail: 'Walk through the green door at No. 21. Hold W or ↑ to move. Drag to turn.', target: 'entrance' }
  if (run.observations.air) {
    if (saved) return outside
      ? { title: 'Arc observation filed', detail: 'Your arc observation is in the reading-room folio.' }
      : { title: 'Return to Albemarle Street', detail: 'Follow the passage outside to finish your visit.', target: 'exit' }
    return station === 'folio'
      ? { title: 'Save your arc observation', detail: 'Open the folio and compare the recorded span with Davy’s 1812 account.' }
      : { title: 'Find the reading-room folio', detail: 'Take your open-air reading to the street floor. You can also try the exhausted receiver at the bench.', target: 'folio' }
  }
  if (!bankReady(run)) {
    if (station !== 'laboratory') return { title: 'Find the subscription battery', detail: 'Take the House staircase down to the sunk chemical laboratory.', target: 'laboratory' }
    return { title: 'Bring the four banks online', detail: 'Fill each rack of fifty instruments, then close its copper link.' }
  }
  if (station !== 'stage') return { title: 'Walk to the lecture bench', detail: 'Follow the House staircase up two floors to the charcoal holders.', target: 'stage' }
  if (run.mode === 'receiver') return { title: 'Compare the receiver discharge', detail: 'Try six to seven inches under the glass. Select open air for the four-inch research observation.' }
  if (!run.fitted || run.phase === 'spent') return { title: 'Fit fresh charcoal points', detail: 'Seat two one-inch pieces of charcoal in the brass holders.' }
  if (!run.closed) return { title: 'Close the main contact', detail: 'Lower the lever to connect the battery to the two points.' }
  if (run.phase === 'idle' || run.phase === 'blown') return { title: run.phase === 'blown' ? 'Strike the arc again' : 'Touch the charcoal points', detail: 'Bring the gap to zero to strike a spark.' }
  return { title: 'Draw a four-inch arch', detail: 'Withdraw the points to four inches and hold the discharge for one second.' }
}
