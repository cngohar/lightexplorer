'use client'

import { useState, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getSources } from '@/data/sources'
import { DECEMBER_NTC_OHMS, SEPTEMBER_OXIDES } from '@/data/trial-candidates'
import { STAGED_BAKE } from '@/lib/filament-trials'
import { menloChapterUnlocked, type MenloProgress } from '@/lib/menlo-progress'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import type { CampusJob } from '../campus/useCampusJob'
import { SLOTS, STATIONS, type Order } from '../edison/factory-work'
import { CONTROL } from './MenloHud'
import { MENLO_MISSIONS, MUFFLE_WEIGHTS, SHUNT_RESULT, menloMission, nextMenloChapter, shuntEffect, type CarbonMethod, type MuffleWeight } from './menlo-campaign'
import { ROOM_NAMES, stationRoom } from './menlo-layout'

function ChapterSources({ ids }: { ids: string[] }) {
  return <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
    {getSources(ids).map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{source.title}</a></li>)}
  </ul>
}

function CraftingNotes({ orders }: { orders: Order[] }) {
  const steps = orders.filter((order) => order.kind === 'work' && order.source)
  return <details className="mt-2 text-xs">
    <summary className="cursor-pointer font-semibold">How the parts are made</summary>
    <ul className="mt-1.5 space-y-2">
      {steps.map((step) => step.kind === 'work' && step.source && <li key={step.label}>
        <strong>{step.label}</strong>
        <p>{step.description}</p>
        <ChapterSources ids={[step.source]} />
      </li>)}
    </ul>
  </details>
}

export function ThermalShunt({ onClose, onApply, restoreFocus }: {
  onClose: () => void; onApply: (result: keyof typeof SHUNT_RESULT) => void; restoreFocus: (event: Event) => void
}) {
  const [gap, setGap] = useState(76)
  const [voltage, setVoltage] = useState(85)
  const result = shuntEffect(gap, voltage)
  return <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent onCloseAutoFocus={restoreFocus} className="max-h-[88dvh] overflow-y-auto border-[#cfbc98] bg-[#fffaf0] text-[#453321]">
      <DialogHeader>
        <DialogTitle>Calibrate the thermal shunt</DialogTitle>
        <DialogDescription>Turn the contact screw and raise the supply. When the hot wire expands enough to close the contact, the shunt diverts current around the spiral.</DialogDescription>
      </DialogHeader>
      <label className="text-sm font-semibold">Contact screw gap · {gap}% simulated
        <input type="range" className="mt-2 block w-full accent-[#81532b]" min={0} max={100} value={gap} onChange={(event) => setGap(event.target.valueAsNumber)} />
        <span className="flex justify-between text-xs font-normal"><span>Close</span><span>Wide</span></span>
      </label>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-xs font-semibold">Supply · Simulated</legend>
        {[85, 110, 135].map((step) => <button type="button" key={step} className={`${CONTROL} aria-pressed:bg-[#ead7b3]`}
          aria-pressed={voltage === step} onClick={() => setVoltage(step)}>{step} V</button>)}
      </fieldset>
      <p role="status" className="rounded-md bg-[#f3e6cb] p-2.5 text-sm">
        {voltage === 85 && result === 'regulator' ? 'Low supply. The arm moves as the spiral warms.' : SHUNT_RESULT[result]}
      </p>
      <button type="button" className={CONTROL} disabled={voltage !== 135} onClick={() => onApply(result)}>Run test at 135 V</button>
      <ChapterSources ids={['us-214636', 'us-214637']} />
    </DialogContent>
  </Dialog>
}

export function OxideCharge({ index, change, disabled }: { index: number; change: (index: number) => void; disabled: boolean }) {
  return <label className="mt-2 flex flex-wrap items-center gap-2 text-xs">
    Sept. 24 oxide coat
    <select className="min-h-8 rounded bg-[#fffaf0] px-2 text-[#453321]" value={index} disabled={disabled}
      onChange={(event) => change(Number(event.target.value))}>
      {SEPTEMBER_OXIDES.map(({ id, name }, i) => <option key={id} value={i}>{name}</option>)}
    </select>
    <span className="text-[#e0c6a1]">Use the patent’s mixing method for magnesia. The other notebook samples use issued charges. Test response is simulated.</span>
  </label>
}

