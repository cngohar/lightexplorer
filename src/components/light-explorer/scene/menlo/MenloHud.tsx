'use client'

import { useRef, useState, type ReactNode, type RefObject } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getSources } from '@/data/sources'
import { loadMenloRuns, MENLO_RUN_LABELS, menloRunTitle } from '@/lib/menlo-progress'
import { useExplorer } from '@/lib/explorer-store'
import type { CampusPoint } from '../edison/campus-layout'
import { BUILDING_KEYS, CHRISTIE_X, INSPECT, INSPECT_NAMES, ROOM_NAMES, SITE, START, STAIRS, WOODBRIDGE_Z, doorPoint, workStand, type MenloFocus, type MenloRoom } from './menlo-layout'
import { EVIDENCE, LAMP_RECORDS, menloRegisterSearch, SOURCES } from './menlo-evidence'

export const CONTROL = 'inline-flex min-h-10 items-center rounded-md border border-[#cfbc98] bg-[#fffaf0] px-3 text-xs font-semibold text-[#503821] hover:bg-[#f3e6ca] focus-visible:outline-2 focus-visible:outline-[#3f6e8c] disabled:opacity-50'

export function MenloMap({ room, position, navigate, focus, onClose }: {
  room: MenloRoom; position: CampusPoint; navigate: (p: CampusPoint) => void; focus: (id: MenloFocus) => void; onClose: () => void
}) {
  const [upper, setUpper] = useState(room === 'upperLab' || room === 'library')
  const go = (p: CampusPoint) => { onClose(); navigate(p) }
  const visit = (id: MenloFocus) => { onClose(); focus(id) }
  return <>
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <button type="button" className={CONTROL} aria-pressed={!upper} onClick={() => setUpper(false)}>Ground & yard</button>
      <button type="button" className={CONTROL} aria-pressed={upper} onClick={() => setUpper(true)}>Upper floors</button>
      <span className="text-xs text-[#725b41]">You are in {ROOM_NAMES[room]}.</span>
    </div>
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <svg role="img" aria-label="Map showing the Machine Shop behind the Main Laboratory and the Office at Christie Street and Woodbridge Avenue" viewBox="-30 -52 75 103" className="mx-auto max-h-[42dvh] w-full rounded-lg border border-[#dbccaa] bg-[#efe4ca]">
        <path d={`M -29 -49 H 42 M -29 ${WOODBRIDGE_Z} H ${CHRISTIE_X} M ${CHRISTIE_X} -51 V 50`} stroke="#b7a686" strokeWidth="1.5" fill="none" />
        <g fontSize="2.25" fill="#69533b">
          <text x="-28" y="-50">Middlesex Avenue</text><text x="-28" y="50">Woodbridge Avenue</text>
          <text x="41" y="-23" transform="rotate(90 41 -23)">Christie Street</text>
        </g>
        {BUILDING_KEYS.filter((id) => !upper || SITE[id].floors === 2).map((id) => {
          const b = SITE[id]
          return <g key={id}>
            <rect x={b.x - b.w / 2} y={b.z - b.d / 2} width={b.w} height={b.d} rx="0.5" fill={b.wall} stroke="#6e523f" strokeWidth=".35" />
            <text x={id === 'lab' ? -5 : b.x + b.w / 2 + 1} y={b.z + 1} textAnchor={id === 'lab' ? 'end' : 'start'} fontSize="2.05" fontWeight="bold" fill="#4d3928">{id === 'office' ? upper ? 'Library' : 'Office' : id === 'lab' ? upper ? 'Upper hall' : 'Main Lab' : id === 'shop' ? 'Machine Shop' : id === 'glass' ? 'Glass House' : id === 'carbon' ? 'Carbon Shed' : id === 'smith' ? 'Blacksmith Shed' : 'Carpenter Shed'}</text>
          </g>
        })}
        {upper && ['test', 'vacuum', 'filament', 'library'].map((id) => {
          const p = INSPECT[id as MenloFocus]
          return <circle key={id} cx={p.x} cy={p.z} r="0.7" fill="#764b2c" />
        })}
        {!upper && <path d="M-3.5 4 H3.5" stroke="#76563c" strokeWidth=".3" strokeDasharray=".6 .35" />}
        {upper === Boolean(position.level) && <circle cx={position.x} cy={position.z} r="1.13" fill="#376a76" stroke="#fffaf0" strokeWidth=".33" />}
      </svg>
      <div className="flex flex-wrap content-start gap-1.5 sm:max-h-[45dvh] sm:overflow-auto">
        {!upper && <>
          <button type="button" className={CONTROL} onClick={() => go(START)}>Demonstration yard</button>
          {BUILDING_KEYS.map((id) => <button type="button" className={CONTROL} key={id} onClick={() => go(doorPoint(id))}>{id === 'office' ? 'Office · Ground floor' : SITE[id].name}</button>)}
          <button type="button" className={CONTROL} onClick={() => visit('trials')}>Spare experiment room</button>
          <button type="button" className={CONTROL} onClick={() => go(workStand('stores'))}>Parts & Tools</button>
          <button type="button" className={CONTROL} onClick={() => visit('generator')}>Machine Shop generator</button>
          <button type="button" className={CONTROL} onClick={() => go(workStand('stem'))}>Lead & Stem Bench</button>
          <button type="button" className={CONTROL} onClick={() => go(workStand('glass'))}>Glassblowing Bench</button>
        </>}
        {upper && <>
          <button type="button" className={CONTROL} onClick={() => go({ x: STAIRS.lab.x, z: STAIRS.lab.top - 0.24, level: 1 })}>Main Lab · Upper hall</button>
          <button type="button" className={CONTROL} onClick={() => visit('library')}>Technical Library</button>
          <button type="button" className={CONTROL} onClick={() => go(workStand('assembly'))}>Lamp Assembly</button>
          {(['test', 'vacuum', 'filament'] as const).map((id) => <button type="button" className={CONTROL} key={id} onClick={() => visit(id)}>{INSPECT_NAMES[id]}</button>)}
        </>}
      </div>
    </div>
    <p className="mt-2 text-xs text-[#725b41]">Building spacing follows a 1925 composite map. Shed locations and workshop interiors are reconstructed.</p>
  </>
}

