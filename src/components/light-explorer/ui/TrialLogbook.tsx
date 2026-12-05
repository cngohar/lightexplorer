import { TRIAL_CANDIDATES, TRIAL_CATEGORIES, type TrialCategory } from '@/data/trial-candidates'
import { formatBurnHours, type TrialsRecord } from '@/lib/filament-trials'

export default function TrialLogbook({ record, onCategory }: { record: TrialsRecord | null; onCategory: (category: TrialCategory) => void }) {
  const entries = record?.byMaterial ?? {}
  const tasks = [
    { label: 'Screen six of the Oct. 27 woods or tinder samples', goal: 6, count: TRIAL_CANDIDATES.filter((c) => c.year === '27 Oct 1879' && c.category === TRIAL_CATEGORIES[2] && entries[c.id]).length },
    { label: 'Screen five threads or fibers', goal: 5, count: TRIAL_CANDIDATES.filter((c) => c.category === TRIAL_CATEGORIES[0] && entries[c.id]).length },
    { label: 'Screen five paper or synthetic samples', goal: 5, count: TRIAL_CANDIDATES.filter((c) => c.category === TRIAL_CATEGORIES[1] && entries[c.id]).length },
    { label: 'Beat your cotton-thread result at 110 V', goal: 1, count: Number(Boolean(entries['cotton-thread']?.referenceHours && Object.entries(entries).some(([id, entry]) => id !== 'cotton-thread' && entry.referenceHours > entries['cotton-thread'].referenceHours))) },
  ]
  return <details className="mt-3 rounded-lg border border-[#e0d3b4] bg-[#faf6ea] p-2.5 text-xs text-[#4a4033]">
    <summary className="cursor-pointer font-semibold">Lab Logbook</summary>
    <p className="mt-2 text-[11px]">The model gives bamboo a longer run than cotton or cardboard. The platinum preview glows brightly and fails quickly.</p>
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Jump to material group">
      {TRIAL_CATEGORIES.map((category) => <button key={category} type="button" className="min-h-8 text-[#345e70] underline underline-offset-2" onClick={() => onCategory(category)}>{category}</button>)}
    </div>
    <div role="region" aria-label="Candidate results" tabIndex={0} className="mt-2 max-h-56 overflow-auto">
      <table className="w-full text-left text-[11px]">
        <caption className="sr-only">Best simulated run per trial candidate</caption>
        <thead className="sticky top-0 bg-[#faf6ea]"><tr className="border-b border-[#d8c9a8]"><th scope="col">Candidate</th><th scope="col">Best run</th><th scope="col">Bench notes</th></tr></thead>
        <tbody>{TRIAL_CANDIDATES.map((candidate) => {
          const entry = entries[candidate.id]
          return <tr key={candidate.id} className="border-b border-[#eadcbc] align-top">
            <th scope="row" className="py-1 pr-2">{candidate.short}</th>
            <td className="py-1 pr-2 tabular-nums">{entry?.hours ? formatBurnHours(entry.hours) : '—'}{entry?.voltage && <span className="block">{entry.voltage} V</span>}</td>
            <td className="py-1">
              {entry ? (entry.grade ?? 'Earlier record') : 'Untested'}
              {entry?.burnedOut && <span className="block">Best run burned out</span>}
              {entry?.failureReason && <span className="block">{entry.failureReason}</span>}
            </td>
          </tr>
        })}</tbody>
      </table>
    </div>
    <h4 className="mt-3 font-semibold">Lab requests</h4>
    <ul className="mt-1 space-y-1 text-[11px]">
      {tasks.map(({ label, goal, count }) => <li key={label} className="flex justify-between gap-2"><span>{label}</span><span className="shrink-0 tabular-nums">{count >= goal ? '✓ Complete' : `${count}/${goal}`}</span></li>)}
    </ul>
  </details>
}
