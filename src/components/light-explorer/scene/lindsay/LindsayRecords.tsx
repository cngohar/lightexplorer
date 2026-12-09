import { LINDSAY_RECORDS } from '@/data/lindsay-era'
import { getSources } from '@/data/sources'

export function LindsayRecords() {
  return <div className="mt-3 divide-y divide-[#b49e76]/45">
    {LINDSAY_RECORDS.map((record) => <details key={record.title} className="py-2.5">
      <summary className="cursor-pointer text-sm font-semibold">
        <span className="mr-2 text-xs font-medium text-[#62513d]">{record.label}</span>{record.title}
      </summary>
      <p className="mt-2 text-sm leading-relaxed">{record.text}</p>
      {record.quotes && <blockquote className="my-3 border-l-2 border-[#ac8b56] pl-3 font-serif leading-relaxed">
        {record.quotes.map((quote) => <p className="mb-2" key={quote}>{quote}</p>)}
      </blockquote>}
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">{getSources(record.sources).map((s) =>
        <a key={s.id} className="underline underline-offset-2" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}</p>
    </details>)}
  </div>
}
