'use client'

/**
 * TungstenModeBar — the era plan's seven interactions (§10):
 * Assembly · Cutaway · Disassemble · X-Ray + How made · Power · Vacuum.
 * Same mode/tool ids as the 1879 lab so store and scene behave identically.
 */

import { Box, Layers, Ungroup, ScanEye, Hammer, Wind, Zap, FlaskConical, Flame, Orbit, Gamepad2, Map, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { useExplorer, type ExploreMode, type ToolId } from '@/lib/explorer-store'

const MODES: { id: ExploreMode; label: string; icon: React.ReactNode }[] = [
  { id: 'assembly', label: 'Assembly', icon: <Box className="h-3.5 w-3.5" /> },
  { id: 'cutaway', label: 'Cutaway', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'exploded', label: 'Disassemble', icon: <Ungroup className="h-3.5 w-3.5" /> },
  { id: 'xray', label: 'X-Ray', icon: <ScanEye className="h-3.5 w-3.5" /> },
]

const TOOLS: { id: ToolId; label: string; icon: React.ReactNode }[] = [
  { id: 'power', label: 'Power', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'vacuum', label: 'Vacuum', icon: <Wind className="h-3.5 w-3.5" /> },
]

/** Free bench visits — no need to play the How-It-Was-Made walk. */
const BENCHES: { id: 0 | 1 | 2 | 3; label: string; icon: React.ReactNode }[] = [
  { id: 1, label: 'Prep bench', icon: <FlaskConical className="h-3.5 w-3.5" /> },
  { id: 0, label: 'Overview', icon: <Orbit className="h-3.5 w-3.5" /> },
  { id: 3, label: 'Furnace bay', icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 2, label: '1910 corner', icon: <Sparkles className="h-3.5 w-3.5" /> },
]

export default function TungstenModeBar() {
  const mode = useExplorer((s) => s.mode)
  const setMode = useExplorer((s) => s.setMode)
  const activeTool = useExplorer((s) => s.activeTool)
  const setActiveTool = useExplorer((s) => s.setActiveTool)
  const startBuild = useExplorer((s) => s.startBuild)
  const visitBench = useExplorer((s) => s.visitBench)
  const benchFocus = useExplorer((s) => s.benchFocus)
  const entered = useExplorer((s) => s.entered)
  const intro = useExplorer((s) => s.intro)
  const buildActive = useExplorer((s) => s.buildActive)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const setSinterGameOn = useExplorer((s) => s.setSinterGameOn)
  const tourStep = useExplorer((s) => s.tourStep)
  const startTour = useExplorer((s) => s.startTour)
  const endTour = useExplorer((s) => s.endTour)

  if (!entered || intro || buildActive || cleanUI) return null

  return (
    <motion.nav
      aria-label="Exploration modes and experiments"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed bottom-3 left-1/2 z-40 flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/90 p-1.5 shadow-lg backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="View mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            aria-label={`${m.label} view`}
            title={`${m.label} view`}
            onClick={() => setMode(m.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95 ${
              mode === m.id
                ? 'bg-[#3b3226] text-[#f6efe0] shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            {m.icon}
            <span className="hidden lg:inline">{m.label}</span>
          </button>
        ))}
      </div>

      <span className="mx-1 hidden h-6 w-px shrink-0 bg-[#e0d3b4] md:block" aria-hidden />

      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Experiments">
        <button
          type="button"
          onClick={startBuild}
          aria-label="How it was made — the documented manufacturing sequence"
          title="How it was made — the documented manufacturing sequence"
          className="flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide text-[#5a4a35] transition hover:bg-[#f3e9d2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          <Hammer className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">How made</span>
        </button>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={activeTool === t.id}
            aria-label={`${t.label} experiment`}
            title={`${t.label} experiment`}
            onClick={() => setActiveTool(activeTool === t.id ? 'none' : t.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95 ${
              activeTool === t.id
                ? 'bg-[#b08d57] text-white shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            {t.icon}
            <span className="hidden lg:inline">{t.label}</span>
          </button>
        ))}
        {/* opt-in sintering challenge — closing it stops the game entirely */}
        <button
          type="button"
          aria-pressed={sinterGameOn}
          aria-label="Sintering challenge — optional mini game at the furnace"
          title="Sintering challenge — optional mini game at the furnace"
          onClick={() => setSinterGameOn(!sinterGameOn)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95 ${
            sinterGameOn
              ? 'bg-[#a86a2a] text-white shadow-sm'
              : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
          }`}
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Sinter game</span>
        </button>
        {/* guided OSRAM tour — visitor-paced story of the whole process */}
        <button
          type="button"
          aria-pressed={tourStep >= 0}
          aria-label="Guided tour — from brittle wire to OSRAM"
          title="Guided tour — from brittle wire to OSRAM"
          onClick={() => (tourStep >= 0 ? endTour() : startTour())}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95 ${
            tourStep >= 0
              ? 'bg-[#5a7a6a] text-white shadow-sm'
              : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
          }`}
        >
          <Map className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Guided tour</span>
        </button>
      </div>

      <span className="mx-1 hidden h-6 w-px shrink-0 bg-[#e0d3b4] md:block" aria-hidden />

      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Visit a work bench">
        {BENCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={benchFocus === b.id}
            aria-label={`Go to the ${b.label}`}
            title={`Go to the ${b.label}`}
            onClick={() => visitBench(b.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95 ${
              benchFocus === b.id
                ? 'bg-[#5a7a6a] text-white shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            {b.icon}
            <span className="hidden xl:inline">{b.label}</span>
          </button>
        ))}
      </div>
    </motion.nav>
  )
}