export function MenloDialog({ kind, open, onOpenChange, restoreFocus, children }: {
  kind: 'map' | 'records'; open: boolean; onOpenChange: (value: boolean) => void; restoreFocus: (event: Event) => void; children: ReactNode
}) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent onCloseAutoFocus={restoreFocus} className="max-h-[88dvh] max-w-2xl overflow-y-auto border-[#cfbc98] bg-[#fffaf0] text-[#453321]">
      <DialogHeader>
        <DialogTitle>{kind === 'map' ? 'Menlo Park campus map' : '1879 lamp-work register'}</DialogTitle>
        <DialogDescription className="text-[#725b41]">{kind === 'map' ? 'Choose a destination to walk there.' : 'Source-linked register for Edison electric-light work in 1879, with reconstruction notes.'}</DialogDescription>
      </DialogHeader>
      {children}
    </DialogContent>
  </Dialog>
}

function SourceLinks({ ids }: { ids: readonly string[] }) {
  return <div className="flex flex-wrap gap-x-3 gap-y-1">{getSources([...ids]).map((source) => (
    <a className="text-xs text-[#345e70] underline" key={source.id} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
  ))}</div>
}

function BuildingNotes({ room, expanded = false }: { room: MenloRoom; expanded?: boolean }) {
  return <details open={expanded || undefined} className="rounded-lg border border-[#e1d1af] bg-[#faf1dc] p-3">
    <summary className="cursor-pointer font-semibold">{ROOM_NAMES[room]}</summary>
    <ul className="mt-2 space-y-2.5 text-sm">
      {EVIDENCE[room].map(([type, confidence, claim, ...refs]) => <li key={type}>
        <strong>{type} · {confidence}</strong>
        <p>{claim}</p>
        <div className="flex flex-wrap gap-x-3">
          {refs.map((ref) => <a className="text-xs text-[#345e70] underline" key={ref} href={SOURCES[ref][2]} target="_blank" rel="noreferrer">{SOURCES[ref][0]} ({SOURCES[ref][1]})</a>)}
        </div>
      </li>)}
    </ul>
  </details>
}

