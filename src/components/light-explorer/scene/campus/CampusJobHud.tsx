import type { ReactNode, RefObject } from 'react'
import { ArrowRight, Check, Hand, LampDesk, MapPin, RotateCcw } from 'lucide-react'
import { getSources } from '@/data/sources'
import type { CampusArea } from '../edison/campus-layout'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { practiceAt } from '../edison/campus-work'
import { SLOTS, type StationId } from '../edison/factory-work'
import type { CampusJob } from './useCampusJob'

export const STATUS_BUTTON = 'inline-flex min-h-10 items-center gap-2 rounded-md border border-[#d1b58c]/45 bg-[#292219]/90 px-3 text-xs font-semibold text-[#fff0d2] transition hover:bg-[#503a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd48d]'
const WORK_BUTTON = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#ffd08a] px-4 text-sm font-bold text-[#2f2015] shadow-md transition hover:bg-[#ffdfa9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#ffd08a] aria-disabled:cursor-wait aria-disabled:opacity-65 sm:w-auto'

export function CampusHeader({ scenario, title, titleRef, position, children, map, compact = false }: {
  scenario: CampusJobScenario
  title: string
  titleRef: RefObject<HTMLHeadingElement | null>
  position: string
  children: ReactNode
  map?: ReactNode
  compact?: boolean
}) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(24,19,15,0.8),transparent_24%,transparent_69%,rgba(24,19,15,0.84))]" />
      <header className={`pointer-events-none absolute inset-x-0 flex items-start justify-between gap-2 p-3 sm:p-6 lg:px-10 ${position}`}>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffd394] sm:text-xs">{scenario.place} · {scenario.date}</p>
          <h1 tabIndex={-1} ref={titleRef} className="mt-0.5 font-serif text-[clamp(1.4rem,4.1vw,2.8rem)] leading-none tracking-tight focus:outline-none">{title}</h1>
          <div className={`pointer-events-auto mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2 ${compact
            ? 'max-sm:gap-1 max-sm:[&>button]:min-h-9 max-sm:[&>button]:px-2 max-sm:[&>details>summary]:min-h-9 max-sm:[&>details>summary]:px-2'
            : ''}`}>
            {children}
          </div>
        </div>
        {map}
      </header>
    </>
  )
}

export function JobButton({ year, job, label, inspecting, onClick }: {
  year: number; job: CampusJob; label?: string; inspecting?: boolean; onClick?: () => void
}) {
  const { disabled, toggleJob, guided, intro, done } = job
  return (
    <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={onClick ?? toggleJob}>
      <LampDesk className="size-4 shrink-0" aria-hidden="true" />
      {guided ? (inspecting ? 'Resume lamp job' : 'Explore & practice') : intro ? label ?? 'Build the ' + year + ' lamp' : done ? 'View completed job' : 'Resume lamp job'}
    </button>
  )
}

