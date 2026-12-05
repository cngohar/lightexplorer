import { filamentDef, type FilamentMaterialId } from '@/data/filament-materials'
import { OCTOBER_NO17_OHMS, DECEMBER_NTC_OHMS } from '@/data/trial-candidates'
import { getSources } from '@/data/sources'
import { currentAt, equilibriumHeat, kelvinAt, powerAt, resistanceAt } from '@/lib/explorer-physics'

export type Comparison = { voltage: number; materials: FilamentMaterialId[] }

const LABELS: Record<FilamentMaterialId, string> = {
  'carbon-thread': 'October · Cotton thread',
  'bristol-board': 'December · Bristol board',
  'carbon-bamboo': 'Bamboo',
  platinum: 'Platinum',
  tungsten: 'Tungsten',
}

export function CarbonResistanceNotes() {
  const [thread, board] = getSources(['rutgers-october-no17', 'rutgers-december-muffle'])
  return <div className="mt-2 space-y-1 text-[11px] text-[#604e38]">
    <p>Carbon can have a negative temperature coefficient. Its resistance falls as it heats. The tungsten model shows the opposite trend (14 → 200 Ω).</p>
    <p>Historical · Oct. 28 thread No. 17 fell from {OCTOBER_NO17_OHMS[0]} Ω to {OCTOBER_NO17_OHMS[2]} Ω. <a className="text-[#345e70] underline" href={thread.url} target="_blank" rel="noreferrer">Notebook p. 123</a></p>
    <p>Historical · Dec. 8 cardboard Nos. 141–142 measured {DECEMBER_NTC_OHMS.map((pair) => `${pair.join(' → ')} Ω`).join(' and ')} before and after heating. <a className="text-[#345e70] underline" href={board.url} target="_blank" rel="noreferrer">Notebook pp. 207–211</a></p>
  </div>
}

export default function SpecimenComparison({ comparison, material, voltage, onChange }: {
  comparison: Comparison | null; material: FilamentMaterialId; voltage: number; onChange: (next: Comparison | null) => void
}) {
  const locked = comparison && comparison.voltage !== voltage
  const pinned = comparison?.materials.includes(material)
  return <details className="mt-3 rounded-lg border border-[#eadcbc] bg-[#faf6ea] p-2.5 text-xs text-[#4a4033]">
    <summary className="cursor-pointer font-semibold">Record &amp; Compare{comparison ? ` · ${comparison.voltage} V` : ''}</summary>
    <p className="mt-1 text-[11px]">Pin each fitted material at the same supply setting. Simulated values show the cold start and projected steady state. A filament may fail before reaching that state.</p>
    <div className="mt-2 flex gap-2">
      <button type="button" className="rounded border border-[#cbb98e] px-2 py-1.5 font-semibold disabled:opacity-50" disabled={Boolean(locked || pinned || voltage === 0)}
        onClick={() => onChange({ voltage, materials: [...(comparison?.materials ?? []), material] })}>
        {pinned ? 'Reading pinned' : `Pin at ${voltage} V`}
      </button>
      {comparison && <button type="button" className="rounded border border-[#cbb98e] px-2 py-1.5" onClick={() => onChange(null)}>Clear readings</button>}
    </div>
    {locked && <p className="mt-1 text-[11px]">Set the supply to {comparison.voltage} V to add a comparable reading.</p>}
    {comparison && <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Simulated specimen readings">
      <table className="w-full border-collapse text-left text-[11px]">
        <caption className="sr-only">Simulated specimen readings at {comparison.voltage} volts</caption>
        <thead><tr className="border-b border-[#dbccaa]">
          <th scope="col" className="pr-2">Filament</th>
          <th scope="col" className="pr-2">Ω cold → hot</th>
          <th scope="col" className="pr-2">A start → hot</th>
          <th scope="col" className="pr-2">W hot</th>
          <th scope="col">K hot</th>
        </tr></thead>
        <tbody>{comparison.materials.map((id) => {
          const { spec } = filamentDef(id)
          const v = comparison.voltage
          const heat = equilibriumHeat(v, spec)
          return <tr key={id} className="border-b border-[#eadcbc] align-top tabular-nums">
            <th scope="row" className="py-1 pr-2">{LABELS[id]}</th>
            <td className="py-1 pr-2">{spec.rCold} → {Math.round(resistanceAt(heat, spec))}</td>
            <td className="py-1 pr-2">{currentAt(v, 0, spec).toFixed(2)} → {currentAt(v, heat, spec).toFixed(2)}</td>
            <td className="py-1 pr-2">{powerAt(v, heat, spec).toFixed(1)}</td>
            <td className="py-1">{Math.round(kelvinAt(heat, spec))}</td>
          </tr>
        })}</tbody>
      </table>
    </div>}
    <p className="mt-2 text-[11px]">October notebook · 113 Ω initially, about 140 Ω later on 18 carbon cells.</p>
    <CarbonResistanceNotes />
  </details>
}