export function MuffleCharge({ weight, change, warped, disabled }: {
  weight: MuffleWeight | null; change: (weight: MuffleWeight) => void; warped: boolean; disabled: boolean
}) {
  return <fieldset className="mt-2 rounded-md border border-[#c49b63]/45 p-2">
    <legend className="px-1 text-xs font-semibold">Muffle weight · grains Troy</legend>
    <div className="flex flex-wrap gap-1.5">
      {MUFFLE_WEIGHTS.map((grains) => <button type="button" key={grains} className={`${STATUS_BUTTON} aria-pressed:bg-[#634722]`}
        aria-pressed={grains === weight} disabled={disabled} onClick={() => change(grains)}>{grains ? `${grains} grains` : 'Unweighted'}</button>)}
    </div>
    <p className="mt-1 text-[11px] text-[#e0c6a1]">Historical · The Dec. 8 notebook records these three weights. It gives a half-hour muffle hold for the 400-grain trial.</p>
    {warped && <p role="status" className="mt-1 text-xs text-[#ffd08a]">Simulated · The unweighted horseshoe curled. Choose a weight and bake a fresh blank.</p>}
    {weight === 126 && <p className="mt-1 text-[11px]">Historical · From the 126-grain batch, Nos. 141–142 measured {DECEMBER_NTC_OHMS.map((pair) => `${pair.join(' → ')} Ω`).join(' and ')} before and after heating.</p>}
  </fieldset>
}

