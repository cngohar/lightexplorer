import { SPECIMENS } from '@/data/davy-era'
import type { StationId } from './davy-layout'
import type { WalkTarget } from './davy-route'
import { CLAMPS, LINKS, TROUGHS, chargedCount, procedureStep, type DavyRun } from './davy-simulation'
import { mixed } from '../voltaic/battery-charge'

export type VisitProgress = { entered: boolean; fused: boolean; readFolio: boolean; left: boolean }
export const NEW_VISIT: VisitProgress = { entered: false, fused: false, readFolio: false, left: false }

type ObjectiveId = 'enter' | 'find-battery' | 'plates' | 'mix' | 'draw' | 'fill' | 'link' | 'find-tray' | 'choose' | 'find-bench' | 'place'
  | 'clamp' | 'contact' | 'observe' | 'find-folio' | 'read' | 'leave' | 'finished'
export type DavyObjective = {
  id: ObjectiveId; title: string; detail: string; target?: WalkTarget
  progress?: { label: string; parts: number[] }
}

export function davyObjective(run: DavyRun, station: StationId | null, visit: VisitProgress): DavyObjective {
  if (!visit.entered) return { id: 'enter', title: 'Enter the Royal Institution', detail: 'Walk through the green door at No. 21. Hold ↑ or W to move and drag to look around.', target: 'entrance' }
  if (visit.left) return { id: 'finished', title: 'Platinum fusion recorded', detail: 'Menlo Park is open in the tech tree. The tray holds more specimens to investigate.' }
  if (run.spent && (visit.fused || run.specimen === 'platinum')) {
    if (visit.readFolio) return { id: 'leave', title: 'Return to Albemarle Street', detail: 'Walk out through a street door to finish your visit.', target: 'exit' }
    return station === 'folio'
      ? { id: 'read', title: 'Open the lecture ledger', detail: 'Compare your observation with Davy’s account of the platinum slip.' }
      : { id: 'find-folio', title: 'Find the reading-room folio', detail: 'The ledger is on the street floor. You can also leave through a street door to finish.', target: 'folio' }
  }

  const step = run.spent ? 2 : procedureStep(run)
  if (step < 2 && station !== 'battery') return { id: 'find-battery', title: 'Walk to the battery rack', detail: 'Find the four wooden troughs in the apparatus room on the lecture floor.', target: 'battery' }
  if (step === 0 && run.installed.length < 4) return { id: 'plates', title: 'Cement the plates into the wooden troughs',
    detail: 'Select the loose plates or their empty box to fix fifty metal pairs in place.', progress: { label: run.installed.length + ' of 4 rows fixed', parts: TROUGHS.map(id => Number(run.installed.includes(id))) } }
  if (step === 0 && !mixed(run,'wood')) return { id: 'mix', title: 'Prepare the charging fluid', detail: 'Use the water and nitric acid measures at the rack.' }
  if (step === 0 && !run.jug) return { id: 'draw', title: 'Fill the pouring jug', detail: 'Transfer a jugful from the prepared batch to charge the next trough.' }
  if (step === 0) return {
    id: 'fill', title: 'Fill the battery bank with acid', detail: 'Pour dilute nitric acid from the jug into each of the four troughs.',
    progress: { label: chargedCount(run) + ' of 4 troughs full', parts: TROUGHS.map((id) => run.levels[id]) },
  }
  if (step === 1) return {
    id: 'link', title: 'Connect the battery links', detail: 'Lower the three copper links onto the terminals to join the bank.',
    progress: { label: run.links.length + ' of 3 links joined', parts: LINKS.map((id) => Number(run.links.includes(id))) },
  }
  if (step === 2) {
    if (station !== 'tray') return { id: 'find-tray', title: 'Walk to the specimen tray', detail: run.spent ? 'Observation recorded. Collect a platinum slip to try the fusion experiment.' : 'Look for the green tray on the other table in the apparatus room.', target: 'tray' }
    return { id: 'choose', title: 'Pick up a specimen', detail: 'Take the platinum slip for Davy’s fusion experiment, or try one of the other recorded materials.' }
  }
  const specimen = SPECIMENS[run.specimen!]
  if (station !== 'stage') return { id: 'find-bench', title: run.seated ? 'Return to the lecture bench' : 'Carry the specimen to the bench', detail: 'Follow the leads through the doorway beside the fireplace to the brass contact posts.', target: 'stage' }
  if (step === 3) return { id: 'place', title: 'Place the specimen in the jaws', detail: 'Move the tongs from the green rest to the gap between the two brass posts.' }
  if (step === 4) return {
    id: 'clamp', title: 'Fasten both clamps', detail: 'Turn each brass screw until its jaw holds the specimen.',
    progress: { label: run.clamps.length + ' of 2 clamps fastened', parts: CLAMPS.map((side) => Number(run.clamps.includes(side))) },
  }
  if (!run.closed) return { id: 'contact', title: 'Close the contact switch', detail: 'Lower the brass lever on the right side of the bench to complete the circuit.' }
  return { id: 'observe', title: run.specimen === 'platinum' ? 'Watch the platinum fuse' : 'Observe the ' + specimen.name.toLowerCase(), detail: specimen.lookFor }
}

// A change of instructions can also mean walking away or interrupting a trial.
// Only an actual arrival or a completed operation earns the check mark.
export function objectiveAchieved(id: ObjectiveId, run: DavyRun, station: StationId | null, visit: VisitProgress) {
  switch (id) {
    case 'enter': return visit.entered
    case 'find-battery': return station === 'battery'
    case 'find-tray': return station === 'tray'
    case 'find-bench': return station === 'stage'
    case 'find-folio': return station === 'folio'
    case 'plates': return run.installed.length === 4
    case 'mix': return mixed(run,'wood')
    case 'draw': return run.jug > 0
    case 'fill': return chargedCount(run) === TROUGHS.length
    case 'link': return run.links.length === LINKS.length
    case 'choose': return Boolean(run.specimen) && !run.spent
    case 'place': return run.seated
    case 'clamp': return run.clamps.length === CLAMPS.length
    case 'contact': return run.closed || run.spent
    case 'observe': return run.spent
    case 'read': return visit.readFolio
    case 'leave': case 'finished': return visit.left
  }
}
