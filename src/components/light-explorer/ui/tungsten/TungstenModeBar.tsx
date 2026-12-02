'use client'

import type { ReactNode } from 'react'
import { Hammer, Wind, Zap, FlaskConical, Flame, Orbit, Gamepad2, Map, Sparkles } from 'lucide-react'
import { useExplorer, type ToolId } from '@/lib/explorer-store'
import { MODE_BAR_BTN, ModeBarDivider, ModeBarShell } from '../ModeBar'

const TOOLS: { id: ToolId; label: string; icon: ReactNode }[] = [
  { id: 'power', label: 'Power', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'vacuum', label: 'Vacuum', icon: <Wind className="h-3.5 w-3.5" /> },
]

const BENCHES: { id: 0 | 1 | 2 | 3; label: string; icon: ReactNode }[] = [
  { id: 1, label: 'Prep bench', icon: <FlaskConical className="h-3.5 w-3.5" /> },
  { id: 0, label: 'Overview', icon: <Orbit className="h-3.5 w-3.5" /> },
  { id: 3, label: 'Furnace bay', icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 2, label: '1910 corner', icon: <Sparkles className="h-3.5 w-3.5" /> },
]

export default function TungstenModeBar() {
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
    <ModeBarShell>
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
        <button
          type="button"
          aria-pressed={sinterGameOn}
          aria-label="Sintering challenge — optional mini game at the furnace"
          title="Sintering challenge — optional mini game at the furnace"
          onClick={() => setSinterGameOn(!sinterGameOn)}
          className={`${MODE_BAR_BTN} ${
            sinterGameOn
              ? 'bg-[#a86a2a] text-white shadow-sm'
              : 'text-[#5a4a35] hover:bg-[#f3e9d2]'
          }`}
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Sinter game</span>
        </button>
        <button
          type="button"
          aria-pressed={tourStep >= 0}
          aria-label="Guided tour — from brittle wire to OSRAM"
          title="Guided tour — from brittle wire to OSRAM"
          onClick={() => (tourStep >= 0 ? endTour() : startTour())}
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
