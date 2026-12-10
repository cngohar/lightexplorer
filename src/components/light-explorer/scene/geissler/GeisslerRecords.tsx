import { GEISSLER_EVIDENCE } from '@/data/geissler-era'
import { getSources } from '@/data/sources'

export function GeisslerRecords() {
  return <div className="divide-y divide-[#b5a384]/60">
    {GEISSLER_EVIDENCE.map(entry => <details key={entry.title} className="py-2.5">
      <summary className="cursor-pointer text-sm font-semibold">
        <span className="mr-2 text-xs font-medium text-[#66573e]">{entry.label}</span>{entry.title}
      </summary>
      <p className="mt-2 text-sm leading-relaxed">{entry.text}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {getSources(entry.sources).map(s => <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.title}</a>)}
      </p>
    </details>)}
  </div>
}
