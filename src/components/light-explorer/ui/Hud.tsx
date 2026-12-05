'use client'

/**
 * HUD — permanent minimal chrome: brand, timeline return, help/sources,
 * clean-view toggle, fullscreen, vacuum indicator, drag hint.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useExplorer, livePerf, type QualitySetting } from '@/lib/explorer-store'
import { deviceTierLabel } from '@/lib/device-capability'
import { requestSnapshot } from '@/lib/scene-capture'
import { leAudio } from '@/lib/explorer-audio'
import { useToast } from '@/hooks/use-toast'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'
import {
  ArrowLeft,
  Compass,
  Camera,
  CircleHelp,
  BookOpen,
  BookType,
  FileText,
  EyeOff,
  Eye,
  ImageDown,
  Map,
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
import PhotoToolbar from './PhotoToolbar'
import { enterPhotoMode } from './photo-mode'

/** Shared HUD icon button — reused by the 1904 era's HUD. */
export function IconButton({
  label,
  onClick,
  children,
  pressed,
  disabled,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
  pressed?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-full border bg-[#fffdf6]/85 shadow-sm backdrop-blur transition hover:bg-[#fff3d8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 disabled:hover:bg-[#fffdf6]/85 sm:h-9 sm:w-9 ${
        pressed
          ? 'border-[#b08d57] text-[#8a5a20]'
          : 'border-[#d8c9a8] text-[#5a4a35] hover:text-[#3b3226]'
      }`}
    >
      {children}
    </button>
  )
}

/** Quality settings popover — Auto (device tier + fps probe) / High / Medium / Low. Shared with the 1904 era HUD. */
export function QualityMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const quality = useExplorer((s) => s.quality)
  const effectiveQuality = useExplorer((s) => s.effectiveQuality)
  const detectedTier = useExplorer((s) => s.detectedTier)
  const setQuality = useExplorer((s) => s.setQuality)
  // Poll the non-reactive FPS / dpr estimates while the menu is visible.
  const [fps, setFps] = useState(0)
  const [dpr, setDpr] = useState(0)
  const menuRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!open) return
    setFps(livePerf.fps)
    setDpr(livePerf.dpr)
    const id = setInterval(() => {
      setFps(livePerf.fps)
      setDpr(livePerf.dpr)
    }, 1000)
    // Dismiss on outside pointer-down or Escape (the toggle button lives
    // inside the same relative wrapper, so it still works as a toggle).
    const onDown = (e: PointerEvent) => {
      const host = menuRef.current?.parentElement
      if (host && !host.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      clearInterval(id)
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  if (!open) return null
  const options: { id: QualitySetting; label: string; hint: string }[] = [
    { id: 'auto', label: 'Auto', hint: 'senses device & framerate — adapts up & down' },
    { id: 'high', label: 'High', hint: 'premium — densest atmosphere, finest shadows' },
    { id: 'medium', label: 'Medium', hint: 'grounded realism — most effects + soft AO' },
    { id: 'low', label: 'Low', hint: 'stylized baked look — grounded & fastest' },
  ]
  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-2 shadow-xl backdrop-blur"
      role="menu"
      aria-label="Graphics quality settings"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="menuitemradio"
          aria-checked={quality === o.id}
          onClick={() => {
            setQuality(o.id)
            onClose()
          }}
          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
            quality === o.id ? 'bg-[#f3e8cd]' : 'hover:bg-[#f8f0da]'
          }`}
        >
          <span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#3b3226]">
              {o.label}
            </span>
            <span className="block text-[10px] text-[#8a7a62]">{o.hint}</span>
          </span>
          {quality === o.id && <span className="text-[10px] font-bold text-[#8a5a20]">✓</span>}
        </button>
      ))}
      <p className="mt-1 border-t border-[#eadcbc] px-2.5 pt-1.5 text-[9.5px] leading-snug text-[#8a7a62]">
        {quality === 'auto'
          ? `Auto · ${deviceTierLabel(detectedTier)} device → ${effectiveQuality} detail`
          : `Running ${effectiveQuality} detail`}
        {fps > 0 && ` · ~${fps} fps`}
        {dpr > 0 && ` · ${dpr.toFixed(2)}× res`}
      </p>
      <p className="border-t border-[#eadcbc] px-2.5 pt-1.5 text-[9px] leading-snug text-[#a89878]">
        Your choice is remembered on this device.
      </p>
    </motion.div>
  )
}

