'use client'

/**
 * Inspector — compact card for the selected lamp component.
 * Highlights → dims → focuses are handled by the 3D scene; this is the text.
 */

import { X, Crosshair, Frame } from 'lucide-react'
import { motion } from 'framer-motion'
import { COMPONENT_MAP } from '@/data/lamp-components'
import type { LampComponentId } from '@/data/types'
import { getSources } from '@/data/sources'
import { useExplorer } from '@/lib/explorer-store'
import LampBaseComparison from './LampBaseComparison'
import { CarbonResistanceNotes } from './SpecimenComparison'

export default function Inspector({ screwGhost, onScrewGhost }: { screwGhost: boolean; onScrewGhost: () => void }) {
  const selectedId = useExplorer((s) => s.selectedId)
  const isolatedId = useExplorer((s) => s.isolatedId)
  const selectComponent = useExplorer((s) => s.selectComponent)
  const specimen = useExplorer((s) => s.menloSpecimen)
  const setIsolated = useExplorer((s) => s.setIsolated)
  const setPanel = useExplorer((s) => s.setPanel)
  const cleanUI = useExplorer((s) => s.cleanUI)

  if (!selectedId || cleanUI) return null
  // This is the 1879 inspector — a tungsten-era id can never be selected
  // while it is mounted, but the store's selection type spans eras.
  if (!(selectedId in COMPONENT_MAP)) return null
  const comp = COMPONENT_MAP[selectedId as LampComponentId]
  if (!comp) return null
  const october = specimen === 'october'
  const contact = selectedId === 'contact-plate-a' || selectedId === 'contact-plate-b' || selectedId === 'holder-interface'
  const octoberDescription = selectedId === 'carbon-filament' ? 'Batchelor’s October notebook describes a straight carbonized cotton thread attached to platinum wires.'
    : contact ? 'The modeled connections represent the October experimental circuit. December’s surviving lamp documents the neck contact plates and separate socket.'
    : null
  const sources = getSources(octoberDescription ? ['rutgers-carbon-filament', ...comp.sources] : comp.sources)
  const isolated = isolatedId === selectedId

  return (
    <motion.aside
      aria-label={`Inspector — ${comp.name}`}
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] sm:w-[320px] inset-x-3 bottom-[8.35rem] max-[370px]:bottom-[9.65rem] max-h-[52dvh] overflow-y-auto sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-16 rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            {october ? 'October reconstruction' : specimen === 'december' ? 'December specimen' : 'Filament experiment'}
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">{comp.name}</h3>
          <p className="text-[11px] font-medium text-[#8a7a62]">{comp.historicalRole}</p>
        </div>
        <button
          type="button"
          aria-label="Close inspector"
          onClick={() => selectComponent(null)}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2] hover:text-[#3b3226]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2.5 text-[13px] leading-relaxed text-[#4a4033]">{octoberDescription ?? comp.description}</p>

      <dl className="mt-3 space-y-1.5 text-[11px]">
        <div className="flex gap-2">
          <dt className="shrink-0 font-semibold uppercase tracking-wider text-[#8a7a62]">Material</dt>
          <dd className="text-[#4a4033]">{october && selectedId === 'carbon-filament' ? 'Carbonized cotton thread' : comp.material}</dd>
        </div>
      </dl>

      <p className="mt-2.5 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#6a5a42]">
        {october && selectedId === 'carbon-filament' ? 'The notebook records 113 Ω initially, about 140 Ω later and 18 carbon cells.' : comp.fact}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsolated(isolated ? null : selectedId)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
            isolated
              ? 'bg-[#3b3226] text-[#f6efe0]'
              : 'bg-[#b08d57] text-white hover:bg-[#9a7a48]'
          }`}
        >
          <Frame className="h-3.5 w-3.5" />
          {isolated ? 'Show all' : 'Isolate'}
        </button>
        <button
          type="button"
          onClick={() => useExplorer.getState().setFocus(selectedId)}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d8c9a8] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5a4a35] transition hover:bg-[#f3e9d2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          <Crosshair className="h-3.5 w-3.5" />
          Focus
        </button>
      </div>

      {sources.length > 0 && (
        <button
          type="button"
          onClick={() => setPanel('sources')}
          className="mt-2.5 text-[11px] font-medium text-[#3f6e8c] underline-offset-2 hover:underline"
        >
          {sources.length} historical source{sources.length > 1 ? 's' : ''} →
        </button>
      )}
      {selectedId === 'carbon-filament' && <CarbonResistanceNotes />}
      {contact && <LampBaseComparison screwGhost={screwGhost} onToggle={onScrewGhost} />}
    </motion.aside>
  )
}
