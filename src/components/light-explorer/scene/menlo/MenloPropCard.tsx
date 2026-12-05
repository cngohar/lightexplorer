import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { getSources } from '@/data/sources'
import { FAILURE_NOTES, PROP_NOTES, SOURCES, type MenloProp } from './menlo-evidence'
import { CONTROL } from './MenloHud'

export default function MenloPropCard({ exhibit, failure, nextFailure, close, sootSample, onSootSample, onTakeToTrials }: {
  exhibit: MenloProp; failure: number; nextFailure: () => void; close: () => void
  sootSample: boolean; onSootSample: () => void; onTakeToTrials: () => void
}) {
  const { label, confidence, note, sources } = PROP_NOTES[exhibit]
  const entry = exhibit === 'spent' ? FAILURE_NOTES[failure] : null
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { closeButton.current?.focus({ preventScroll: true }) }, [exhibit])
  return <aside aria-label={label} className="pointer-events-auto fixed inset-x-3 bottom-[8.35rem] z-50 max-h-[46dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6] p-4 text-[#4a4033] shadow-xl sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-28 sm:w-80">
    <div className="flex items-start justify-between gap-2">
      <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[#8a6a3a]">{confidence}</p><h2 className="font-serif text-xl">{label}</h2></div>
      <button ref={closeButton} type="button" className={CONTROL} onClick={close} aria-label={`Close ${label}`}><X className="size-4" /></button>
    </div>
    <p className="mt-1 text-xs leading-relaxed">{note}</p>
    {entry && <div className="mt-2 rounded bg-[#f6efdd] p-2 text-xs">
      <blockquote className="font-semibold">{entry[0]}</blockquote><p className="mt-1">{entry[1]}</p>
      <button type="button" className={`mt-2 ${CONTROL}`} onClick={nextFailure}>Next notebook entry</button>
    </div>}
    {exhibit === 'match' && <div className="mt-2 flex flex-wrap gap-2 text-xs" aria-label="Illustrative comparison of light references">
      <strong className="rounded bg-[#f1e7d5] px-2 py-1">½ candle</strong>
      <strong className="rounded bg-[#f4d49b] px-2 py-1">1 gas jet</strong>
      <strong className="rounded bg-[#ffbd59] px-2 py-1">3 gas jets</strong>
    </div>}
    {exhibit === 'soot' && <div className="mt-2 space-y-1.5 text-xs">
      <p>Documented · Menlo Park collected lampblack from glass chimneys. The sample you collect here can be tested in the spare experiment room.</p>
      <button type="button" className={CONTROL} onClick={sootSample ? onTakeToTrials : onSootSample}>{sootSample ? 'Take lampblack to the Trials bench' : 'Collect lampblack from a chimney'}</button>
      {sootSample && <p role="status">Lampblack sample collected.</p>}
    </div>}
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {getSources(entry ? [entry[2]] : [...sources]).map((source) => <li key={source.id}><a className="text-[#345e70] underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}
      {exhibit === 'batteryRack' && <li><a className="text-[#345e70] underline" href={SOURCES.lab[2]} target="_blank" rel="noreferrer">{SOURCES.lab[0]}</a></li>}
    </ul>
  </aside>
}