export function useFullscreenState() {
  const [isFullscreen, setIsFullscreen] = useState(false)
  useEffect(() => {
    const onFs = () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      // requestFullscreen rejects on iframe-embedded / Safari setups —
      // swallow it so the unhandled rejection never surfaces as an overlay.
      else document.documentElement.requestFullscreen().catch(() => {})
    }
    const onFsChange = () => setIsFullscreen(document.fullscreenElement !== null)
    window.addEventListener('le:toggle-fullscreen', onFs)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      window.removeEventListener('le:toggle-fullscreen', onFs)
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [])
  return isFullscreen
}

export function useAutoHideHint(hintVisible: boolean, hideHint: () => void) {
  useEffect(() => {
    if (!hintVisible) return
    const t = setTimeout(hideHint, 6000)
    return () => clearTimeout(t)
  }, [hintVisible, hideHint])
}

export default function Hud({ onMap, onReadHistory, onOpenTextGuide, busy = false, location = '1879 · Menlo Park', tour, back, historyLabel = 'Read history / Text guide', gasStatusLabel, showTour = true, allowPhotoBeforeEntry = false }: {
  onMap?: () => void; onReadHistory?: () => void; onOpenTextGuide?: () => void; busy?: boolean; location?: string
  tour?: { label: string; length: number }
  historyLabel?: string; gasStatusLabel?: string
  back?: { label: string; onClick: () => void }; showTour?: boolean; allowPhotoBeforeEntry?: boolean
}) {
  const cleanUI = useExplorer((s) => s.cleanUI)
  const toggleCleanUI = useExplorer((s) => s.toggleCleanUI)
  const setPanel = useExplorer((s) => s.setPanel)
  const returnToGateway = useExplorer((s) => s.returnToGateway)
  const sealed = useExplorer((s) => s.sealed)
  const vacuumRunning = useExplorer((s) => s.vacuumRunning)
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
  const startTour = useExplorer((s) => s.startTour)
  const endTour = useExplorer((s) => s.endTour)
  const buildActive = useExplorer((s) => s.buildActive)
  const photoMode = useExplorer((s) => s.photoMode)
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const trialsGameOn = useExplorer((s) => s.trialsGameOn)
  const gasGameOn = useExplorer((s) => s.gasGameOn)
  const windingGameOn = useExplorer((s) => s.windingGameOn)
  const ductileOpen = useExplorer((s) => s.ductileOpen)
  const achievementsOpen = useExplorer((s) => s.achievementsOpen)
  const setAchievementsOpen = useExplorer((s) => s.setAchievementsOpen)
  const { toast } = useToast()
  const isFullscreen = useFullscreenState()
  const [qualityOpen, setQualityOpen] = useState(false)

  const backToTimeline = () => back ? back.onClick() : returnToGateway()

  useAutoHideHint(hintVisible, hideHint)

  // Photo mode — the whole point is a bare frame: everything else (this
  // HUD, panels, mode bar, tracker) is already hidden through the same
  // cleanUI path enterPhotoMode() engaged, so only the minimal toolbar
  // remains.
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

  return (
    <>
      {/* Brand — top left. On phones this shrinks to the arrow pill so the
          expanded HUD controls (sound, snapshot, quality) never overlap it. */}
      <div className="pointer-events-auto fixed left-3 top-3 z-40 flex items-center gap-1">
        <button
          type="button"
          onClick={backToTimeline}
          aria-label={back?.label ?? 'Return to the historical timeline'}
          className="flex items-center gap-2 rounded-full border border-[#d8c9a8] bg-[#fffdf6]/85 py-1.5 pl-2 pr-2 shadow-sm backdrop-blur transition hover:bg-[#fff3d8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] sm:pr-3.5"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#8a7a62]" />
          <span className="hidden text-left leading-tight lg:block">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3b3226]">
              {back?.label ?? 'Light Explorer'}
            </span>
            <span className="block text-[10px] tracking-wide text-[#8a7a62]">
              {location}
            </span>
          </span>
        </button>
        {onMap && <IconButton label="Campus map" onClick={onMap} disabled={busy}>
          <Compass className="h-4 w-4" />
        </IconButton>}
      </div>

      <div className="pointer-events-auto fixed right-3 top-3 z-50 flex max-w-[calc(100vw-6rem)] flex-wrap items-center justify-end gap-1 sm:max-w-[calc(100vw-6.5rem)] sm:gap-1.5 lg:max-w-[calc(100vw-15rem)]">
        {sealed && (
          <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-[#cbb98e] bg-[#fff3d8]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a5a20] shadow-sm backdrop-blur sm:flex">
            <Wind className="h-3 w-3" /> Vacuum sealed
          </span>
        )}
        {gasStatusLabel && gasFill >= 0.99 && gasValve === 'closed' && (
          <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-[#a8bcae] bg-[#eef4ee]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3d5a48] shadow-sm backdrop-blur sm:flex">
            <Wind className="h-3 w-3" /> {gasStatusLabel}
          </span>
        )}
        {/* day/night — the 1879 rig's dusk (mirrors the 1904 HUD toggle) */}
        <IconButton
          label={nightMode ? 'Switch to day — workshop daylight' : 'Switch to night — lamps carry the room'}
          pressed={nightMode}
          onClick={toggleNight}
        >
          {nightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </IconButton>
        {/* guided tour — paused entirely while the build walk owns the UI */}
        {showTour && <IconButton
          label={tour?.label ?? "Guided tour — Edison's demonstration walk"}
          pressed={tourStep >= 0}
          disabled={busy || buildActive}
          onClick={() => {
            if (buildActive) return
            if (tourStep >= 0) endTour()
            else startTour(tour?.length ?? EDISON_TOUR_STOPS.length)
          }}
        >
          <Map className="h-4 w-4" />
        </IconButton>}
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
              toast({ title: 'Snapshot unavailable', description: 'The 3D scene is still loading — try again in a moment.' })
            }
          }}
        >
          <ImageDown className="h-4 w-4" />
        </IconButton>
        {/* photo mode — free-camera variant of the snapshot; mutually
            exclusive with every other camera/UI owner (intro, tour,
            build walk, sinter game, filament trials), same family of
            guards the tour uses */}
        <IconButton
          label="Photo mode — free camera and framed capture"
          disabled={busy || (!entered && !allowPhotoBeforeEntry) || tourStep >= 0 || buildActive || sinterGameOn || trialsGameOn || gasGameOn || windingGameOn || ductileOpen}
          onClick={() => {
            setQualityOpen(false) // never let a stale popover resurface on exit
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
        {/* the laboratory record — discoveries across every era */}
        <IconButton
          label="Achievement cabinet"
          pressed={achievementsOpen}
          onClick={() => setAchievementsOpen(!achievementsOpen)}
        >
          <Trophy className="h-4 w-4" />
        </IconButton>
        <IconButton label="Sources" onClick={() => setPanel('sources')}>
          <BookOpen className="h-4 w-4" />
        </IconButton>
        {onReadHistory && <IconButton label={historyLabel} onClick={onReadHistory}>
          <FileText className="h-4 w-4" />
        </IconButton>}
        {onOpenTextGuide && <IconButton label="Text guide" onClick={onOpenTextGuide}>
          <BookType className="h-4 w-4" />
        </IconButton>}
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

      {/* Vacuum level chip while pumping */}
      <AnimatePresence>
        {gasStatusLabel && gasValve !== 'closed' && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 lg:top-14"
          >
            <span className="flex items-center gap-2 rounded-full border border-[#cbb98e] bg-[#fffdf6]/90 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5a4a35] shadow-sm backdrop-blur">
              <span className="inline-block h-1.5 w-12 overflow-hidden rounded-full bg-[#e5d9bd]">
                <span className="block h-full rounded-full bg-[#4a6a5a] transition-all" style={{ width: `${Math.round(gasFill * 100)}%` }} />
              </span>
              {gasValve === 'filling' ? `Filling ${Math.round(gasFill * 100)}%` : 'Evacuating…'}
            </span>
          </motion.div>
        )}
        {vacuumRunning && !sealed && vacuumLevel > 0.01 && vacuumLevel < 1 && (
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
      </AnimatePresence>

      {/* First-use hint */}
      <AnimatePresence>
        {entered && hintVisible && !panel && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none fixed bottom-28 left-1/2 z-40 -translate-x-1/2 md:bottom-20"
          >
            <span className="rounded-full bg-[#3b3226]/80 px-4 py-2 text-xs tracking-wide text-[#f6efe0] shadow-lg backdrop-blur">
              WASD or tap to walk · E to work at a bench
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
