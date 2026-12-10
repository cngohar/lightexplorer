import { DEMOLEYNS_EVIDENCE, LAMP_COMPARISON } from '@/data/demoleyns-era'
import { getSources } from '@/data/sources'

export function DeMoleynsRecords() {
  return <div className="divide-y divide-[#b5a384]/60">
    {DEMOLEYNS_EVIDENCE.map(entry => <details className="py-2.5" key={entry.title}>
      <summary className="cursor-pointer text-sm font-semibold">
        <span className="mr-2 text-xs font-medium text-[#66573e]">{entry.label}</span>{entry.title}
      </summary>
      <p className="mt-2 text-sm leading-relaxed">{entry.text}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {getSources(entry.sources).map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {source.title}
        </a>)}
      </p>
    </details>)}
    <section className="pt-3" aria-label="Lamp comparison">
      <h3 className="font-serif text-lg">From loose powder to solid carbon</h3>
      <p className="text-xs text-[#66573e]">Curatorial interpretation</p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        {LAMP_COMPARISON.map(lamp => <div key={lamp.period} className="border-l-2 border-[#ab9064] pl-2 text-xs leading-relaxed">
          <h4 className="font-semibold">{lamp.period}</h4>
          <p className="mt-1">{lamp.emitter}</p><p className="mt-1">{lamp.enclosure}</p><p className="mt-1">{lamp.supply}</p>
          <p className="mt-2">{getSources(lamp.sources).map(s => <a key={s.id} className="mr-2 underline" target="_blank" rel="noreferrer" href={s.url}>{s.title}</a>)}</p>
        </div>)}
      </div>
    </section>
  </div>
}