export function CampusJobHud({ scenario, job, area, workLocation, stationHere, onYard, children }: {
  scenario: CampusJobScenario
  job: CampusJob
  area: CampusArea
  workLocation: (station: StationId) => string
  stationHere?: (station: StationId) => boolean
  onYard?: () => void
  children?: ReactNode
}) {
  const { year, era, stations, orders, practices, toolName, toolTrial } = scenario
  const { shift, animation, sample, tongs, message, guided, selected, setSelected, disabled, action, station, done, carried,
    queue, request, handleTongs, clearSample, playAgain } = job
  const order = orders[shift.index]
  const source = order?.kind === 'work' && order.source ? getSources([order.source])[0] : undefined
  const practice = practiceAt(area, practices, stations).filter(({ action: demo }) => {
    const id = SLOTS[demo.slot].station
    return (!stationHere || stationHere(id)) && (!selected || id === selected)
  })

  return (
    <footer className={`pointer-events-none absolute inset-x-0 p-2.5 sm:p-5 lg:px-10 ${era === 'tungsten' || era === 'langmuir' ? 'bottom-14' : 'bottom-0'}`}>
      {guided && action && station && order ? (
        <section aria-label={year + ' lamp job'} className="pointer-events-auto mx-auto grid max-w-3xl gap-2 rounded-xl border border-[#c49b63]/75 bg-[#272017]/95 px-3.5 py-2.5 shadow-2xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-5 sm:px-5 sm:py-3">
          <div className="min-w-0">
            <p className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffd48d] sm:text-xs">
              <span>{era === 'tungsten' ? 'Later paste-process job' : 'Lamp job'} · {order.phase}</span><span className="tabular-nums">{shift.index + 1} / {orders.length}</span>
            </p>
            <div className="mt-1 h-1 overflow-hidden rounded bg-[#68533a]" aria-hidden="true">
              <div className="h-full rounded bg-[#ffca79]" style={{ width: `${100 * shift.index / orders.length}%` }} />
            </div>
            <h2 aria-live="polite" className="mt-1 font-serif text-[clamp(1.03rem,3vw,1.36rem)] leading-tight">{action.label}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#e9d3b3]">
              <span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{workLocation(station)} · {stations[station].name}</span>
              {carried && <span className="inline-flex items-center gap-1"><Hand className="size-3" aria-hidden="true" />Carrying {carried.toLowerCase()}</span>}
            </p>
            {order.kind === 'work' && <p className={`mt-1 text-xs text-[#e0c7a7] ${source || era === 'fluorescent' || era === 'hid' || era === 'cfl' ? '' : 'hidden sm:block'}`}>{order.description}</p>}
            {source && <a className="mt-1 inline-block text-xs text-[#ffd48d] underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>}
            <p role="status" className="mt-1 text-[11px] text-[#efcd9c]">{message || (animation ? 'Working…' : 'WASD, arrows, or tap to walk · E or tap at the work spot')}</p>
          </div>
          <button type="button" aria-disabled={disabled} className={WORK_BUTTON} onClick={request} aria-label={action.label}>
            {animation ? 'Working…' : 'Walk to the work spot'} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </section>
      ) : guided && done ? (
        <section aria-label="Shift complete" className="pointer-events-auto mx-auto max-w-lg rounded-xl border border-[#d5a66b] bg-[#272017]/95 px-5 py-4 shadow-2xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffd48d]"><Check className="size-4" aria-hidden="true" /> {era === 'hid' || era === 'cfl' ? 'Lamp job complete' : 'Lamp test passed'}</p>
          <h2 aria-live="polite" className="mt-1 font-serif text-2xl">{scenario.finish}</h2>
          <p className="mt-1 text-sm text-[#ebd4b5]">{scenario.result}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={playAgain} className={STATUS_BUTTON}><RotateCcw className="size-4" aria-hidden="true" /> Build another</button>
            <a className={STATUS_BUTTON} href={scenario.artifact} target="_blank" rel="noreferrer"><LampDesk className="size-4" aria-hidden="true" /> {era === 'cfl' ? 'See the Philips 1980 sheet' : era === 'incandescent-era' || era === 'hid' ? 'See the patent drawing' : era === 'fluorescent' ? 'See the Mazda F sales kit' : 'See the historical lamp'}</a>
          </div>
        </section>
      ) : (
        <section aria-label="Free roam and practice" className="pointer-events-auto mx-auto max-w-3xl rounded-xl border border-[#c49b63]/65 bg-[#272017]/95 px-3.5 py-2.5 shadow-xl sm:px-5 sm:py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="font-serif text-lg">{selected ? stations[selected].name : area === 'yard' ? 'Explore the campus' : era === 'hid' || era === 'cfl' || era === 'incandescent-era' ? 'Visit a station' : 'Practice at a bench'}</h2>
            {carried && <span className="inline-flex items-center gap-1 text-xs text-[#ffd48d]"><Hand className="size-3" aria-hidden="true" />Carrying {carried.toLowerCase()}</span>}
            {selected && <button className="min-h-8 px-1 text-xs underline underline-offset-2" type="button" onClick={() => setSelected(null)}>All benches</button>}
          </div>
          <p role="status" className="mt-0.5 text-[11px] text-[#efcd9c]">{message || (animation ? 'Working…' : area === 'yard' ? 'Walk to any door or choose a building on the map.' : era === 'hid' || era === 'cfl' || era === 'incandescent-era' ? 'Choose a station to inspect its equipment.' : 'Tap a bench or choose a tool to practice.')}</p>
          {(onYard || tongs === 'hand' || ((era === 'langmuir' || era === 'hid' || era === 'cfl' || era === 'incandescent-era') && children)) && (
            <div className="mt-2 flex max-h-[26dvh] flex-wrap gap-1.5 overflow-y-auto">
              {children}
              {practice.map(({ action: demo }) => <button key={demo.label} type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => queue(demo)}>{demo.label}</button>)}
              {toolTrial && (tongs === 'hand' || (tongs === 'shopTongs' && area === 'shop') || (tongs === 'glassTongs' && area === 'glass')) &&
                <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => handleTongs(area)}>{tongs === 'hand' ? 'Set down the ' + toolName : 'Pick up ' + toolName}</button>}
              {toolTrial && tongs === 'hand' && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => queue(toolTrial.action)}>{toolTrial.action.label}</button>}
              {sample && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={clearSample}>Clear sample</button>}
              {onYard && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={onYard}>Return to the yard</button>}
            </div>
          )}
        </section>
      )}
    </footer>
  )
}
