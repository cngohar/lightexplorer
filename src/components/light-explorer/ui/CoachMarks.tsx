'use client'

/**
 * CoachMarks — four one-time, opt-in-respecting hints per era. They fire
 * ONLY on a visitor's first lab entry (localStorage 'le-coach-1879-campus' /
 * 'le-coach-1904'), wait politely for every other layer (the welcome
 * briefing, guided tours, photo mode, build sequences, the mini games),
 * and advance the moment the visitor actually does the thing — or after
 * a few quiet seconds. Once an era's marks finish, they never show again.
 *
 * Pure charm + discoverability: everything they mention was already
 * opt-in and could simply be missed by a first-time visitor.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Hand, Map, Sparkles, Zap } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { motionPref } from '@/lib/motion-preference'

interface Coach {
  id: string
  text: string
  /** Store predicate that advances the mark early (the visitor did it). */
  done?: (st: ReturnType<typeof useExplorer.getState>) => boolean
}

const COACHES_1879: Coach[] = [
  { id: 'look', text: 'Walk with WASD or tap the ground. Use the Campus map to find doors and stairs.' },
  {
    id: 'power',
    text: 'At the upstairs Test Bench, press Space or tap the switch to light the lamp.',
    done: (st) => st.powered,
  },
  { id: 'trials', text: "Visit the Main Laboratory’s ground-floor spare experiment room for Filament Trials." },
  { id: 'travel', text: 'Visit the Office or upstairs Technical Library for the October notebook and sources.' },
]

const COACHES_1904: Coach[] = [
  { id: 'look', text: 'Drag to look around the Budapest workshop — every station answers.' },
  {
    id: 'power',
    text: 'Flip the test-bench switch to light the tungsten lamp.',
    done: (st) => st.powered,
  },
  { id: 'sinter', text: 'Race the heat: the Sintering challenge waits on the bottom bar.' },
  { id: 'travel', text: 'Use the campus map to visit another room, or Timeline to choose an era.' },
]

const COACHES_1913: Coach[] = [
  { id: 'look', text: 'Drag to inspect the station. Use the Campus Map to walk to another bench.' },
  {
    id: 'power',
    text: 'Open the Gas panel: pump the air out, then let nitrogen in.',
    done: (st) => st.gasFill > 0.05,
  },
  { id: 'game', text: 'The 100-hour burn waits on the bottom bar — find the recipe that survives.' },
  { id: 'travel', text: 'Select Timeline to return to the era selector.' },
]

const COACHES_1936: Coach[] = [
  { id: 'look', text: 'Walk the four 1936 wings with WASD or click any station on the Campus Map.' },
  { id: 'power', text: 'At the South Photometry Bench, compare Single Coil vs. Double Coil across 50, 60, and 100 W.' },
  { id: 'travel', text: 'Click Build 1936 lamp to follow mandrel winding, H₂ heat-set, acid etch, inside frost, Sealex, and aging.' },
]

const COACHES_1938: Coach[] = [
  { id: 'look', text: 'Use Cutaway to see the electrodes at both ends.', done: (st) => st.mode === 'cutaway' },
  { id: 'power', text: 'Preheat the cathodes, then open the thermal starter to strike the discharge.', done: (st) => st.powered },
]

const COACHES_1959: Coach[] = [
  { id: 'look', text: 'Use Cutaway to watch the simulated iodine-tungsten return cycle inside the quartz tube.', done: (st) => st.mode === 'cutaway' },
  { id: 'power', text: 'Compare Inert fill (argon only) against Iodine + argon at 500 W.', done: (st) => st.powered },
]

const COACHES_2000: Coach[] = [
  { id: 'look', text: 'Walk with WASD or click the ground to visit the Origins Gallery, Nitride Lab, and DOE Annex.' },
  { id: 'travel', text: 'Open Map or Campaign from the header to jump straight to any station or chapter.' },
  { id: 'power', text: 'At the Photometric Test Bay, switch on instantly and compare the 2011 entry and 2012 retail cards.' },
]

const COACHES = { lab: COACHES_1879, tungsten: COACHES_1904, langmuir: COACHES_1913, 'incandescent-era': COACHES_1936, fluorescent: COACHES_1938, halogen: COACHES_1959, led: COACHES_2000 }
const ERA_KEYS = { lab: 'le-coach-1879-campus', tungsten: 'le-coach-1904', langmuir: 'le-coach-1913', 'incandescent-era': 'le-coach-1936', fluorescent: 'le-coach-1938', halogen: 'le-coach-1959', led: 'le-coach-2000' }

const SHOW_DELAY_S = 1.4
const IDLE_ADVANCE_S = 9
const CHECK_MS = 400

function eraDone(view: keyof typeof ERA_KEYS): boolean {
  try {
    return window.localStorage.getItem(ERA_KEYS[view]) === 'done'
  } catch {
    return false
  }
}

