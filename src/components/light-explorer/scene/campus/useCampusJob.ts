import { useRef, useState, type RefObject } from 'react'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import type { CampusScenario } from '../edison/campus-scenarios'
import type { CampusArea } from '../edison/campus-layout'
import { demoFor, practiceAt, tongsAction, type TongsLocation } from '../edison/campus-work'
import { finishAction, matchesAction, nextAction, SLOTS, type Action, type StationId } from '../edison/factory-work'
import { nearWork, type CampusPoint } from './campus-position'
import type { CampusControls, WalkTarget } from './useCampusControls'

export function useCampusJob({ scenario, controls, walkTo, message, setMessage, spotFor, workplace, onCompleted, isAvailable }: {
  scenario: CampusScenario
  controls: RefObject<CampusControls>
  walkTo: (target: WalkTarget) => void
  message: string
  setMessage: (message: string) => void
  spotFor: (action: Action) => CampusPoint
  workplace: (point: CampusPoint) => string
  onCompleted: () => void
  isAvailable?: () => boolean
}) {
  const { initial, names, orders, practices, stations, toolName, toolTrial } = scenario
  const [shift, setShift] = useState(initial)
  const liveShift = useRef(initial)
  const [guided, setGuided] = useState(false)
  const [animation, setAnimation] = useState<Action | null>(null)
  const [sample, setSample] = useState<Action | null>(null)
  const [tongs, setTongs] = useState<TongsLocation>('shopTongs')
  const [selected, setSelected] = useState<StationId | null>(null)
  const transitioning = useExplorer((s) => s.transitioning)
  const disabled = Boolean(animation) || transitioning
  const action = guided ? nextAction(shift, orders, names) : undefined
  const done = shift.index === orders.length
  const carried = shift.held ? names[shift.held] : tongs === 'hand' ? toolName : null
  const currentAction = () => guided ? nextAction(liveShift.current, orders, names) : undefined

  const operate = (requested: Action) => {
    const input = controls.current
    if (input.busy || useExplorer.getState().transitioning || isAvailable?.() === false) return
    const spot = spotFor(requested)
    if (workplace(input.position) !== workplace(spot) || !nearWork(input.position, spot)) return
    if (requested.index >= 0) {
      if (tongs === 'hand' || !matchesAction(currentAction(), requested)) return
    } else if (guided) return
    else if (requested.part === 'tongs') {
      if (requested.verb === 'take' && (requested.slot !== tongs || liveShift.current.held)) return
      if (requested.verb === 'place' && tongs !== 'hand') return
    } else if (!demoFor(requested, practices, toolTrial) || (requested === toolTrial.action && tongs !== 'hand')) return
    input.busy = true
    input.target = null
    setMessage('')
    setSample(null)
    setAnimation(requested)
  }

  const queue = (next: Action) => walkTo({ ...spotFor(next), action: next })
  const request = () => { if (action) queue(action) }

  const handleTongs = (area: CampusArea) => {
    if (disabled) return
    if (guided) { setMessage('Pause the lamp job to borrow practice tools.'); return }
    if (shift.held) { setMessage('Place the lamp part before picking up another tool.'); return }
    queue(tongs === 'hand'
      ? tongsAction(area === 'shop' ? 'shopTongs' : 'glassTongs', false, toolName)
      : tongsAction(tongs, true, toolName))
  }

  const workNearby = (area: CampusArea) => {
    const { position } = controls.current
    if (guided) {
      const current = currentAction()
      if (current && nearWork(position, spotFor(current), 0.87)) operate(current)
      else if (current) setMessage(`Walk up to the marked spot at ${stations[SLOTS[current.slot].station].name}.`)
      return
    }
    const candidates = practiceAt(area, practices, stations).map(({ action: practice }) => practice)
    if (tongs === 'hand') candidates.unshift(toolTrial.action)
    else if (!liveShift.current.held) candidates.unshift(tongsAction(tongs, true, toolName))
    const closest = candidates.map((candidate) => {
      const spot = spotFor(candidate)
      return { candidate, distance: nearWork(position, spot) ? Math.hypot(spot.x - position.x, spot.z - position.z) : Infinity }
    }).sort((a, b) => a.distance - b.distance)[0]
    if (closest && closest.distance <= 0.87) operate(closest.candidate)
    else setMessage('Walk up to a bench to work.')
  }

  const complete = (completed: Action) => {
    if (completed.index < 0) {
      if (completed.part === 'tongs') setTongs(completed.verb === 'take' ? 'hand' : completed.slot === 'shopTongs' ? 'shopTongs' : 'glassTongs')
      else {
        setSample(completed)
        setMessage(demoFor(completed, practices, toolTrial)?.note ?? '')
      }
    } else {
      const next = finishAction(liveShift.current, completed, orders)
      liveShift.current = next
      setShift(next)
      if (next.index === orders.length) onCompleted()
    }
    if (completed.effect === 'seal' || completed.effect === 'light') leAudio.sealTing()
    else leAudio.buildTick()
    setAnimation(null)
    controls.current.busy = false
  }

  const clearSample = () => {
    setSample(null)
    setMessage('')
  }

  const toggleJob = () => {
    if (disabled || controls.current.busy) return
    if (tongs === 'hand') { setMessage('Set down the tongs before starting the lamp job.'); return }
    controls.current.target = null
    setSelected(null)
    clearSample()
    setGuided(!guided)
  }

  const playAgain = () => {
    controls.current.target = null
    liveShift.current = initial
    setShift(initial)
    setMessage('')
  }

  return {
    shift, animation, sample, tongs, message, guided, selected, setSelected, disabled, action, done, carried,
    station: action ? SLOTS[action.slot].station : null,
    intro: shift.index === 0 && !shift.held,
    currentAction, operate, queue, request, handleTongs, workNearby, complete, clearSample, toggleJob, playAgain,
  }
}

export type CampusJob = ReturnType<typeof useCampusJob>
