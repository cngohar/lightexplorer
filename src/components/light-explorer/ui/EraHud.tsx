'use client'

/**
 * EraHud — shared permanent chrome for the 1904, 1913, 1936, and 1938
 * Free Labs: back-to-campus pill, status chip, utility controls, progress
 * indicator, and first-use drag hint.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useExplorer } from '@/lib/explorer-store'
import { requestSnapshot } from '@/lib/scene-capture'
import { leAudio } from '@/lib/explorer-audio'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  Camera,
  CircleHelp,
  NotebookPen,
  BookOpen,
  EyeOff,
  Eye,
  ImageDown,
  Maximize,
  Minimize,
  Moon,
  SlidersHorizontal,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react'
import { IconButton, QualityMenu, useAutoHideHint, useFullscreenState } from './Hud'
import PhotoToolbar from './PhotoToolbar'
import { enterPhotoMode } from './photo-mode'

export default function EraHud({
  era,
  badge,
  onReturnToCampus,
}: {
  era: 'tungsten' | 'langmuir' | 'incandescent-era' | 'fluorescent' | 'halogen'
  badge?: string
  onReturnToCampus: () => void
}) {
  const cleanUI = useExplorer((s) => s.cleanUI)
  const toggleCleanUI = useExplorer((s) => s.toggleCleanUI)
  const setPanel = useExplorer((s) => s.setPanel)
  const sealed = useExplorer((s) => s.sealed)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const gasFill = useExplorer((s) => s.gasFill)
  const gasValve = useExplorer((s) => s.gasValve)
  const entered = useExplorer((s) => s.entered)
  const hintVisible = useExplorer((s) => s.hintVisible)
  const hideHint = useExplorer((s) => s.hideHint)
  const panel = useExplorer((s) => s.panel)
  const muted = useExplorer((s) => s.muted)
  const setMuted = useExplorer((s) => s.setMuted)
  const nightMode = useExplorer((s) => s.nightMode)
  const toggleNight = useExplorer((s) => s.toggleNight)
  const tourStep = useExplorer((s) => s.tourStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const photoMode = useExplorer((s) => s.photoMode)
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const ductileOpen = useExplorer((s) => s.ductileOpen)
  const gasGameOn = useExplorer((s) => s.gasGameOn)
  const windingGameOn = useExplorer((s) => s.windingGameOn)
  const achievementsOpen = useExplorer((s) => s.achievementsOpen)
  const setAchievementsOpen = useExplorer((s) => s.setAchievementsOpen)
  const { toast } = useToast()
  const isFullscreen = useFullscreenState()
  const [qualityOpen, setQualityOpen] = useState(false)

  useAutoHideHint(hintVisible, hideHint)

  if (photoMode) {
    return <PhotoToolbar />
  }

  if (cleanUI) {
    return (
      <div className="pointer-events-auto fixed right-3 top-3 z-40">
        <IconButton label="Show interface" onClick={toggleCleanUI}>
          <Eye className="h-4 w-4" />
        </IconButton>
      </div>
    )
  }

  const isTungsten = era === 'tungsten'
  const isIncandescent = era === 'incandescent-era'
  const isGasEra = era === 'langmuir' || isIncandescent
  const subtitle =
    badge ??
    (isTungsten
      ? '1904 · Budapest'
      : isIncandescent
        ? '1936 · Lamp Engineering Works'
        : era === 'fluorescent'
          ? '1938 · Nela Park'
          : era === 'halogen'
            ? '1959 · Nela Park'
            : '1913 · Schenectady')
  const photoDisabled =
    !entered ||
    tourStep >= 0 ||
    buildActive ||
    (isTungsten ? sinterGameOn || ductileOpen : gasGameOn || windingGameOn)

  return (
    <>
      <div className="pointer-events-auto fixed left-3 top-3 z-50 flex items-center gap-2">
        <button
          type="button"
          onClick={onReturnToCampus}
          aria-label="Return to the campus"
          className="flex min-h-9 min-w-9 items-center justify-center gap-2 rounded-full border border-[#d8c9a8] bg-[#fffdf6]/85 py-1.5 pl-2 pr-2 shadow-sm backdrop-blur transition hover:bg-[#fff3d8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] sm:pr-3.5"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#8a7a62]" />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3b3226]">
              Back to campus
            </span>
            <span className="block text-[10px] tracking-wide text-[#8a7a62]">
              {subtitle}
            </span>
          </span>
        </button>
      </div>

      <div className="pointer-events-auto fixed left-[3.4rem] right-3 top-3 z-50 flex flex-wrap items-center justify-end gap-1 sm:left-auto sm:flex-nowrap sm:gap-1.5">
        {isTungsten && sealed && (
          <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-[#cbb98e] bg-[#fff3d8]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a5a20] shadow-sm backdrop-blur sm:flex">
            <Wind className="h-3 w-3" /> Vacuum sealed
          </span>
        )}
        {isGasEra && gasFill >= 0.99 && gasValve === 'closed' && (
          <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-[#a8bcae] bg-[#eef4ee]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3d5a48] shadow-sm backdrop-blur sm:flex">
            <Wind className="h-3 w-3" /> {isIncandescent ? 'Argon-rich fill' : 'N₂ filled'}
          </span>
        )}
        <IconButton
          label={nightMode ? 'Switch to daylight' : 'Switch to night — lamps carry the room'}
          pressed={nightMode}
          onClick={toggleNight}
        >
          {nightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </IconButton>
        <IconButton
          label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          pressed={!muted}
          onClick={() => setMuted(!muted)}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </IconButton>
        <IconButton
          label="Snapshot — download a framed picture of the lab"
          onClick={() => {
            const ok = requestSnapshot()
            if (ok) {
              leAudio.shutter()
              toast({ title: 'Snapshot saved', description: 'The picture was downloaded as a PNG.' })
            } else {
              toast({
                title: 'Snapshot unavailable',
                description: 'The 3D scene is still loading — try again in a moment.',
              })
            }
          }}
        >
          <ImageDown className="h-4 w-4" />
        </IconButton>
        <IconButton
          label="Photo mode — free camera and framed capture"
          disabled={photoDisabled}
          onClick={() => {
            setQualityOpen(false)
            enterPhotoMode()
          }}
        >
          <Camera className="h-4 w-4" />
        </IconButton>
        <div className="relative">
          <IconButton
            label="Graphics quality"
            pressed={qualityOpen}
            onClick={() => setQualityOpen((v) => !v)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </IconButton>
          <QualityMenu open={qualityOpen} onClose={() => setQualityOpen(false)} />
        </div>
        <IconButton
          label="Achievement cabinet"
          pressed={achievementsOpen}
          onClick={() => setAchievementsOpen(!achievementsOpen)}
        >
          <Trophy className="h-4 w-4" />
        </IconButton>
        <IconButton label="Historical notebook" onClick={() => setPanel('notebook')}>
          <NotebookPen className="h-4 w-4" />
        </IconButton>
        <IconButton label="Sources" onClick={() => setPanel('sources')}>
          <BookOpen className="h-4 w-4" />
        </IconButton>
        <IconButton label="Help" onClick={() => setPanel('help')}>
          <CircleHelp className="h-4 w-4" />
        </IconButton>
        <IconButton
          label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          onClick={() => window.dispatchEvent(new Event('le:toggle-fullscreen'))}
          pressed={isFullscreen}
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </IconButton>
        <IconButton label="Hide interface (clean view)" onClick={toggleCleanUI}>
          <EyeOff className="h-4 w-4" />
        </IconButton>
      </div>

      <AnimatePresence>
        {isTungsten && !sealed && vacuumLevel > 0.01 && vacuumLevel < 1 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 lg:top-14"
          >
            <span className="flex items-center gap-2 rounded-full border border-[#cbb98e] bg-[#fffdf6]/90 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5a4a35] shadow-sm backdrop-blur">
              <span className="inline-block h-1.5 w-12 overflow-hidden rounded-full bg-[#e5d9bd]">
                <span
                  className="block h-full rounded-full bg-[#b08d57] transition-all"
                  style={{ width: `${Math.round(vacuumLevel * 100)}%` }}
                />
              </span>
              Evacuating {Math.round(vacuumLevel * 100)}%
            </span>
          </motion.div>
        )}
        {isGasEra && gasValve !== 'closed' && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 lg:top-14"
          >
            <span className="flex items-center gap-2 rounded-full border border-[#cbb98e] bg-[#fffdf6]/90 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5a4a35] shadow-sm backdrop-blur">
              <span className="inline-block h-1.5 w-12 overflow-hidden rounded-full bg-[#e5d9bd]">
                <span
                  className="block h-full rounded-full bg-[#4a6a5a] transition-all"
                  style={{ width: `${Math.round(gasFill * 100)}%` }}
                />
              </span>
              {gasValve === 'filling' ? `Filling ${Math.round(gasFill * 100)}%` : 'Evacuating…'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {entered && hintVisible && !panel && !badge && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none fixed bottom-28 left-1/2 z-40 -translate-x-1/2 md:bottom-20"
          >
            <span className="rounded-full bg-[#3b3226]/80 px-4 py-2 text-xs tracking-wide text-[#f6efe0] shadow-lg backdrop-blur">
              Drag to explore · Click the lamp to inspect it
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