export function MenloCampaign({ open, onOpenChange, progress, update, onStart, current, currentMethod, canResume, restoreFocus }: {
  open: boolean; onOpenChange: (open: boolean) => void; progress: MenloProgress; update: (patch: Partial<MenloProgress>) => void;
  onStart: (id: number, method: CarbonMethod, reset?: boolean) => void; current: number; currentMethod: CarbonMethod; canResume: boolean; restoreFocus: (event: Event) => void
}) {
  const next = nextMenloChapter(progress) ?? 6
  const [selected, setSelected] = useState(canResume ? current : next)
  const [method, setMethod] = useState<CarbonMethod>(currentMethod)
  const chapter = menloMission(selected, method)
  const unlocked = menloChapterUnlocked(progress, selected)
  const resume = canResume && selected === current && (selected !== 4 || method === currentMethod)

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent onCloseAutoFocus={restoreFocus} className="max-h-[88dvh] overflow-y-auto border-[#cfbc98] bg-[#fffaf0] text-[#453321] sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Menlo Park campaign</DialogTitle>
        <DialogDescription>Begin with the platinum tutorial, then test the remaining prototypes in historical order. Workshop timing and electrical readings are simulated.</DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap gap-2">
        <label className={CONTROL}><input className="mr-2 accent-[#81532b]" type="checkbox" checked={progress.sandbox} onChange={(event) => update({ sandbox: event.target.checked })} />Sandbox / Unlock all</label>
        <label className={CONTROL}><input className="mr-2 accent-[#81532b]" type="checkbox" checked={progress.unforgiving} onChange={(event) => update({ unforgiving: event.target.checked })} />1879 Unforgiving Bench</label>
      </div>
      {progress.unforgiving && <p className="text-xs">Allow glass to settle before the next assembly or seal. The early pump also loses vacuum at rest.</p>}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2" role="group" aria-label="Campaign chapters">
        {MENLO_MISSIONS.map(({ id, title, date }) => {
          const locked = !menloChapterUnlocked(progress, id)
          return <button type="button" key={id} className={`rounded-md border px-2.5 py-2 text-left text-xs focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${selected === id ? 'border-[#89613a] bg-[#f3e6ca]' : 'border-[#d8c9a8] bg-[#fffdf6]'}`}
            aria-pressed={id === selected} onClick={() => setSelected(id)}>
            <strong>{id} · {title}</strong><span className="mt-0.5 block text-[#725b41]">{date}{locked ? ' · Locked' : progress.completed.includes(id) ? ' · Complete' : ''}</span>
          </button>
        })}
      </div>
      <section aria-label={chapter.title} className="rounded-lg border border-[#d8c9a8] p-3">
        <p className="text-sm">{chapter.brief}</p>
        <CraftingNotes orders={chapter.orders} />
        {selected === 4 && <label className="mt-2 block text-xs font-semibold">Carbon bake method
          <select className="ml-2 rounded border border-[#cbb98e] bg-[#fffdf6] p-1.5" value={method}
            onChange={(event) => setMethod(event.target.value as CarbonMethod)}>
            <option value="staged">Staged bake · 165°F, 220°F, 320°F</option>
            <option value="rapid">Rapid heating</option>
            <option value="paper-core">Spiral wound on paper</option>
            <option value="clay">Clay insulation</option>
          </select>
        </label>}
        <div className="mt-2 text-[#345e70]"><ChapterSources ids={chapter.sources} /></div>
        {!unlocked && <p className="mt-2 text-xs font-semibold">Finish the previous chapters to unlock this test.</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={CONTROL} disabled={!unlocked} onClick={() => onStart(selected, method)}>
            {resume ? 'Resume chapter' : selected === 1 ? 'Start guided tutorial' : 'Start chapter'}
          </button>
          {resume && <button type="button" className={CONTROL} onClick={() => onStart(selected, method, true)}>Restart chapter</button>}
        </div>
      </section>
    </DialogContent>
  </Dialog>
}

export function MenloChapterHud({ chapter, job, brittleFailure, testing, carbonMethod, onRetry, completion, setup, children }: {
  chapter: ReturnType<typeof menloMission>; job: CampusJob; brittleFailure: { description: string; source: string } | null; testing: boolean;
  carbonMethod: CarbonMethod;
  onRetry: () => void; completion?: ReactNode; setup?: ReactNode; children?: ReactNode
}) {
  const { id, title, brief, result, sources, effect } = chapter
  const failed = id < 4 || effect === 'soot'
  const action = job.action
  const currentWork = job.animation ?? action
  const currentOrder = currentWork && chapter.orders[currentWork.index]
  const atBake = id === 4 && carbonMethod === 'staged' && currentWork?.slot === 'carbonOven'
  const firstHold = atBake ? chapter.orders.findIndex((order) => order.kind === 'work' && order.slot === 'carbonOven' && order.effect === 'bake') : -1
  return <footer className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-5 lg:px-10">
    <section aria-label="Chapter work" className="pointer-events-auto mx-auto max-h-[44dvh] max-w-3xl overflow-y-auto rounded-xl border border-[#c49b63]/75 bg-[#272017]/95 px-3.5 py-2.5 text-[#f6ebd7] shadow-2xl sm:px-5 sm:py-3">
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="font-serif text-lg">{id} · {title}</h2>
        {!job.done && !brittleFailure && <button type="button" className={STATUS_BUTTON} aria-pressed={job.showHints} onClick={() => job.setShowHints(!job.showHints)}>
          Show next step hint
        </button>}
      </header>
      {brittleFailure ? <div className="space-y-2">
        <p role="status" className="text-xs text-[#ffcf92]">{brittleFailure.description}</p>
        <button type="button" className={STATUS_BUTTON} onClick={onRetry}>Retry with fresh glass</button>
        <ChapterSources ids={[brittleFailure.source]} />
      </div> : job.done ? <>
        {testing ? <p className="mt-1 text-xs">The lamp is fitted and sealed. At the Test Bench, run the 18-cell baseline, then add cells to finish the overnight replay.</p> :
          <details open className="mt-1 text-xs">
            <summary className="cursor-pointer font-semibold text-[#ffd08a]">{failed ? 'Why it failed' : 'Test results'}</summary>
            <p className="mt-1">{id === 4 && <strong>Historical · </strong>}{result}</p>
            <div className="mt-2"><ChapterSources ids={sources} /></div>
          </details>}
        <div className="mt-2 flex flex-wrap gap-2">{completion}</div>
      </> : <>
        <p className="mt-1 text-xs text-[#e9d3b3]">{brief}</p>
        {setup}
        {atBake && <div className="mt-2 rounded-md border border-[#c49b63]/45 p-2">
          <p className="text-[11px] text-[#e0c6a1]">Historical holds · Simulated timing</p>
          <ol className="mt-1 flex flex-wrap gap-1.5" aria-label="Staged bake holds">
            {STAGED_BAKE.map(({ fahrenheit, hold }, index) => {
              const complete = job.shift.completed?.includes(firstHold + index)
              const current = currentWork.effect === 'bake' && currentWork.index === firstHold + index
              return <li key={fahrenheit} aria-current={current ? 'step' : undefined}
                className={`rounded px-1.5 py-0.5 text-[11px] ${current ? 'bg-[#ffd08a] text-[#272017]' : 'bg-[#3d3225] text-[#f6ebd7]'}`}>
                {fahrenheit}°F · {hold}{complete && <span className="sr-only"> complete</span>}
                {complete && <span aria-hidden="true"> ✓</span>}
              </li>
            })}
          </ol>
        </div>}
        {job.carried && <p className="mt-1 text-xs">Carrying {job.carried.toLowerCase()}</p>}
        {job.showHints && action && <p className="mt-1 text-xs font-semibold text-[#ffd08a]">Hint · {action.label} at {STATIONS[SLOTS[action.slot].station].name}</p>}
        {currentOrder?.kind === 'work' && (job.animation || job.showHints) && <p className="mt-1 text-xs text-[#e9d3b3]">{currentOrder.description}</p>}
        <p role="status" className="mt-1 text-xs text-[#ffd08a]">{job.animation ? 'Working…' : job.message}</p>
        <div className="mt-2 grid max-h-[19dvh] gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2" role="group" aria-label="Available work">
          {job.available.map((task) => {
            const station = SLOTS[task.slot].station
            return <button key={task.index} type="button" className={`${STATUS_BUTTON} min-h-10 justify-between gap-1 text-left disabled:opacity-50`}
              disabled={job.disabled} onClick={() => job.queue(task)}>
              <span>{task.label}</span><span className="max-w-30 text-right text-[10px] text-[#e0c6a1]">{STATIONS[station].name} · {ROOM_NAMES[stationRoom(station)]}</span>
            </button>
          })}
        </div>
        <CraftingNotes orders={chapter.orders} />
        <details className="mt-2 text-xs"><summary className="cursor-pointer">Chapter sources</summary><ChapterSources ids={sources} /></details>
      </>}
      {children && <nav aria-label="Workshop destinations" className="mt-2 flex flex-wrap gap-1.5">{children}</nav>}
    </section>
  </footer>
}
