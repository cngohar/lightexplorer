'use client'

import { useExplorer } from '@/lib/explorer-store'
import { OCTOBER_BASELINE, OCTOBER_BOOST } from '@/lib/menlo-progress'
import { getSources } from '@/data/sources'

export default function OctoberCellBank({ needsVacuum }: { needsVacuum: boolean }) {
  const run = useExplorer((s) => s.octoberRun)
  const start = useExplorer((s) => s.startOctoberRun)
  return <section aria-label="October 21–22 cell bank" className="mt-3 rounded-lg border border-[#d8c9a8] bg-[#faf4e2] p-2.5 text-xs text-[#4a4033]">
    <h4 className="font-semibold">October 21–22 Cell Bank</h4>
    <p className="mt-1 text-[11px]"><strong>Historical ·</strong> Batchelor’s 22 October entry records 18 carbon cells and about ½ candlepower.</p>
    <p className="mt-1 text-[11px]"><strong>Simulated ·</strong> The replay uses {OCTOBER_BASELINE} V and {OCTOBER_BOOST} V with compressed timing.</p>
    <div className="mt-2 grid grid-cols-2 gap-1.5">
      <button type="button" className="min-h-9 rounded border border-[#b08d57] px-1 font-semibold disabled:opacity-50" disabled={needsVacuum || run === 'baseline' || run === 'boost'} onClick={() => start('baseline')}>18-cell baseline</button>
      <button type="button" className="min-h-9 rounded border border-[#b08d57] px-1 font-semibold disabled:opacity-50" disabled={needsVacuum || run !== 'ready'} onClick={() => start('boost')}>Add cells (13½ h)</button>
    </div>
    <p role="status" className="mt-2 text-[11px]">
      {needsVacuum ? 'Evacuate and seal this specimen before reenacting the test.' :
        run === 'baseline' ? 'The cotton thread is burning on 18 cells. Simulated time is advancing.' :
          run === 'ready' ? '13½ hours of simulated burn completed. Add cells to repeat the step-up.' :
            run === 'boost' ? 'Brighter light, around three gas jets in the notebook. The globe is overheating.' :
              run === 'cracked' ? 'The glass cracked and the lamp went dark. Batchelor recorded about an hour at the higher setting.' :
                'Close the baseline circuit to begin.'}
    </p>
    <a className="mt-1 inline-block text-[#345e70] underline" href={getSources(['rutgers-batchelor-1831'])[0].url} target="_blank" rel="noreferrer">Batchelor’s notebook</a>
  </section>
}
