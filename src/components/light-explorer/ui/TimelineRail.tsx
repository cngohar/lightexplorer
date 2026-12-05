'use client'

/**
 * TimelineRail — shared historical timeline rail (desktop left-edge pills
 * with popovers; mobile button + slide-up sheet).
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, X } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'

export interface TimelineEntry {
  id: string
  label: string
  period: string
  title: string
  body: string
}

export default function TimelineRail({
  entries,
  highlightId,
  mobileTitle,
}: {
  entries: readonly TimelineEntry[]
  highlightId: string
  mobileTitle: string
}) {
  const cleanUI = useExplorer((s) => s.cleanUI)
  const showOnRight = useExplorer((s) => s.activeTool === 'gas' || s.activeTool === 'power')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  if (cleanUI) return null

  return (
    <>
      <nav
        aria-label="Historical timeline"
        className={`pointer-events-auto fixed top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 lg:flex ${showOnRight ? 'right-3 items-end' : 'left-3'}`}
      >
        {entries.map((t, i) => {
          const isActive = t.id === highlightId
          return (
            <div key={t.id} className="relative flex items-center">
              <button
                type="button"
                onClick={() => setActiveId(activeId === t.id ? null : t.id)}
                aria-expanded={activeId === t.id}
                aria-label={`Timeline — ${t.label}: ${t.title}`}
                className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] shadow-sm backdrop-blur transition ${
                  activeId === t.id
                    ? 'border-[#b08d57] bg-[#fff3d8] text-[#7a5a20]'
                    : isActive
                      ? 'border-[#cbb98e] bg-[#fffdf6]/90 text-[#8a5a20]'
                      : 'border-[#d8c9a8] bg-[#fffdf6]/85 text-[#5a4a35] hover:bg-[#fff3d8]'
                }`}
              >
                <span
                  aria-hidden
                  className={`inline-block h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-[#d99a2b]' : 'bg-[#a58a5c]'
                  }`}
                />
                {t.label}
              </button>
              <AnimatePresence>
                {activeId === t.id && (
                  <div className={`absolute top-1/2 z-50 -translate-y-1/2 ${showOnRight ? 'right-full mr-2' : 'left-full ml-2'}`}>
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="w-max max-w-[240px] rounded-xl border border-[#c9a86a] bg-[#fcf7ec] px-3.5 py-3 shadow-xl"
                    >
                      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#b08d57]">{t.label}</p>
                      <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-[#3b3226]">{t.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#6a5a42]">{t.body}</p>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
              {i < entries.length - 1 && (
                <span aria-hidden className="absolute left-[13px] top-full h-2 w-px bg-[#d8c9a8]" />
              )}
            </div>
          )
        })}
      </nav>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open the historical timeline"
        className="pointer-events-auto fixed right-3 top-28 z-40 flex items-center gap-1.5 rounded-full border border-[#d8c9a8] bg-[#fffdf6]/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5a4a35] shadow-sm backdrop-blur transition hover:bg-[#fff3d8] sm:right-6 sm:top-36 lg:hidden"
      >
        <History className="h-3.5 w-3.5" /> Timeline
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end bg-black/25 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="pointer-events-auto max-h-[70dvh] w-full overflow-y-auto rounded-t-2xl border-t border-[#c9a86a] bg-[#fcf7ec] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#b08d57]">
                  {mobileTitle}
                </p>
                <button
                  type="button"
                  aria-label="Close timeline"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {entries.map((t) => (
                  <div key={t.id} className="rounded-xl border border-[#e0d3b4] bg-[#fffdf6] px-3.5 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#b08d57]">
                      {t.label} · {t.period}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-[#3b3226]">
                      {t.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6a5a42]">{t.body}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
