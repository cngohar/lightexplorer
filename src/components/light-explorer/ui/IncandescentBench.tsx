'use client'

import { useState } from 'react'
import { Lightbulb, Scale } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { LANGMUIR_COMPONENTS, LANGMUIR_COILED_SPEC } from '@/data/langmuir-era'
import { INCANDESCENT_COIL_SPEC } from '@/data/incandescent-era'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { NOMINAL_VOLTAGE, powerAt } from '@/lib/explorer-physics'
import { gasEquilibriumHeat, relativeEfficacy } from '@/lib/langmuir-physics'
import { CardButton, CardHeader, CardProse, MeterRow, NoteBox, PeriodCard } from './card-kit'

const FILAMENTS = [
  { id: 'coiled', label: 'Single coil', spec: LANGMUIR_COILED_SPEC },
  { id: 'double-coil', label: 'Double coil', spec: INCANDESCENT_COIL_SPEC },
] as const

const cardClass = 'inset-x-3 bottom-[4.8rem] max-h-[calc(100dvh-10.5rem)] overflow-y-auto sm:inset-x-auto sm:right-4 sm:w-[330px]'

export default function IncandescentBench() {
  const state = useExplorer(useShallow((s) => ({
    cleanUI: s.cleanUI, tourStep: s.tourStep, selected: s.selectedId, tool: s.activeTool,
    style: s.filamentStyle, gasFill: s.gasFill, valve: s.gasValve,
    powered: s.powered, broken: s.broken, voltage: s.voltage, heat: s.uiHeat,
  })))
  const [readings, setReadings] = useState<Partial<Record<(typeof FILAMENTS)[number]['id'], number>>>({})

  if (state.cleanUI || state.tourStep >= 0) return null

  const part = LANGMUIR_COMPONENTS.find(({ id }) => id === state.selected)
  if (part) return (
    <PeriodCard label="Lamp part inspector" className={cardClass}>
      <CardHeader icon={Lightbulb} tag="1936 lamp" title={part.id === 'lm-coiled-filament' ? 'Tungsten filament' : part.name}
        onClose={() => useExplorer.getState().selectComponent(null)} closeLabel="Close lamp part inspector" />
      <CardProse>{part.id === 'lm-coiled-filament'
        ? 'Drawn tungsten carries the current. The second winding concentrates the wire into a shorter span, reducing heat loss to the fill gas.'
        : part.id === 'lm-glass-envelope' ? 'The sealed envelope holds the argon-rich mixture around the filament.' : part.role}</CardProse>
      <CardButton variant="ghost" className="mt-2" onClick={() => {
        const explorer = useExplorer.getState()
        explorer.setIsolated(explorer.isolatedId === part.id ? null : part.id)
      }}>Toggle part isolation</CardButton>
    </PeriodCard>
  )

  if (state.tool !== 'power') return null
  const filament = FILAMENTS.find(({ id }) => id === state.style) ?? FILAMENTS[1]
  const settledHeat = gasEquilibriumHeat(state.voltage, state.gasFill, filament.spec)
  const watts = state.powered ? powerAt(state.voltage, state.heat) : 0
  const efficacy = Math.round(100 * relativeEfficacy(state.heat, watts))
  const atTestPoint = state.gasFill >= 0.995 && state.valve === 'closed' && state.voltage === NOMINAL_VOLTAGE
  const canRecord = atTestPoint && state.powered && !state.broken && Math.abs(state.heat - settledHeat) < 0.004
  const single = readings.coiled
  const double = readings['double-coil']

  const record = () => {
    if (!canRecord) return
    const next = { ...readings, [filament.id]: efficacy }
    setReadings(next)
    if (next.coiled != null && next['double-coil'] != null) unlockAchievement('photometry-1936')
  }

  return (
    <PeriodCard label="Coil comparison" className={cardClass}>
      <CardHeader icon={Scale} tag="Photometry bench" title="Compare the coils"
        onClose={() => useExplorer.getState().setActiveTool('none')} closeLabel="Close coil comparison" />
      <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Filament geometry">
        {FILAMENTS.map(({ id, label }) => <CardButton key={id} aria-pressed={state.style === id}
          variant={state.style === id ? 'dark' : 'ghost'} disabled={state.valve !== 'closed'} onClick={() => useExplorer.getState().setFilamentStyle(id)}>{label}</CardButton>)}
      </div>
      <div className="mt-2.5 grid gap-1.5">
        <MeterRow label="Simulated relative light per watt" value={state.powered ? `${efficacy}%` : '—'} />
        <label className="text-xs font-medium text-[#5a4a35]" htmlFor="incandescent-voltage">Supply voltage · {state.voltage} V</label>
        <input id="incandescent-voltage" type="range" min={60} max={160} value={state.voltage} onChange={(event) => useExplorer.getState().setVoltage(event.currentTarget.valueAsNumber)} className="w-full accent-[#8a5a20]" />
        <MeterRow label="Argon-rich fill" value={`${Math.round(state.gasFill * 100)}%`} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <CardButton disabled={state.valve !== 'closed'} onClick={() => {
          const explorer = useExplorer.getState()
          if (state.broken) explorer.resetFilament()
          else explorer.setPowered(!state.powered)
        }}>{state.broken ? 'Fit new filament' : state.powered ? 'Switch off' : 'Switch on'}</CardButton>
        <CardButton variant="ghost" disabled={state.valve !== 'closed'} onClick={() => {
          const explorer = useExplorer.getState()
          explorer.setGasValve(state.gasFill > 0.005 ? 'evacuating' : 'filling')
        }}>{state.gasFill > 0.005 ? 'Evacuate' : 'Fill bulb'}</CardButton>
      </div>
      <NoteBox className="mt-2">
        <p className="text-xs">Record both coils at {NOMINAL_VOLTAGE} V and full fill after the reading settles. The 1904 reference lamp is 100%.</p>
        <CardButton variant="success" disabled={!canRecord} className="mt-2 w-full" onClick={record}>Record {filament.label.toLowerCase()}</CardButton>
        <p className="mt-1.5 text-xs font-medium" role="status">
          {single != null && double != null ? `Single ${single}% · Double ${double}%. The double coil gives more light per watt in this model.`
            : `Single ${single == null ? '—' : `${single}%`} · Double ${double == null ? '—' : `${double}%`}`}
        </p>
      </NoteBox>
    </PeriodCard>
  )
}
