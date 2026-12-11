import { useCallback, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Color, Group } from 'three'
import { DPR_BY_QUALITY, resolveInitialEffectiveQuality } from '@/lib/explorer-quality'
import type { AppView } from '@/lib/store/types'
import { useExplorer } from '@/lib/explorer-store'
import { HidDust } from '../hid/HidDust'
import { createSafePointerEvents } from '@/lib/safe-canvas-events'
import { triggerAirStir } from '@/lib/particle-physics'
import LaboratoryRuntime, { clearBenchSelection, configureCampusCanvas } from '../LaboratoryRuntime'
import AudioDirector from '../AudioDirector'

const INITIAL_QUALITY = resolveInitialEffectiveQuality()

const AIR_TINT: Record<Exclude<AppView, 'gateway'>, string> = {
  'davy-1802': '#c4b69a',
  'lindsay-1835': '#d9c098',
  'copper-leads-1879': '#d9ba93',
  'swan-1878': '#d8bb97',
  'geissler-1850s': '#c1b3be',
  'demoleyns-1841': '#cdb998',
  'delarue-1840': '#d2c9b6',
  'davy-1808': '#c4b69a',
  lab: '#e7b76f',
  tungsten: '#f2c77e',
  langmuir: '#d6e5e9',
  'incandescent-era': '#f2c38d',
  fluorescent: '#d8e8c8',
  halogen: '#fff0c8',
  hid: '#e6d4a8',
  cfl: '#dce8d8',
  led: '#dce6f2',
}

function EraAtmosphere({ view }: { view: Exclude<AppView, 'gateway'> }) {
  const volume = useRef<Group>(null)
  const color = useMemo(() => new Color(AIR_TINT[view]), [view])
  useFrame(({ camera }) => {
    if (!volume.current) return
    volume.current.position.copy(camera.position)
    volume.current.quaternion.copy(camera.quaternion)
    volume.current.rotateY(Math.PI)
  })
  return <group ref={volume}>
    {/* Interpretive light-catching air; these motes are not lamp fill or emissions. */}
    <HidDust name={`${view} ambient motes`} length={18} radius={5.4} size={1.1} color={color} opacity={0.15} reducedMotion={false} interactive />
  </group>
}

export default function CampusCanvas({ place, date, onRendererError, onSceneReady, onContextChange, atBench, scene, children }: {
  place: string
  date: string
  onRendererError: () => void
  onSceneReady?: () => void
  onContextChange?: (lost: boolean) => void
  atBench?: boolean
  scene: ReactNode
  children: ReactNode
}) {
  const quality = useExplorer((s) => s.effectiveQuality)
  const view = useExplorer((s) => s.view)
  const watchCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return
    canvas.addEventListener('webglcontextcreationerror', onRendererError)
    const lost = (event: Event) => { event.preventDefault(); onContextChange?.(true) }
    const restored = () => onContextChange?.(false)
    if (onContextChange) {
      canvas.addEventListener('webglcontextlost', lost)
      canvas.addEventListener('webglcontextrestored', restored)
    }
    return () => {
      canvas.removeEventListener('webglcontextcreationerror', onRendererError)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [onRendererError, onContextChange])

  return (
    <main className="absolute inset-0 isolate overflow-hidden bg-[#27221b] text-[#fff1d5]" aria-label={place + ' campus, ' + date}>
      <div className="absolute inset-0" onPointerDown={() => triggerAirStir(0, 0, 0, 0.9)}>
        <Canvas
          ref={watchCanvas}
          shadows="percentage"
          dpr={DPR_BY_QUALITY[quality]}
          camera={{ fov: 43, near: 0.05, far: 125 }}
          gl={{ antialias: INITIAL_QUALITY !== 'low', alpha: false, stencil: false, powerPreference: 'high-performance' }}
          events={createSafePointerEvents}
          onCreated={(state) => {
            configureCampusCanvas(state)
            onSceneReady?.()
          }}
          onPointerMissed={clearBenchSelection}
          role="img"
          aria-label={atBench ? 'Interactive 3D Free Lab at ' + place : 'Walkable 3D ' + place + ' campus'}
        >
          <LaboratoryRuntime />
          {view !== 'gateway' && view !== 'lindsay-1835' && view !== 'delarue-1840' && view !== 'demoleyns-1841' && view !== 'geissler-1850s' && view !== 'swan-1878' && view !== 'copper-leads-1879' && <EraAtmosphere view={view} />}
          {scene}
        </Canvas>
      </div>
      {children}
      <AudioDirector />
    </main>
  )
}
