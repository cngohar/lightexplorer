'use client'

/**
 * LightExplorerApp — client root: gateway ⇄ laboratory,
 * transition choreography, keyboard shortcuts, HUD, panels, dialogs.
 */

import { isEarlyWorkshop } from '@/data/types'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { MENLO_DEGAS_AT } from '@/lib/menlo-progress'
import { motion, AnimatePresence } from 'framer-motion'
import TimelineGateway from '@/components/light-explorer/gateway/TimelineGateway'
import { hasWorkshop, WORKSHOPS } from '@/components/light-explorer/gateway/workshops'

import CoachMarks from '@/components/light-explorer/ui/CoachMarks'
import AchievementCabinet, {
  AchievementDirector,
  AchievementToasts,
} from '@/components/light-explorer/ui/AchievementCabinet'
import { exitPhotoMode } from '@/components/light-explorer/ui/photo-mode'
import Dialogs from '@/components/light-explorer/ui/Dialogs'
import LoadingScreen from '@/components/light-explorer/ui/LoadingScreen'
import { hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import type { EraId } from '@/lib/store/types'
import type { LightEra } from '@/data/types'
import { DAVY_BOOKENDS, type DavyEraKey } from '@/data/davy-bookends'
import { DavyBookendCurtain } from '@/components/light-explorer/scene/davy/DavyBookendCurtain'
import { markPrologueSeen, prologueSeen } from '@/components/light-explorer/scene/davy/davy-bookends'
import { LIGHT_EXPLORER_SEO } from '@/data/seo'

const preloadDavyCampus = () => import('@/components/light-explorer/scene/davy/DavyCampus')
const DavyCampus = lazy(preloadDavyCampus)
const CottonThreadCampus = lazy(() => import('@/components/light-explorer/scene/cotton-thread/CottonThreadCampus'))
const RegulatorCampus = lazy(() => import('@/components/light-explorer/scene/regulator/RegulatorCampus'))
const SwanCampus = lazy(() => import('@/components/light-explorer/scene/swan/SwanCampus'))
const GeisslerCampus = lazy(() => import('@/components/light-explorer/scene/geissler/GeisslerCampus'))
const DeMoleynsCampus = lazy(() => import('@/components/light-explorer/scene/demoleyns/DeMoleynsCampus'))
const DeLaRueCampus = lazy(() => import('@/components/light-explorer/scene/delarue/DeLaRueCampus'))
const LindsayCampus = lazy(() => import('@/components/light-explorer/scene/lindsay/LindsayCampus'))
const DavyArcCampus = lazy(() => import('@/components/light-explorer/scene/davy-arc/DavyArcCampus'))
const MenloParkCampus = lazy(() => import('@/components/light-explorer/scene/menlo/MenloParkCampus'))
const IncandescentCampus = lazy(() => import('@/components/light-explorer/scene/incandescent/IncandescentCampus'))
const HidCampus = lazy(() => import('@/components/light-explorer/scene/hid/HidCampus'))
const CflCampus = lazy(() => import('@/components/light-explorer/scene/cfl/CflCampus'))
const LedCampus = lazy(() => import('@/components/light-explorer/scene/led/LedCampus'))
const CampusGame = lazy(() => import('@/components/light-explorer/scene/edison/EdisonFactory'))

/** Warm full-screen sweep between timeline and a laboratory. */
function TransitionOverlay() {
  const transitioning = useExplorer((s) => s.transitioning)
  const transitionTarget = useExplorer((s) => s.transitionTarget)
  const view = useExplorer((s) => s.view)
  // The destination — NOT the current view — decides the label: while the
  // sweep plays, `view` still points at where the visitor came from, so a
  // gateway→1904 entry used to flash the 1879 label for the whole sweep.
  const target = transitionTarget ?? view
  const returning = target === 'gateway'
  const label =
    target === 'davy-1802' ? '1802 — Royal Institution, London'
      : target === 'cotton-thread-1879' ? 'October 1879 · Menlo Park cotton-thread workshop'
      : target === 'copper-leads-1879' ? '1878–79 · Menlo Park regulator workshop'
      : target === 'swan-1878' ? '1878–80 · Gateshead, Rock Ferry & Newcastle'
      : target === 'geissler-1850s' ? '1855–59 · Bonn · Geissler & Plücker'
      : target === 'demoleyns-1841' ? '1841 · Cheltenham, England'
      : target === 'delarue-1840' ? 'Bunhill Row & Edwards Street · London'
      : target === 'lindsay-1835' ? 'Thistle Hall, Dundee · 1836–37 demonstrations'
      : target === 'davy-1808' ? '1808–10 — Royal Institution, London'
      : target === 'tungsten'
      ? '1904 — Budapest Tungsten Workshop'
      : target === 'langmuir'
        ? '1913 — Schenectady Research Laboratory'
        : target === 'lab'
          ? '1879 — Menlo Park Campus'
          : target === 'incandescent-era' ? '1936 — Lamp Engineering Works'
          : target === 'fluorescent' ? '1938 — Nela Park'
          : target === 'halogen' ? '1959 — Nela Park · Quartzline Lab'
          : target === 'hid' ? '1962–1965 — Nela Park · HID Lamps'
          : target === 'cfl' ? '1980–1989 — Philips Terneuzen · Compact Fluorescent'
          : target === 'led' ? '2000–2012 — LED General Lighting' : 'The Timeline of the Electric Light'
  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          key="transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#f6efe0]"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-center"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#b08d57]">
              {returning ? 'Returning to' : 'Entering'}
            </p>
            <p className="mt-1.5 font-serif text-2xl text-[#3b3226]">{label}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function LightExplorerApp({ onReadHistory, onOpenTextGuide }: { onReadHistory: () => void; onOpenTextGuide: () => void }) {
  const view = useExplorer((s) => s.view)
  const entered = useExplorer((s) => s.entered)
  const powered = useExplorer((s) => s.powered)
  const brokenLamp = useExplorer((s) => s.broken)
  const [lastEraId, setLastEraId] = useState<string>()
  const [davyPrologue, setDavyPrologue] = useState<DavyEraKey | null>(null)
  const [davySceneReady, setDavySceneReady] = useState(false)
  const entryTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(entryTimer.current), [])

  useEffect(() => {
    if (view === 'gateway' && davyPrologue) setDavyPrologue(null)
  }, [view, davyPrologue])

  // Micro-detail: the tab title mirrors the lamp's state so a background
  // tab still tells the story (lit marker while powered, note on failure).
  useEffect(() => {
    const base =
      view === 'davy-1802' ? 'Davy’s Platinum Experiment 1802 · Light Explorer'
        : view === 'cotton-thread-1879' ? 'Carbonized Cotton-Thread Lamp · Light Explorer'
        : view === 'copper-leads-1879' ? 'Copper Leads & Thermal Regulator · Light Explorer'
        : view === 'swan-1878' ? 'Swan’s Carbon-Filament Lamp · Light Explorer'
        : view === 'geissler-1850s' ? 'Geissler & Plücker in Bonn · Light Explorer'
        : view === 'demoleyns-1841' ? 'De Moleyns Incandescent Patent · Light Explorer'
        : view === 'delarue-1840' ? 'The De la Rue Platinum-Coil Legend · Light Explorer'
        : view === 'lindsay-1835' ? 'Lindsay’s Constant Electric Light 1835 · Light Explorer'
        : view === 'davy-1808' ? 'Davy Carbon Arc 1808–10 · Light Explorer'
        : view === 'tungsten'
        ? 'Just & Hanaman Tungsten Lamp 1904 · Light Explorer'
        : view === 'langmuir'
          ? 'Langmuir Gas-Filled Lamp 1913 · Light Explorer'
          : view === 'incandescent-era' ? 'Coiled-Coil Incandescent Lamp 1936 · Light Explorer'
          : view === 'fluorescent' ? 'Commercial Fluorescent Lamp 1938 · Light Explorer'
          : view === 'halogen' ? 'GE Quartzline Lamp 1959 · Light Explorer'
          : view === 'hid' ? '1960s HID Lamps · Light Explorer'
          : view === 'cfl' ? '1980 Philips SL-18 CFL · Light Explorer'
          : view === 'led' ? 'LED General Lighting · Light Explorer' : LIGHT_EXPLORER_SEO.title
    document.title = brokenLamp
      ? `${base} · filament failed`
      : powered
        ? `\u25CF ${base}`
        : base
  }, [powered, brokenLamp, view])

  // No page scrollbar — ever (plan §49.5).
  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = ''
      body.style.overflow = ''
    }
  }, [])

  // Offer the first-visit briefing when the player chooses free exploration.
  useEffect(() => {
    if (view === 'gateway' || isEarlyWorkshop(view) || view === 'incandescent-era' || view === 'hid' || view === 'cfl' || view === 'led' || !entered || useExplorer.getState().buildActive) return
    if (view === 'tungsten' && useExplorer.getState().benchFocus !== 0) return
    const key =
      view === 'tungsten'
        ? 'le-tw-briefing-seen'
        : view === 'langmuir'
          ? 'le-lm-briefing-seen'
          : view === 'fluorescent' ? 'le-fluorescent-briefing-seen'
          : view === 'halogen' ? 'le-halogen-briefing-seen' : 'le-menlo-briefing-seen'
    let seen = false
    try {
      seen = window.localStorage.getItem(key) === '1'
    } catch {
      seen = false
    }
    if (seen) return
    const t = setTimeout(() => {
      const st = useExplorer.getState()
      // A fast visitor may already be framing a photo when the briefing
      // fires — never pop a dialog over photo mode; it re-offers via
      // Help once the interface is back.
      if (st.view === view && st.entered && !st.transitioning && !st.buildActive && !st.panel && !st.photoMode && !st.achievementsOpen &&
        (view !== 'tungsten' || (st.benchFocus === 0 && st.hintVisible)) && !hasOpenDialog())
        st.setPanel('welcome')
    }, 1100)
    return () => clearTimeout(t)
  }, [entered, view])

  // Keyboard: Esc / R / Space / V (plan §10) — works in every laboratory.
  // Side channel: typing "osram" in the 1904 lab re-lights the wall
  // wordmark (the same charm as clicking its letters three times).
  // The buffer only swallows R/M/V once two letters have stacked ('os…'),
  // so a stray 'o' never eats the camera-reset key, and it self-clears
  // after 2 s of silence.
  useEffect(() => {
    let buf = ''
    let bufAt = 0
    let menloWord = ''
    let menloTimer = 0
    const clearMenloWord = () => {
      window.clearTimeout(menloTimer)
      const state = useExplorer.getState()
      if (menloWord === 'm' && state.view === 'lab') state.setMuted(!state.muted)
      menloWord = ''
    }
    const onMenloWord = (event: KeyboardEvent) => {
      const state = useExplorer.getState()
      if (state.view !== 'lab' || state.transitioning || !state.entered || state.panel || state.photoMode || state.achievementsOpen || hasOpenDialog() ||
        event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey ||
        (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))) return
      const letter = event.key.toLowerCase()
      const next = menloWord + letter
      const secrets = ['maryann', 'mackenzie']
      if (!secrets.some((word) => word.startsWith(next))) {
        clearMenloWord()
        if (letter !== 'm') return
      }
      event.preventDefault()
      event.stopImmediatePropagation()
      window.clearTimeout(menloTimer)
      menloWord += letter
      if (secrets.includes(menloWord)) {
        window.dispatchEvent(new Event(`le:menlo-${menloWord}`))
        menloWord = ''
      } else {
        // A lone M keeps the shared mute shortcut. Word prefixes reserve the following movement keys.
        menloTimer = window.setTimeout(clearMenloWord, menloWord.length === 1 ? 480 : 1600)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
      const st = useExplorer.getState()
      if (st.view === 'gateway' || (!st.entered && !st.photoMode) || st.transitioning || st.panel || hasOpenDialog()) return
      if (e.key === 'Escape') {
        if (st.photoMode) exitPhotoMode()
        else if (st.achievementsOpen) st.setAchievementsOpen(false)
        else if (st.selectedId) {
          st.selectComponent(null)
          if (st.view === 'lab') document.getElementById('menlo-component')?.focus({ preventScroll: true })
        }
        else if (st.isolatedId) st.setIsolated(null)
        else return
        if (st.view === 'lab') e.preventDefault()
        return
      }
      if (st.photoMode) return
      const target = e.target instanceof HTMLElement ? e.target : null
      if (target?.closest('input, textarea, select, [contenteditable]')) return
      // the osram spell — letter keys stack toward the word
      if (st.view === 'tungsten' && e.key.length === 1 && /[a-z]/i.test(e.key)) {
        const now = performance.now()
        if (now - bufAt > 2000) buf = ''
        bufAt = now
        const k = e.key.toLowerCase()
        if (k === 'osram'[buf.length]) {
          buf += k
          if (buf === 'osram') {
            buf = ''
            window.dispatchEvent(new Event('le:osram-cheer'))
            return // the word's final m is the spell, not the mute key
          }
          if (buf.length >= 2) {
            e.preventDefault()
            return
          }
        } else {
          buf = k === 'o' ? 'o' : ''
        }
      }
      if (e.key === 'r' || e.key === 'R') {
        window.dispatchEvent(new Event('le:reset-camera'))
      } else if (e.key === 'm' || e.key === 'M') {
        st.setMuted(!st.muted)
      } else if (e.key === 'v' || e.key === 'V') {
        // V — start / stop the vacuum pump (mirrors Space for the switch).
        // The 1913 lab has no vacuum pump on the bench — its gas valve is
        // panel-driven, so V stays a no-op there.
        if (
          ((st.view === 'lab' && st.menloFocus === 'vacuum') || st.view === 'tungsten') &&
          !st.buildActive &&
          !st.achievementsOpen &&
          !st.sealed &&
          !st.sinterGameOn &&
          !st.trialsGameOn &&
          !st.gasGameOn &&
          !st.ductileOpen &&
          st.tourStep < 0
        ) {
          e.preventDefault()
          st.setActiveTool('vacuum')
          if (st.vacuumRunning) st.stopVacuum()
          else if (st.view === 'lab' && st.vacuumLevel >= MENLO_DEGAS_AT) st.warmVacuum()
          else st.startVacuum()
        }
      } else if (e.key === ' ') {
        if (isEarlyWorkshop(st.view) || st.view === 'incandescent-era' || st.view === 'hid' || st.view === 'cfl' || st.view === 'led' || (st.view === 'lab' && st.menloFocus !== 'test')) return
        if (target?.closest('button, a, [role="button"]')) return
        // Space also drives the mini games' hold-to-feed buttons (and the
        // tour card is a modal story), so the knife switch must not throw
        // underneath them while those are active. The ductile corner's
        // "tap the die" card owns Space the same way.
        if (
          !st.buildActive &&
          !st.achievementsOpen &&
          !st.sinterGameOn &&
          !st.trialsGameOn &&
          !st.gasGameOn &&
          !st.windingGameOn &&
          !st.ductileOpen &&
          st.tourStep < 0
        ) {
          e.preventDefault()
          if (st.view === 'fluorescent') st.stepFluorescentStarter()
          else if (st.view === 'langmuir') window.dispatchEvent(new Event('le:langmuir-test-switch'))
          else {
            st.setActiveTool('power')
            st.setPowered(!st.powered)
          }
        }
      }
    }
    window.addEventListener('keydown', onMenloWord, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onMenloWord, true)
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(menloTimer)
    }
  }, [])

  const selectEra = (era: LightEra) => {
    const eraId = era.visual
    if (era.status !== 'available' || !hasWorkshop(eraId)) return
    setLastEraId(era.id)
    enterWorkshop(eraId)
  }

  const enterWorkshop = (eraId: EraId) => {
    const st = useExplorer.getState()
    if (st.transitioning || st.view !== 'gateway' || davyPrologue) return
    if (eraId === 'davy-1802' && !prologueSeen(DAVY_BOOKENDS['davy-1802'].prologue.storageKey)) {
      void preloadDavyCampus()
      setDavySceneReady(false)
      setDavyPrologue('davy-1802')
      entryTimer.current = window.setTimeout(() => {
        st.enterEra(eraId)
      }, 320)
      return
    }
    st.startTransition(WORKSHOPS[eraId].view)
    entryTimer.current = window.setTimeout(() => {
      st.enterEra(eraId)
    }, 650)
  }

  const completeDavyPrologue = () => {
    if (davyPrologue) {
      const script = DAVY_BOOKENDS[davyPrologue]
      if (script) markPrologueSeen(script.prologue.storageKey)
    }
    setDavyPrologue(null)
  }

  const handleRendererFallback = () => {
    setDavyPrologue(null)
    onReadHistory()
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#f6efe0]" onPointerDown={() => useExplorer.getState().hideHint()}>
      <AnimatePresence mode="wait">
        {view === 'gateway' ? (
          <motion.div
            key="gateway"
            className="fixed inset-0"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4 }}
          >
            <TimelineGateway initialEraId={lastEraId} onSelectEra={selectEra} onOpenTextGuide={onOpenTextGuide} />
          </motion.div>
        ) : (
          <motion.div key={view} className="fixed inset-0" initial={{ opacity: 1 }}>
            <Suspense fallback={<LoadingScreen onReadHistory={onReadHistory} />}>
              {view === 'davy-1802' ? (
                <DavyCampus
                  onRendererError={handleRendererFallback}
                  onOpenTextGuide={onOpenTextGuide}
                  externalOverlay={Boolean(davyPrologue)}
                  onSceneReady={() => setDavySceneReady(true)}
                  onReplayPrologue={() => {
                    setDavySceneReady(true)
                    setDavyPrologue('davy-1802')
                  }}
                />
              )
                : view === 'cotton-thread-1879' ? <CottonThreadCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'copper-leads-1879' ? <RegulatorCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'swan-1878' ? <SwanCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'geissler-1850s' ? <GeisslerCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'demoleyns-1841' ? <DeMoleynsCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'delarue-1840' ? <DeLaRueCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'lindsay-1835' ? <LindsayCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'davy-1808' ? <DavyArcCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'lab' ? <MenloParkCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'incandescent-era' ? <IncandescentCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'hid' ? <HidCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'cfl' ? <CflCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : view === 'led' ? <LedCampus onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />
                : <CampusGame era={view} onRendererError={onReadHistory} onOpenTextGuide={onOpenTextGuide} />}
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
      <TransitionOverlay />
      <DavyBookendCurtain
        eraId={davyPrologue ?? 'davy-1802'}
        mode={davyPrologue ? 'prologue' : null}
        sceneReady={davySceneReady}
        onCompletePrologue={completeDavyPrologue}
        onCloseEpilogue={() => setDavyPrologue(null)}
        onReturnToGateway={() => {
          setDavyPrologue(null)
          useExplorer.getState().returnToGateway()
        }}
      />
      <Dialogs />
      {/* one-time first-visit hints for both eras (localStorage-gated;
          waits for the briefing, tours, photo mode and the games) */}
      <CoachMarks />
      {/* the laboratory record — cabinet card, unlock toasts and the
          silent store-watcher that awards the moment-of-discovery
          achievements (mounted once, works in every era) */}
      <AchievementCabinet />
      <AchievementToasts />
      <AchievementDirector />
    </div>
  )
}