export function MenloRecords({ room }: { room: MenloRoom }) {
  const [query, setQuery] = useState('')
  const [runs] = useState(loadMenloRuns)
  const history = useRef<HTMLHeadingElement>(null)
  const matches = menloRegisterSearch(query)
  const sourceTitles = (ids: readonly string[]) => getSources([...ids]).map((source) => source.title).join(' ')
  const historical = LAMP_RECORDS.filter(({ date, specimen, result, status, refs }) => matches(`${date} ${specimen} ${result} ${status} ${sourceTitles(refs)}`))
  const visitorRuns = runs.filter((run) => matches(`${run.recordedAt} ${new Date(run.recordedAt).toLocaleString()} ${menloRunTitle(run)} ${run.detail} ${run.historical ?? ''} ${MENLO_RUN_LABELS[run.outcome]} ${sourceTitles(run.sourceIds)}`))
  const showLocalNotes = room !== 'yard'
  return <div className="space-y-3">
    <p className="text-sm">A modern index of Edison’s 1879 lighting work. Staff kept experiment notebooks around the laboratory and used the upstairs library for books and journals.</p>
    <div className="flex flex-wrap items-end gap-2">
      <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold">Search the 1879 lamp-work register
        <input className="min-h-10 rounded-md border border-[#cfbc98] bg-white px-3 font-normal" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Date, material, result, source…" />
      </label>
      <button type="button" className={CONTROL} onClick={() => history.current?.focus()}>View your attempts</button>
    </div>
    {!query.trim() && showLocalNotes && <BuildingNotes room={room} expanded={room !== 'office' && room !== 'library'} />}
    {!query.trim() && room === 'library' && <section className="rounded-lg border border-[#e1d1af] bg-[#faf1dc] p-3">
      <h3 className="font-semibold">Selected lighting references</h3>
      <SourceLinks ids={['rutgers-carbon-filament', 'rutgers-batchelor-1831', 'rutgers-december-orders', 'si-nmah-995925']} />
    </section>}
    <section aria-label="Historical lamp-work records" className="rounded-lg border border-[#e1d1af] bg-[#faf1dc] p-3">
      <h3 className="font-semibold">Historical records</h3>
      <ul className="mt-2 space-y-3 text-sm">
        {historical.map((record) => <li key={`${record.date}-${record.specimen}`}>
          <strong>{record.date} · {record.specimen}</strong><p>{record.result}</p><p className="text-xs text-[#725b41]">{record.status}</p>
          <SourceLinks ids={record.refs} />
        </li>)}
        {!historical.length && <li className="text-sm">No historical entries match this search.</li>}
      </ul>
    </section>
    <section aria-label="Player experiment history" className="rounded-lg border border-[#e1d1af] bg-[#faf1dc] p-3">
      <h3 ref={history} tabIndex={-1} className="font-semibold">Your experiment history</h3>
      <p className="text-xs text-[#725b41]">The register uses browser storage for up to 100 recent attempts.</p>
      <ul className="mt-2 space-y-3 text-sm">
        {visitorRuns.map((run, index) => <li key={`${run.recordedAt}-${index}`}>
          <strong>{menloRunTitle(run)}</strong>
          <p className="text-xs text-[#725b41]">{new Date(run.recordedAt).toLocaleString()} · {MENLO_RUN_LABELS[run.outcome]}</p>
          <p>{run.detail}</p>
          {run.historical && <p className="mt-1"><strong>Historical</strong> · {run.historical}</p>}
          <SourceLinks ids={run.sourceIds} />
        </li>)}
        {!visitorRuns.length && <li className="text-sm">No saved experiment attempts match this search.</li>}
      </ul>
    </section>
    {!query.trim() && <section className="space-y-2" aria-label="Building and room notes">
      <h3 className="font-semibold">Building and room notes</h3>
      {(Object.keys(EVIDENCE) as MenloRoom[]).filter((id) => !showLocalNotes || id !== room).map((id) => <BuildingNotes key={id} room={id} />)}
    </section>}
  </div>
}

export function StationActions({ focus, onWalk, openRecords, trialsButton, trialsOpen, onTrials }: {
  focus: MenloFocus; onWalk: () => void; openRecords: () => void;
  trialsButton: RefObject<HTMLButtonElement | null>; trialsOpen: boolean; onTrials: () => void
}) {
  const st = useExplorer.getState()
  const tour = useExplorer((s) => s.tourStep)
  const build = useExplorer((s) => s.buildActive)
  const activeTool = useExplorer((s) => s.activeTool)
  if (tour >= 0 || build || focus === 'test') return null
  const shed = focus === 'carbon' || focus === 'carpenter' || focus === 'smith'
  const office = focus === 'office' || focus === 'library'
  return <nav aria-label={INSPECT_NAMES[focus]} className="absolute inset-x-0 bottom-3 z-40 flex flex-wrap justify-center gap-2 px-3">
    <button className={CONTROL} type="button" onClick={onWalk}>Walk campus</button>
    {(shed || office || focus === 'generator') && <button className={CONTROL} type="button" onClick={openRecords}>{office ? '1879 lamp-work register' : 'Display notes'}</button>}
    {office && <>
      <button className={CONTROL} type="button" aria-pressed={activeTool === 'history'} onClick={() => st.setActiveTool(activeTool === 'history' ? 'none' : 'history')}>History</button>
      <button className={CONTROL} type="button" onClick={() => st.setPanel('notebook')}>Notebook & report</button>
    </>}
    {focus === 'vacuum' && <button className={CONTROL} type="button" aria-pressed={activeTool === 'vacuum'} onClick={() => st.setActiveTool(activeTool === 'vacuum' ? 'none' : 'vacuum')}>Vacuum controls</button>}
    {focus === 'filament' && <button className={CONTROL} type="button" aria-pressed={activeTool === 'power'} onClick={() => st.setActiveTool(activeTool === 'power' ? 'none' : 'power')}>Materials</button>}
    {focus === 'trials' && <button ref={trialsButton} className={CONTROL} type="button" onClick={onTrials}>{trialsOpen ? 'Close Trials' : 'Open Filament Trials'}</button>}
  </nav>
}
