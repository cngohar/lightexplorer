'use client'

/**
 * HistoryBar — in-laboratory historical navigation.
 * Physical markers (date dots) + a compact event card.
 */

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { HISTORY_EVENTS } from '@/data/history'
import { getSources } from '@/data/sources'
import { useExplorer } from '@/lib/explorer-store'
import { menloMaterialLock } from '@/lib/menlo-progress'
import LampBaseComparison from './LampBaseComparison'

export default function HistoryBar({ screwGhost, onScrewGhost }: { screwGhost: boolean; onScrewGhost: () => void }) {
  const activeTool = useExplorer((s) => s.activeTool)
  const historyIndex = useExplorer((s) => s.historyIndex)
  const setHistoryIndex = useExplorer((s) => s.setHistoryIndex)
  const setActiveTool = useExplorer((s) => s.setActiveTool)
  const station = useExplorer((s) => s.menloFocus)
  const loadSpecimen = useExplorer((s) => s.loadMenloSpecimen)
  const decemberLock = useExplorer((s) => menloMaterialLock(s.menloProgress, 'bristol-board'))
  const cleanUI = useExplorer((s) => s.cleanUI)

  if (activeTool !== 'history' || cleanUI) return null
  const ev = historyIndex >= 0 ? HISTORY_EVENTS[historyIndex] : null
  const specimen = ev?.id === 'oct-22-1879' ? 'october' : ev?.demonstration ? 'december' : null
  const sources = ev ? getSources(ev.sourceRefs) : []

  return (
    <motion.section
      aria-label="Historical timeline"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="pointer-events-auto fixed inset-x-3 bottom-[8.35rem] max-[370px]:bottom-[9.65rem] max-h-[48dvh] overflow-y-auto z-40 rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:left-3 sm:w-[340px]"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5a4a35]">
          History
        </h3>
        <button
          type="button"
          aria-label="Close history"
          onClick={() => setActiveTool('none')}
          className="rounded-full p-1 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* date dots */}
      <ol className="mt-3 flex items-center gap-1" role="tablist" aria-label="Historical events">
        {HISTORY_EVENTS.map((e, i) => (
          <li key={e.id} className="flex-1">
            <button
              type="button"
              role="tab"
              aria-selected={i === historyIndex}
              onClick={() => setHistoryIndex(i)}
              className={`w-full rounded-lg px-1 py-1.5 text-center text-[9px] font-semibold leading-tight tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
                i === historyIndex
                  ? 'bg-[#b08d57] text-white'
                  : 'text-[#8a7a62] hover:bg-[#f3e9d2]'
              }`}
            >
              <span className="block whitespace-nowrap">{e.date.replace(' 1879', '')}</span>
              <span
                aria-hidden
                className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full ${
                  i === historyIndex ? 'bg-white' : 'bg-[#c9b88f]'
                }`}
              />
            </button>
          </li>
        ))}
      </ol>

      {ev && (
        <article className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
          <header className="flex items-baseline justify-between gap-2">
            <h4 className="text-[13px] font-semibold text-[#3b3226]">{ev.title}</h4>
            <time className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#b08d57]">
              {ev.date}
            </time>
          </header>
          <p className="mt-1 text-[12px] leading-relaxed text-[#4a4033]">{ev.detail}</p>
          <footer className="mt-2 flex items-center justify-between">
            <span className="inline-block rounded bg-[#e5ead8] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#4a6a3a]">
              {ev.flag === 'historical' ? 'documented history' : ev.flag}
            </span>
            {sources.length > 0 && (
              <a
                href={sources[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10.5px] font-medium text-[#3f6e8c] underline-offset-2 hover:underline"
              >
                {sources[0].organization} →
              </a>
            )}
          </footer>
          {specimen && station === 'test' && (specimen === 'december' && decemberLock
            ? <p className="mt-2 text-xs font-semibold text-[#624322]">{decemberLock}</p>
            : <button type="button" className="mt-2 min-h-8 rounded border border-[#d6bf94] px-2 text-xs font-semibold text-[#624322]" onClick={() => loadSpecimen(specimen)}>Load this specimen</button>)}
          {ev.id === 'y1881' && <LampBaseComparison screwGhost={screwGhost} onToggle={station === 'test' ? onScrewGhost : undefined} />}
        </article>
      )}

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setHistoryIndex(Math.max(0, historyIndex - 1))}
          disabled={historyIndex <= 0}
          className="flex items-center gap-1 rounded-lg border border-[#d8c9a8] px-2.5 py-1.5 text-[11px] font-medium text-[#5a4a35] transition hover:bg-[#f3e9d2] disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Earlier
        </button>
        <span className="text-[10px] tracking-wide text-[#a89878]">
          {historyIndex >= 0 ? `${historyIndex + 1} / ${HISTORY_EVENTS.length}` : '–'}
        </span>
        <button
          type="button"
          onClick={() =>
            setHistoryIndex(Math.min(HISTORY_EVENTS.length - 1, historyIndex + 1))
          }
          disabled={historyIndex >= HISTORY_EVENTS.length - 1}
          className="flex items-center gap-1 rounded-lg border border-[#d8c9a8] px-2.5 py-1.5 text-[11px] font-medium text-[#5a4a35] transition hover:bg-[#f3e9d2] disabled:opacity-30"
        >
          Later <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.section>
  )
}
