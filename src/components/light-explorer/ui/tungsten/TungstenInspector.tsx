'use client'

/**
 * TungstenInspector — component card for the 1904 lamp with the era
 * plan's evidence system (§9, §16): every card shows its evidence class
 * and the Role / Why / 1904 problem / Later development structure.
 */

import { useState } from 'react'
import { X, Crosshair, Frame, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  TUNGSTEN_COMPONENT_MAP,
  EVIDENCE_META,
  type TungstenComponentId,
} from '@/data/tungsten-era'
import { getSources } from '@/data/sources'
import { useExplorer } from '@/lib/explorer-store'

function EvidenceBadge({ kind }: { kind: keyof typeof EVIDENCE_META }) {
  const meta = EVIDENCE_META[kind]
  return (
    <span
      title={meta.title}
      className={`inline-flex items-center rounded-full border px-2 py-[2px] text-[8.5px] font-bold uppercase tracking-[0.16em] ${meta.className}`}
    >
      {meta.label}
    </span>
  )
}

export default function TungstenInspector() {
  const selectedId = useExplorer((s) => s.selectedId)
  const isolatedId = useExplorer((s) => s.isolatedId)
  const selectComponent = useExplorer((s) => s.selectComponent)
  const setIsolated = useExplorer((s) => s.setIsolated)
  const setPanel = useExplorer((s) => s.setPanel)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const [openSection, setOpenSection] = useState<'why' | 'problem' | 'later' | null>('why')

  if (!selectedId || cleanUI) return null
  if (!(selectedId in TUNGSTEN_COMPONENT_MAP)) return null
  const comp = TUNGSTEN_COMPONENT_MAP[selectedId as TungstenComponentId]
  if (!comp) return null
  const sources = getSources(comp.sources)
  const isolated = isolatedId === selectedId

  const rows: { key: 'why' | 'problem' | 'later'; label: string; body?: string }[] = [
    { key: 'why', label: 'Why this?', body: comp.why },
    { key: 'problem', label: 'The 1904 problem', body: comp.problem },
    { key: 'later', label: 'Later development', body: comp.later },
  ]

  return (
    <motion.aside
      aria-label={`Inspector — ${comp.name}`}
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] max-h-[68dvh] overflow-y-auto sm:w-[330px] sm:max-h-none sm:overflow-visible inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-16 rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            Component · 1904 lamp
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">{comp.name}</h3>
          <p className="mt-1 text-[11px] font-medium text-[#8a7a62]">{comp.role}</p>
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

      <div className="mt-2">
        <EvidenceBadge kind={comp.evidence} />
      </div>

      <p className="mt-2.5 text-[13px] leading-relaxed text-[#4a4033]">{comp.description}</p>

      <dl className="mt-3 space-y-1.5 text-[11px]">
        <div className="flex gap-2">
          <dt className="shrink-0 font-semibold uppercase tracking-wider text-[#8a7a62]">Material</dt>
          <dd className="text-[#4a4033]">{comp.material}</dd>
        </div>
      </dl>

      {/* Collapsible evidence sections (§9) */}
      <div className="mt-3 space-y-1">
        {rows
          .filter((r) => Boolean(r.body))
          .map((r) => {
            const open = openSection === r.key
            return (
              <div key={r.key} className="rounded-xl border border-[#eadcbc] bg-[#faf4e2]">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenSection(open ? null : r.key)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6a5a42] transition hover:text-[#3b3226]"
                >
                  {r.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="px-3 pb-2.5 text-[11.5px] leading-relaxed text-[#6a5a42]">{r.body}</p>
                )}
              </div>
            )
          })}
      </div>

      <p className="mt-2.5 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#6a5a42]">
        {comp.fact}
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
    </motion.aside>
  )
}
