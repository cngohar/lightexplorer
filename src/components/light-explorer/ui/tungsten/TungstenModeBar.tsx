'use client'

import type { ReactNode } from 'react'
import { Hammer, Wind, Zap, FlaskConical, Flame, Orbit, Gamepad2, Map, Sparkles, Atom } from 'lucide-react'
import { useExplorer, type ExploreMode } from '@/lib/explorer-store'
import { TOUR_STOPS } from '@/data/tungsten-tour'
import { PASTE_BUILD_BENCHES, TUNGSTEN_BENCHES, currentTungstenBench, type TungstenBench } from '../../scene/tungsten/tungsten-campus'
import { CAMPUS_MODE_BUTTON, MODE_BAR_BTN, ModeBarDivider, ModeBarShell } from '../ModeBar'

const TOOLS: { id: 'power' | 'vacuum'; bench: TungstenBench; label: string; icon: ReactNode }[] = [
  { id: 'power', bench: 0, label: 'Power', icon: <Zap className="h-3.5 w-3.5" /> },
  { id: 'vacuum', bench: 4, label: 'Vacuum', icon: <Wind className="h-3.5 w-3.5" /> },
]

const BENCHES: { id: TungstenBench; icon: ReactNode }[] = [
  { id: 5, icon: <Atom className="h-3.5 w-3.5" /> },
  { id: 1, icon: <FlaskConical className="h-3.5 w-3.5" /> },
  { id: 0, icon: <Orbit className="h-3.5 w-3.5" /> },
  { id: 3, icon: <Flame className="h-3.5 w-3.5" /> },
  { id: 4, icon: <Wind className="h-3.5 w-3.5" /> },
  { id: 2, icon: <Sparkles className="h-3.5 w-3.5" /> },
]

export default function TungstenModeBar({ onBench, disabled }: {
  onBench: (bench: TungstenBench, onArrival: () => void) => void
  disabled: boolean
}) {
  const activeTool = useExplorer((s) => s.activeTool)
  const setActiveTool = useExplorer((s) => s.setActiveTool)
  const startBuild = useExplorer((s) => s.startBuild)
  const visitBench = useExplorer((s) => s.visitBench)
  const benchFocus = useExplorer((s) => s.entered ? currentTungstenBench(s) : undefined)
  const buildActive = useExplorer((s) => s.buildActive)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const setSinterGameOn = useExplorer((s) => s.setSinterGameOn)
  const tourStep = useExplorer((s) => s.tourStep)
  const startTour = useExplorer((s) => s.startTour)
  const endTour = useExplorer((s) => s.endTour)

  if (buildActive || cleanUI) return null

  const inspectLamp = (mode: ExploreMode) => onBench(0, () => {
    const state = useExplorer.getState()
    const currentBench = currentTungstenBench(state)
    if (currentBench !== 0 && currentBench !== 4) {
      setActiveTool('none')
      visitBench(0)
    }
    state.setMode(mode)
  })

  return (
    <ModeBarShell campus disabled={disabled} viewActive={benchFocus === 0 || benchFocus === 4} onMode={inspectLamp}>
      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Experiments">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBench(PASTE_BUILD_BENCHES[0], startBuild)}
          aria-label="Explore the later paste-forming process"
          title="Explore the later paste-forming process"
          className={`${MODE_BAR_BTN} ${CAMPUS_MODE_BUTTON}`}
        >
          <Hammer className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Paste process</span>
        </button>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={disabled}
            aria-pressed={activeTool === t.id}
            aria-label={`${t.label} experiment`}
            title={`${t.label} experiment`}
            onClick={() => onBench(t.bench, () => setActiveTool(activeTool === t.id ? 'none' : t.id))}
            className={`${MODE_BAR_BTN} ${CAMPUS_MODE_BUTTON}`}
          >
            {t.icon}
            <span className="hidden lg:inline">{t.label}</span>
          </button>
        ))}
        <button
          type="button"
          disabled={disabled}
          aria-pressed={sinterGameOn}
          aria-label="Sintering challenge — optional mini game at the furnace"
          title="Sintering challenge — optional mini game at the furnace"
          onClick={() => onBench(3, () => setSinterGameOn(!sinterGameOn))}
          className={`${MODE_BAR_BTN} ${CAMPUS_MODE_BUTTON}`}
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Sinter game</span>
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={tourStep >= 0}
          aria-label="Guided tour — 1904 patent to drawn tungsten"
          title="Guided tour — 1904 patent to drawn tungsten"
          onClick={() => onBench(TOUR_STOPS[0].bench, () => (tourStep >= 0 ? endTour() : startTour()))}
          className={`${MODE_BAR_BTN} ${CAMPUS_MODE_BUTTON}`}
        >
          <Map className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Guided tour</span>
        </button>
      </div>

      <ModeBarDivider campus />

      <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Visit a work bench">
        {BENCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            disabled={disabled}
            aria-pressed={benchFocus === b.id}
            aria-label={`Go to the ${TUNGSTEN_BENCHES[b.id].label}`}
            title={`Go to the ${TUNGSTEN_BENCHES[b.id].label}`}
            onClick={() => onBench(b.id, () => {
              setActiveTool('none')
              visitBench(b.id)
              if (b.id === 2) useExplorer.getState().setDuctileOpen(true)
            })}
            className={`${MODE_BAR_BTN} ${CAMPUS_MODE_BUTTON}`}
          >
            {b.icon}
            <span className="hidden xl:inline">{TUNGSTEN_BENCHES[b.id].label}</span>
          </button>
        ))}
      </div>
    </ModeBarShell>
  )
}
