'use client'

/**
 * ModeBar — bottom-center exploration controls:
 * Assembly / Cutaway / Disassemble / X-Ray + experiment tools.
 * Replaced by the build stepper while "How It Was Built" runs.
 */

import type { ReactNode } from 'react'
import {
  Box,
  Layers,
  Ungroup,
  ScanEye,
  Hammer,
  Zap,
  Clock3,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { LAMP_COMPONENTS } from '@/data/lamp-components'
import type { LampComponentId } from '@/data/types'
import { useExplorer, type ExploreMode, type ToolId } from '@/lib/explorer-store'
import { menloMaterialLock } from '@/lib/menlo-progress'

const MODES: { id: ExploreMode; label: string; icon: ReactNode }[] = [
  { id: 'assembly', label: 'Assembly', icon: <Box className="h-3.5 w-3.5" /> },
  { id: 'cutaway', label: 'Cutaway', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'exploded', label: 'Disassemble', icon: <Ungroup className="h-3.5 w-3.5" /> },
  { id: 'xray', label: 'X-Ray', icon: <ScanEye className="h-3.5 w-3.5" /> },
]

export const MODE_BAR_BTN =
  'flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95'

export const CAMPUS_MODE_BUTTON = 'text-[#f3dfbb] hover:bg-[#503a28] focus-visible:outline-[#ffd48d] disabled:opacity-50 aria-pressed:bg-[#ffd48d] aria-pressed:text-[#292219]'

export function ModeBarDivider({ campus = false }: { campus?: boolean }) {
  return <span className={`mx-1 hidden h-6 w-px shrink-0 md:block ${campus ? 'bg-[#aa8a62]/50' : 'bg-[#e0d3b4]'}`} aria-hidden />
}

export function ModeBarShell({ children, campus = false, disabled, viewActive = true, onMode }: {
  children: ReactNode; campus?: boolean; disabled?: boolean; viewActive?: boolean; onMode?: (mode: ExploreMode) => void
}) {
  const mode = useExplorer((s) => s.mode)
  const setMode = useExplorer((s) => s.setMode)
  return (
    <motion.nav
      aria-label="Exploration modes and experiments"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className={`pointer-events-auto fixed bottom-3 left-1/2 z-40 flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border p-1.5 shadow-lg backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        campus ? 'border-[#c8aa77]/60 bg-[#211a14]/95' : 'border-[#d8c9a8] bg-[#fffdf6]/90'
      }`}
    >
      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="View mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={viewActive && mode === m.id}
            disabled={disabled}
            aria-label={`${m.label} view`}
            title={`${m.label} view`}
            onClick={() => (onMode ?? setMode)(m.id)}
            className={`${MODE_BAR_BTN} ${campus
              ? CAMPUS_MODE_BUTTON
              : mode === m.id ? 'bg-[#3b3226] text-[#f6efe0] shadow-sm' : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            {m.icon}
            <span className="hidden lg:inline">{m.label}</span>
          </button>
        ))}
      </div>
      <ModeBarDivider campus={campus} />
      {children}
    </motion.nav>
  )
}

const TOOLS: { id: ToolId; label: string; icon: ReactNode }[] = [
  { id: 'power', label: 'Power', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'history', label: 'History', icon: <Clock3 className="h-3.5 w-3.5" /> },
]

export default function ModeBar({ onWalk, fittedJob }: { onWalk: () => void; fittedJob: boolean }) {
  const activeTool = useExplorer((s) => s.activeTool)
  const setActiveTool = useExplorer((s) => s.setActiveTool)
  const startBuild = useExplorer((s) => s.startBuild)
  const entered = useExplorer((s) => s.entered)
  const intro = useExplorer((s) => s.intro)
  const buildActive = useExplorer((s) => s.buildActive)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const specimen = useExplorer((s) => s.menloSpecimen)
  const decemberLock = useExplorer((s) => menloMaterialLock(s.menloProgress, 'bristol-board'))
  const loadSpecimen = useExplorer((s) => s.loadMenloSpecimen)
  const selected = useExplorer((s) => s.selectedId)
  const buildLabel = decemberLock ? 'December lamp preview' : 'How built'

  if (!entered || intro || buildActive || cleanUI) return null

  return <>
    <div className="pointer-events-auto absolute inset-x-3 bottom-[4.35rem] z-30 mx-auto flex max-w-fit flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#d8c9a8] bg-[#fffaf0]/95 p-1.5 text-[11px] text-[#533b26] sm:bottom-[4.15rem]">
      <button type="button" onClick={onWalk} className="min-h-8 rounded-lg bg-[#ecddbf] px-3 font-semibold hover:bg-[#dfc99c]">Walk campus</button>
      <label className="sr-only" htmlFor="menlo-specimen">Test bench specimen</label>
      <select id="menlo-specimen" className="min-h-8 max-w-44 rounded border border-[#d8c9a8] bg-[#fffdf6] px-1" value={specimen} onChange={(e) => {
        const id = e.target.value
        if (id === 'october' || id === 'december') loadSpecimen(id)
      }}>
        <option value="october">October · Cotton thread</option>
        <option value="december" disabled={Boolean(decemberLock)}>December · {decemberLock ? 'Unlocks after Oct. 22 test' : fittedJob ? 'Your lamp' : 'Reference lamp'}</option>
        <option value="experiment" disabled>Filament experiment</option>
      </select>
      <label className="sr-only" htmlFor="menlo-component">Inspect a lamp component</label>
      <select id="menlo-component" className="min-h-8 max-w-35 rounded border border-[#d8c9a8] bg-[#fffdf6] px-1" value={selected ?? ''} onChange={(e) => {
        const st = useExplorer.getState()
        st.setActiveTool('none')
        st.selectComponent((e.target.value || null) as LampComponentId | null)
      }}>
        <option value="">Inspect component</option>
        {LAMP_COMPONENTS.map((part) => <option key={part.id} value={part.id}>{part.name}</option>)}
      </select>
    </div>
    <ModeBarShell>
      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Experiments">
        <button
          id="menlo-build-preview"
          type="button"
          onClick={startBuild}
          aria-label={buildLabel}
          title={buildLabel}
          className="flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide text-[#5a4a35] transition hover:bg-[#f3e9d2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          <Hammer className="h-3.5 w-3.5" />
          <span className={decemberLock ? '' : 'hidden lg:inline'}>{buildLabel}</span>
        </button>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            id={`menlo-${t.id}-tool`}
            type="button"
            aria-pressed={activeTool === t.id}
            aria-label={`${t.label} experiment`}
            title={`${t.label} experiment`}
            onClick={() => setActiveTool(activeTool === t.id ? 'none' : t.id)}
            className={`${MODE_BAR_BTN} ${
              activeTool === t.id
                ? 'bg-[#b08d57] text-white shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            {t.icon}
            <span className="hidden lg:inline">{t.label}</span>
          </button>
        ))}
      </div>
    </ModeBarShell>
  </>
}
