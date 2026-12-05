import { useCallback, useEffect, useRef, useState } from 'react'
import { leAudio } from '@/lib/explorer-audio'
import type { HidDrawer, HidTaskLamp } from './HidBenchDetails'
import {
  advanceComparison, advanceManifold, checkFault, coldComparison, coldFault, compareReading, diagnoseFault,
  HID_NOTEBOOK_KEY, manifoldPumping, readHidNotebook, switchComparison, switchFault, VENTED_MANIFOLD,
  type HidCause, type HidCheck, type HidFault, type HidReading,
} from './hid-experiments'
import { advanceHid, hidDetectorDetent, hidNeedsTick } from './hid-simulation'

function loadNotebook() {
  try { return readHidNotebook(typeof window === 'undefined' ? null : window.localStorage.getItem(HID_NOTEBOOK_KEY)) }
  catch { return [] }
}

export function useHidLab(transitioning: boolean) {
  const [pair, setPair] = useState(coldComparison)
  const [distance, setDistance] = useState(1)
  const rail = useRef(1)
  const [drawer, setDrawer] = useState<HidDrawer | null>(null)
  const [notebook, setNotebook] = useState<HidReading[]>(loadNotebook)
  const [saved, setSaved] = useState('')
  const [fault, setFault] = useState<HidFault | null>(null)
  const [manifold, setManifold] = useState(VENTED_MANIFOLD)
  const [workLamp, setWorkLamp] = useState<HidTaskLamp>({ on: false, aim: 0 })
  const pairPower = pair.mh.power
  const faultPower = fault?.run.power

  const ticking = !transitioning && (hidNeedsTick(pair.mh) || hidNeedsTick(pair.hps) || manifoldPumping(manifold)
    || (fault?.diagnosis === 'starter' && hidNeedsTick(fault.run)))
  useEffect(() => {
    if (!ticking) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const elapsed = (now - last) / 1000
      last = now
      setPair((current) => advanceComparison(current, elapsed))
      setManifold((current) => advanceManifold(current, elapsed))
      setFault((current) => current?.diagnosis === 'starter' && hidNeedsTick(current.run)
        ? { ...current, run: advanceHid(current.run, elapsed) } : current)
    }, 110)
    return () => window.clearInterval(interval)
  }, [ticking])

  const togglePair = useCallback(() => {
    const now = performance.now()
    leAudio.switchClick(!pairPower)
    setSaved('')
    setPair((current) => switchComparison(current, now))
  }, [pairPower])

  const toggleFault = useCallback(() => {
    if (faultPower === undefined) return
    leAudio.switchClick(!faultPower)
    setFault((current) => current ? switchFault(current) : current)
  }, [faultPower])

  return {
    comparison: {
      pair, distance, drawer, notebook, saved, onPower: togglePair,
      onReset: () => { setPair(coldComparison()); setSaved('') },
      onDistance: (value: number) => {
        const next = hidDetectorDetent(value)
        if (next === rail.current) return
        rail.current = next
        leAudio.buildTick()
        setDistance(next)
      },
      onDrawer: (id: HidDrawer) => { leAudio.buildTick(); setDrawer((current) => current === id ? null : id) },
      onRecord: () => {
        const reading = compareReading(pair, distance, performance.now(), Date.now())
        if (!reading) return
        const rows = [reading, ...notebook]
        leAudio.buildTick()
        setNotebook(rows)
        try {
          window.localStorage.setItem(HID_NOTEBOOK_KEY, JSON.stringify(rows))
          setSaved('Both readings saved to the bench notebook.')
        } catch {
          setSaved('Readings recorded for this visit. Browser storage is unavailable.')
        }
      },
    },
    diagnostic: {
      fault, onPower: toggleFault, onBegin: () => setFault(coldFault()),
      onLeave: () => { if (faultPower) leAudio.switchClick(false); setFault(null) },
      onCheck: (check: HidCheck) => {
        if (!faultPower || fault?.diagnosis === 'starter') return
        if (check === 'starter') leAudio.switchClick(true)
        else leAudio.buildTick()
        const now = performance.now()
        setFault((current) => current ? checkFault(current, check, now) : current)
      },
      onDiagnose: (cause: HidCause) => {
        if (faultPower && cause === 'starter') leAudio.switchClick(true)
        setFault((current) => current ? diagnoseFault(current, cause) : current)
      },
    },
    assembly: {
      manifold, workLamp,
      onValve: (opening: number) => {
        if (opening % 0.25 === 0) leAudio.buildTick()
        setManifold((current) => current.opening === opening ? current : { ...current, opening })
      },
      onVent: () => { leAudio.gasValveHiss(); setManifold(VENTED_MANIFOLD) },
      onAim: (angle: number) => setWorkLamp((current) => ({ ...current, aim: angle })),
      onLight: () => { leAudio.switchClick(!workLamp.on); setWorkLamp((current) => ({ ...current, on: !current.on })) },
    },
  }
}

export type HidLabControls = ReturnType<typeof useHidLab>
