'use client'

import type { ReactNode } from 'react'
import { Hammer, Wind, Zap, FlaskConical, Flame, Orbit, Gamepad2, Map, Scale, Cog } from 'lucide-react'
import { useExplorer, type ToolId } from '@/lib/explorer-store'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import { INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { MODE_BAR_BTN, ModeBarDivider, ModeBarShell } from '../ModeBar'

const TOOLS: { id: ToolId; label: string; icon: ReactNode }[] = [
  { id: 'power', label: 'Power', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'gas', label: 'Gas', icon: <Wind className="h-3.5 w-3.5" /> },
]
const PHOTOMETRY_TOOL = [{ id: 'power' as const, label: 'Coil comparison', icon: <Scale className="h-3.5 w-3.5" /> }]

const BENCHES: { id: 0 | 1 | 2 | 3 | 4; label: string; icon: ReactNode }[] = [
  { id: 1, label: 'Gas cabinet', icon: <FlaskConical className="h-3.5 w-3.5" /> },
  { id: 0, label: 'Overview', icon: <Orbit className="h-3.5 w-3.5" /> },
  { id: 3, label: 'Test bench', icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 2, label: 'Test rack', icon: <Scale className="h-3.5 w-3.5" /> },
  { id: 4, label: 'Winding bench', icon: <Cog className="h-3.5 w-3.5" /> },
]

export default function LangmuirModeBar({ incandescent = false }: { incandescent?: boolean }) {
  const activeTool = useExplorer((s) => s.activeTool)
  const setActiveTool = useExplorer((s) => s.setActiveTool)
  const startBuild = useExplorer((s) => s.startBuild)
  const visitBench = useExplorer((s) => s.visitBench)
  const benchFocus = useExplorer((s) => s.benchFocus)
  const entered = useExplorer((s) => s.entered)
  const intro = useExplorer((s) => s.intro)
  const buildActive = useExplorer((s) => s.buildActive)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const gasGameOn = useExplorer((s) => s.gasGameOn)
  const setGasGameOn = useExplorer((s) => s.setGasGameOn)
  const windingGameOn = useExplorer((s) => s.windingGameOn)
  const setWindingGameOn = useExplorer((s) => s.setWindingGameOn)
  const tourStep = useExplorer((s) => s.tourStep)
  const startTour = useExplorer((s) => s.startTour)
  const endTour = useExplorer((s) => s.endTour)

  if (!entered || intro || buildActive || cleanUI) return null

  return (
    <ModeBarShell>
      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Experiments">
        {!incandescent && <button
          type="button"
          onClick={startBuild}
          aria-label="How it was made — the fill-cycle manufacturing sequence"
          title="How it was made — the fill-cycle manufacturing sequence"
          className="flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide text-[#5a4a35] transition hover:bg-[#f3e9d2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c]"
        >
          <Hammer className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">How made</span>
        </button>}
        {(incandescent ? PHOTOMETRY_TOOL : TOOLS).map((t) => (
          <button
            key={t.id}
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
            <span className={incandescent ? undefined : 'hidden lg:inline'}>{t.label}</span>
          </button>
        ))}
        {!incandescent && <>
          <button
            type="button"
            aria-pressed={gasGameOn}
            aria-label="The 100-hour burn — optional life-test challenge"
            title="The 100-hour burn — optional life-test challenge"
            onClick={() => setGasGameOn(!gasGameOn)}
            className={`${MODE_BAR_BTN} ${
              gasGameOn
                ? 'bg-[#a86a2a] text-white shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">100-hour burn</span>
          </button>
          <button
            type="button"
            aria-pressed={windingGameOn}
            aria-label="The winding challenge — optional coil-winding mini game"
            title="The winding challenge — optional coil-winding mini game"
            onClick={() => setWindingGameOn(!windingGameOn)}
            className={`${MODE_BAR_BTN} ${
              windingGameOn
                ? 'bg-[#7a5a8a] text-white shadow-sm'
                : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
            }`}
          >
            <Cog className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Winding game</span>
          </button>
        </>}
        <button
          type="button"
          aria-pressed={tourStep >= 0}
          aria-label={incandescent ? 'Guided tour — the coiled-coil lamp' : 'Guided tour — the man who filled the bulb'}
          title={incandescent ? 'Guided tour — the coiled-coil lamp' : 'Guided tour — the man who filled the bulb'}
          onClick={() => (tourStep >= 0 ? endTour() : startTour(incandescent ? INCANDESCENT_TOUR.length : LANGMUIR_TOUR_STOPS.length))}
          className={`${MODE_BAR_BTN} ${
            tourStep >= 0
              ? 'bg-[#5a7a6a] text-white shadow-sm'
              : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
          }`}
        >
          <Map className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Guided tour</span>
        </button>
      </div>

      <ModeBarDivider />

      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Visit a work bench">
        {BENCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={benchFocus === b.id}
            aria-label={`Go to the ${b.label}`}
            title={`Go to the ${b.label}`}
            onClick={() => visitBench(b.id)}
            className={`${MODE_BAR_BTN} ${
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
    </ModeBarShell>
  )
}
