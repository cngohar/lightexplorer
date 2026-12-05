'use client'

import { Lightbulb } from 'lucide-react'
import { getSources } from '@/data/sources'
import { useExplorer } from '@/lib/explorer-store'
import { branchCircuit, MENLO_SUPPLY as SUPPLY, MENLO_LAMP_OHMS as LAMP_OHMS } from '@/lib/menlo-circuit'
import { CONTROL } from './MenloHud'

const BANKS = [['Laboratory', 28], ['Office', 8], ['Street lamps', 6]] as const
export default function DynamoCard({ on, toggle, showYard, nickname, lampConnected, mode, switches, branches, setMode, toggleBranch }: {
  on: boolean; toggle: () => void; showYard: () => void; nickname: boolean; lampConnected: boolean
  mode: 'series' | 'parallel'; switches: boolean[]; branches: ReturnType<typeof branchCircuit>
  setMode: (mode: 'series' | 'parallel') => void; toggleBranch: (index: number) => void
}) {
  const lamps = BANKS.reduce((total, [, count]) => total + count, Number(lampConnected))
  const campus = branchCircuit('parallel', Array(lamps).fill(on), SUPPLY, LAMP_OHMS)
  const night = useExplorer((s) => s.nightMode)
  const toggleNight = useExplorer((s) => s.toggleNight)
  return <aside aria-label="Demonstration Dynamo" className="pointer-events-auto fixed inset-x-3 bottom-16 z-40 max-h-[48dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 text-[#4a4033] shadow-xl sm:inset-x-auto sm:right-3 sm:w-88">
    <h2 className="font-serif text-xl font-semibold">Demonstration Dynamo</h2>
    <p className="mt-1 text-xs">The Machine Shop supplied the December demonstration. Francis Upton and Charles Batchelor worked with Edison on its bipolar generator.</p>
    {nickname && <p role="status" className="mt-2 text-xs font-semibold">Long-Waisted Mary Ann · The tall upright magnets gave this design its nickname.</p>}
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button type="button" className={CONTROL} aria-pressed={on} onClick={toggle}>{on ? 'Open campus circuit' : 'Energize campus'}</button>
      <button type="button" className={CONTROL} aria-pressed={night} onClick={toggleNight}>{night ? 'Daylight' : 'Night view'}</button>
      <button type="button" className={CONTROL} onClick={showYard}>View from yard</button>
    </div>
    <div className="mt-3 rounded-lg bg-[#f6efdd] p-2.5 text-xs">
      <h3 className="font-semibold">Simulated campus load</h3>
      <p role="status" className="mt-1 tabular-nums">{on ? lamps : 0} lamps lit · {on ? SUPPLY : 0} V · {campus.total.toFixed(1)} A · {campus.watts.toFixed(0)} W</p>
      {lampConnected && <p className="mt-1 text-[11px]">Your December lamp is connected to the demonstration circuit.</p>}
      <ul className="mt-1 grid grid-cols-3 gap-1 text-[11px]">
        {BANKS.map(([area, count]) => <li key={area}>{area} <span className="block tabular-nums">{on ? (count * SUPPLY / LAMP_OHMS).toFixed(1) : '0.0'} A</span></li>)}
      </ul>
      <p className="mt-2 text-[11px]">Interpretive reconstruction. The model’s lamp counts, wiring and equipment position illustrate distribution.</p>
    </div>
    <details className="mt-3 border-t border-[#eadcbc] pt-2">
      <summary className="cursor-pointer text-sm font-semibold">Subdivision of Light</summary>
      <p className="mt-1 text-xs">Energize the campus, then open a switch to see which lamps stay lit on the rack. The reconstruction uses a simulated {SUPPLY} V supply and {LAMP_OHMS} Ω per lamp.</p>
      <div role="group" aria-label="Circuit arrangement" className="mt-2 flex gap-1.5">
        {(['series', 'parallel'] as const).map((kind) => <button type="button" key={kind} className={CONTROL} aria-pressed={kind === mode} onClick={() => setMode(kind)}>{kind === 'series' ? 'Series' : 'Parallel'}</button>)}
      </div>
      <div role="group" aria-label="Lamp switches" className={`mt-2 grid gap-1.5 ${mode === 'series' ? 'grid-cols-3' : ''}`}>
        {branches.lamps.map((amps, i) => <button type="button" key={i} aria-label={`Lamp ${i + 1} switch, ${switches[i] ? 'closed' : 'open'}, ${amps > 0 ? 'lit' : 'dark'}`} aria-pressed={switches[i]} className={`${CONTROL} justify-center gap-1 px-1.5 tabular-nums`} onClick={() => toggleBranch(i)}>
          <Lightbulb className={`size-4 ${amps > 0 ? 'fill-[#ffbf5a] text-[#8a5a20]' : 'text-[#746b60]'}`} aria-hidden="true" />
          <span>{i + 1} · {switches[i] ? 'Closed' : 'Open'}<span className="block">{amps.toFixed(2)} A {amps > 0 ? '· Lit' : '· Dark'}</span></span>
        </button>)}
      </div>
      <p className="mt-2 text-xs tabular-nums" role="status">
        {mode === 'parallel' ? `I₁ + I₂ + I₃ = ${branches.total.toFixed(2)} A` : `Shared current = ${branches.total.toFixed(2)} A`}
      </p>
    </details>
    <p className="mt-2 flex gap-3 text-xs">
      {getSources(['rutgers-demo', 'rutgers-dynamo', 'si-mary-ann']).map((source) => <a key={source.id} className="text-[#345e70] underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}
    </p>
  </aside>
}
