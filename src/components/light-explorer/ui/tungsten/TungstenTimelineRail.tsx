'use client'

/**
 * TungstenTimelineRail — the era plan's historical timeline (§3, §25):
 * Before 1904 → 1904 → 1904–06 → 1906+ → Later. The "Later" entry is
 * where Coolidge's ductile tungsten lives — clearly OUTSIDE the 1904
 * story. Vertical rail on desktop, collapsible card list on mobile.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, X } from 'lucide-react'
import { TUNGSTEN_TIMELINE } from '@/data/tungsten-era'
import { useExplorer } from '@/lib/explorer-store'

export default function TungstenTimelineRail() {
  const cleanUI = useExplorer((s) => s.cleanUI)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const active = TUNGSTEN_TIMELINE.find((t) => t.id === activeId) ?? null

  if (cleanUI) return null

  const card = (entry: (typeof TUNGSTEN_TIMELINE)[number]) => (
    <motion.div
      key={entry.id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      className="w-max max-w-[240px] rounded-xl border border-[#c9a86a] bg-[#fcf7ec] px-3.5 py-3 shadow-xl"
    >
      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#b08d57]">{entry.label}</p>
      <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-[#3b3226]">{entry.title}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-[#6a5a42]">{entry.body}</p>
    </motion.div>
  )

  return (
    <>
      {/* Desktop rail (left edge) */}
      <nav
        aria-label="Historical timeline"
        className="pointer-events-auto fixed left-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 lg:flex"
      >
        {TUNGSTEN_TIMELINE.map((t, i) => {
          const isActive = t.id === 'breakthrough-1904'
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
                    isActive ? 'bg-[#b08d57]' : 'bg-[#c9b896]'
                  }`}
                />
                {t.label}
              </button>
              <AnimatePresence>
                {activeId === t.id && (
                  <div className="absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2">
                    {card(t)}
                  </div>
                )}
              </AnimatePresence>
              {i < TUNGSTEN_TIMELINE.length - 1 && (
                <span aria-hidden className="absolute left-[13px] top-full h-2 w-px bg-[#d8c9a8]" />
              )}
            </div>
          )
        })}
      </nav>

      {/* Mobile: floating chip + collapsible list */}
      <div className="pointer-events-auto fixed left-3 top-16 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Historical timeline"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d8c9a8] bg-[#fffdf6]/85 shadow-sm backdrop-blur transition hover:bg-[#fff3d8]"
        >
          {mobileOpen ? <X className="h-4 w-4 text-[#5a4a35]" /> : <History className="h-4 w-4 text-[#5a4a35]" />}
        </button>
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-2 flex max-h-[52dvh] w-[min(78vw,300px)] flex-col gap-1.5 overflow-y-auto rounded-xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-2 shadow-xl backdrop-blur"
            >
              {TUNGSTEN_TIMELINE.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(activeId === t.id ? null : t.id)}
                  className="rounded-lg px-2.5 py-2 text-left transition hover:bg-[#f8f0da]"
                >
                  <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
                    {t.label}
                  </span>
                  <span className="block text-[12px] font-semibold text-[#3b3226]">{t.title}</span>
                  <AnimatePresence>
                    {activeId === t.id && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-1 block overflow-hidden text-[11px] leading-relaxed text-[#6a5a42]"
                      >
                        {t.body}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
