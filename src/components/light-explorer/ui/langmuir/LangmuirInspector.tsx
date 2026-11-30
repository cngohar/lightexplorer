'use client'

/**
 * LangmuirInspector — component card for the 1913 lamp with the era
 * plan's evidence system: every card shows its evidence class and the
 * Role / Why / The 1913 insight / Later development structure.
 */

import { useState } from 'react'
import { X, Frame } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  LANGMUIR_COMPONENT_MAP,
  EVIDENCE_META,
  type LangmuirComponentId,
} from '@/data/langmuir-era'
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

export default function LangmuirInspector() {
  const selectedId = useExplorer((s) => s.selectedId)
  const isolatedId = useExplorer((s) => s.isolatedId)
  const selectComponent = useExplorer((s) => s.selectComponent)
  const setIsolated = useExplorer((s) => s.setIsolated)
  const setPanel = useExplorer((s) => s.setPanel)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const [openSection, setOpenSection] = useState<'why' | 'problem' | 'later' | null>('why')

  if (!selectedId || cleanUI) return null
  if (!(selectedId in LANGMUIR_COMPONENT_MAP)) return null
  const comp = LANGMUIR_COMPONENT_MAP[selectedId as LangmuirComponentId]
  if (!comp) return null
  const sources = getSources(comp.sources)
  const isolated = isolatedId === selectedId

  const rows: { key: 'why' | 'problem' | 'later'; label: string; body?: string }[] = [
    { key: 'why', label: 'Why this?', body: comp.why },
    { key: 'problem', label: 'The 1913 insight', body: comp.problem },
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
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-semibold leading-snug text-[#3b3226]">{comp.name}</h3>
            <EvidenceBadge kind={comp.evidence} />
          </div>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8a7a62]">
            {comp.material}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            aria-pressed={isolated}
            aria-label={isolated ? 'Show all parts' : 'Isolate this part'}
            title={isolated ? 'Show all parts' : 'Isolate this part'}
            onClick={() => setIsolated(isolated ? null : comp.id)}
            className={`rounded-full p-1.5 transition ${
              isolated ? 'bg-[#3b3226] text-[#f6efe0]' : 'text-[#8a7a62] hover:bg-[#f3e9d2]'
            }`}
          >
            <Frame className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Close inspector"
            onClick={() => selectComponent(null)}
            className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-[#4a4033]">{comp.role}</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#6a5a42]">{comp.description}</p>

      <div className="mt-3 space-y-1.5">
        {rows
          .filter((r) => r.body)
          .map((r) => (
            <div key={r.key} className="overflow-hidden rounded-xl border border-[#eadcbc]">
              <button
                type="button"
                aria-expanded={openSection === r.key}
                onClick={() => setOpenSection(openSection === r.key ? null : r.key)}
                className="flex w-full items-center justify-between bg-[#faf4e2] px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a5a20] transition hover:bg-[#f3ecd6]"
              >
                {r.label}
                <span aria-hidden className="text-[#a08248]">
                  {openSection === r.key ? '−' : '+'}
                </span>
              </button>
              {openSection === r.key && (
                <p className="bg-[#fffdf6] px-3 py-2 text-[11.5px] leading-relaxed text-[#6a5a42]">
                  {r.body}
                </p>
              )}
            </div>
          ))}
      </div>

      <p className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#6a5a42]">
        <span className="font-bold uppercase tracking-[0.14em] text-[#b08d57]">Did you know</span> —{' '}
        {comp.fact}
      </p>

      {sources.length > 0 && (
        <button
          type="button"
          onClick={() => setPanel('sources')}
          className="mt-2 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8a5a20] transition hover:text-[#6f4818]"
        >
          {sources.length} source{sources.length > 1 ? 's' : ''} →
        </button>
      )}
    </motion.aside>
  )
}