function markEraDone(view: keyof typeof ERA_KEYS): void {
  try {
    window.localStorage.setItem(ERA_KEYS[view], 'done')
  } catch {
    /* storage unavailable — marks simply re-show next visit */
  }
}

export default function CoachMarks() {
  const view = useExplorer((s) => s.view)
  const entered = useExplorer((s) => s.entered)
  const panel = useExplorer((s) => s.panel)
  const photoMode = useExplorer((s) => s.photoMode)
  const tourStep = useExplorer((s) => s.tourStep)
  const buildActive = useExplorer((s) => s.buildActive)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const trialsGameOn = useExplorer((s) => s.trialsGameOn)
  const gasGameOn = useExplorer((s) => s.gasGameOn)
  const windingGameOn = useExplorer((s) => s.windingGameOn)
  const ductileOpen = useExplorer((s) => s.ductileOpen)
  const achievementsOpen = useExplorer((s) => s.achievementsOpen)
  const experimentOpen = useExplorer((s) => (s.view === 'incandescent-era' && s.activeTool === 'power') ||
    (s.view === 'tungsten' && (s.activeTool === 'power' || s.activeTool === 'vacuum')))

  const [idx, setIdx] = useState(0)
  const [showing, setShowing] = useState(false)
  const [seen, setSeen] = useState(true)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const inLab = view !== 'davy-1802' && view !== 'davy-1808' && view !== 'lindsay-1835' && view !== 'delarue-1840' && view !== 'demoleyns-1841' && view !== 'geissler-1850s' && view !== 'swan-1878' && view !== 'copper-leads-1879' && view !== 'gateway' && view !== 'hid' && view !== 'cfl'
  const blocked =
    !entered ||
    !!panel ||
    photoMode ||
    tourStep >= 0 ||
    buildActive ||
    cleanUI ||
    sinterGameOn ||
    trialsGameOn ||
    gasGameOn ||
    windingGameOn ||
    ductileOpen ||
    achievementsOpen ||
    experimentOpen

  // Era switch: reset the local sequence and re-read the persisted flag.
  useEffect(() => {
    if (!inLab) return
    setSeen(eraDone(view))
    setIdx(0)
    setShowing(false)
  }, [view, inLab])

  // The sequencer: wait for a clear stage, show the current mark,
  // advance on its done-predicate, on idle timeout, or on the last one.
  useEffect(() => {
    if (!inLab || seen) return
    const coaches = COACHES[view]
    const finish = () => {
      setSeen(true)
      setShowing(false)
      markEraDone(view)
    }
    const advance = () => {
      setShowing(false)
      if (idx + 1 >= coaches.length) {
        finish()
      } else {
        const t = setTimeout(() => setIdx(idx + 1), 500)
        timers.current.push(t)
      }
    }
    if (blocked) {
      setShowing(false)
      return
    }
    // clear stage: reveal after a short beat
    const t1 = setTimeout(() => setShowing(true), SHOW_DELAY_S * 1000)
    timers.current.push(t1)
    // idle advance — the mark never nags
    const t2 = setTimeout(advance, (SHOW_DELAY_S + IDLE_ADVANCE_S) * 1000)
    timers.current.push(t2)
    // done-predicate polling — doing the thing skips the wait
    const iv = setInterval(() => {
      const coach = coaches[idx]
      if (coach?.done?.(useExplorer.getState())) advance()
    }, CHECK_MS)
    return () => {
      for (const t of timers.current.splice(0)) clearTimeout(t)
      clearInterval(iv)
    }
  }, [inLab, view, blocked, idx, seen])

  if (!inLab || seen) return null
  const coaches = COACHES[view]
  const coach = coaches[idx]
  if (!coach) return null
  const Icon = coach.id === 'look' ? Hand : coach.id === 'travel' ? Map : coach.id === 'power' ? Zap : Sparkles

  return (
    <div aria-live="polite" className={`pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 ${view === 'lab' ? 'bottom-[11rem] sm:bottom-28' : view === 'led' ? 'bottom-[20.5rem] sm:bottom-[15.5rem]' : view === 'fluorescent' || view === 'halogen' ? 'top-24 sm:top-16' : 'bottom-[4.9rem] sm:bottom-24'}`}>
      <AnimatePresence>
        {showing && (
          <motion.div
            key={`${view}-${coach.id}`}
            initial={motionPref.reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={motionPref.reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={motionPref.reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex max-w-[92vw] items-center gap-2.5 rounded-full border border-[#d8c49a] bg-[#fbf5e6]/95 py-2 pl-3.5 pr-4 shadow-lg backdrop-blur-sm"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3b3226] text-[#f2e3c0]">
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </span>
            <p className="text-[12.5px] font-medium leading-snug text-[#3b3226] sm:text-[13px]">
              {coach.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
