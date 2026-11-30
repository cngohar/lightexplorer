'use client'

import { useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Footprints, MapPin } from 'lucide-react'
import type { LightEra } from '@/data/types'
import type { EraId } from '@/lib/store/types'
import { DPR_BY_QUALITY } from '@/lib/explorer-quality'
import { useExplorer } from '@/lib/explorer-store'
import ArrivalScene, { DOOR_TARGET, type WalkInput } from './ArrivalScene'
import { WORKSHOPS } from './workshops'

const MOVEMENT_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'])

export default function EraArrival({ era, eraId, transitioning, onBack, onEnter }: {
  era: LightEra
  eraId: EraId
  transitioning: boolean
  onBack: () => void
  onEnter: () => void
}) {
  const input = useRef<WalkInput>({ keys: new Set(), target: null, crossing: false })
  const title = useRef<HTMLHeadingElement>(null)
  const reducedMotion = useReducedMotion() ?? false
  const quality = useExplorer((s) => s.effectiveQuality)
  const workshop = WORKSHOPS[eraId]

  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [])

  useEffect(() => {
    const controls = input.current
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'escape' && !transitioning) onBack()
      if (!MOVEMENT_KEYS.has(key) || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      if (transitioning || controls.crossing) return
      controls.keys.add(key)
      controls.target = null
    }
    const onKeyUp = (event: KeyboardEvent) => { controls.keys.delete(event.key.toLowerCase()) }
    const clearKeys = () => { controls.keys.clear() }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    document.addEventListener('visibilitychange', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      document.removeEventListener('visibilitychange', clearKeys)
    }
  }, [onBack, transitioning])

  return (
    <main className="absolute inset-0 isolate overflow-hidden bg-[#322e28] text-[#fff4dc]" aria-labelledby="arrival-title">
      <div className="absolute inset-0" aria-hidden="true">
        <Canvas
          dpr={DPR_BY_QUALITY[quality]}
          camera={{ fov: 43, near: 0.1, far: 80 }}
          gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
        >
          <ArrivalScene workshop={workshop} input={input} reducedMotion={reducedMotion} onEnter={onEnter} />
        </Canvas>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(24,21,18,0.88),rgba(24,21,18,0.24)_29%,transparent_49%,transparent_61%,rgba(24,21,18,0.84))]" />
      <header className="pointer-events-none absolute inset-x-0 top-0 p-5 sm:p-8 lg:px-12">
        <button
          type="button"
          onClick={onBack}
          disabled={transitioning}
          className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-md border border-[#eed4a4]/45 bg-[#251f19]/75 px-3 text-xs font-semibold text-[#fff0d4] transition hover:bg-[#393025] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffcf83] disabled:opacity-50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Timeline
        </button>
        <div className="mt-4 max-w-xl sm:mt-5">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffdaa2] sm:text-xs">
            <MapPin className="size-3.5" aria-hidden="true" /> {workshop.place} · {era.year}
          </p>
          <h1 ref={title} id="arrival-title" tabIndex={-1} className="mt-1 font-serif text-[clamp(1.7rem,4vw,3.25rem)] leading-[1.06] tracking-tight focus:outline-none">
            {era.title}
          </h1>
          <p className="mt-2 text-xs text-[#fff0d4] sm:text-sm">{workshop.task}</p>
        </div>
      </header>
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end gap-3 p-5 sm:p-8 lg:px-12">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-md border border-[#f8cb87]/40 bg-[#2b241b]/85 text-[#ffcd82]">
            <Footprints className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffcd82]">Objective</p>
            <p className="mt-0.5 text-sm font-semibold sm:text-base">Walk through the lit doorway</p>
            <p className="mt-1 hidden text-xs text-[#e2d4be] [@media(pointer:fine)]:block">WASD or arrow keys · Click the path to move</p>
            <p className="mt-1 text-xs text-[#e2d4be] [@media(pointer:fine)]:hidden">Tap the path to move</p>
          </div>
        </div>
        <button
          type="button"
          disabled={transitioning}
          onClick={() => { input.current.target = DOOR_TARGET }}
          className="pointer-events-auto ml-auto inline-flex min-h-11 items-center gap-2 rounded-md bg-[#ffcf83] px-4 text-sm font-bold text-[#2a2017] shadow-lg transition hover:bg-[#ffe0a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffcf83] disabled:opacity-65"
        >
          {transitioning ? 'Entering…' : 'Walk to door'} <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </footer>
    </main>
  )
}
