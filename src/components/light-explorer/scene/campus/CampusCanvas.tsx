import { useCallback, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { DPR_BY_QUALITY, resolveInitialEffectiveQuality } from '@/lib/explorer-quality'
import { useExplorer } from '@/lib/explorer-store'
import { createSafePointerEvents } from '@/lib/safe-canvas-events'
import LaboratoryRuntime, { clearBenchSelection, configureCampusCanvas } from '../LaboratoryRuntime'
import AudioDirector from '../AudioDirector'

const INITIAL_QUALITY = resolveInitialEffectiveQuality()

export default function CampusCanvas({ place, date, onRendererError, atBench, scene, children }: {
  place: string
  date: string
  onRendererError: () => void
  atBench?: boolean
  scene: ReactNode
  children: ReactNode
}) {
  const quality = useExplorer((s) => s.effectiveQuality)
  const watchCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return
    canvas.addEventListener('webglcontextcreationerror', onRendererError)
    return () => canvas.removeEventListener('webglcontextcreationerror', onRendererError)
  }, [onRendererError])

  return (
    <main className="absolute inset-0 isolate overflow-hidden bg-[#27221b] text-[#fff1d5]" aria-label={place + ' campus, ' + date}>
      <div className="absolute inset-0">
        <Canvas
          ref={watchCanvas}
          shadows="percentage"
          dpr={DPR_BY_QUALITY[quality]}
          camera={{ fov: 43, near: 0.05, far: 125 }}
          gl={{ antialias: INITIAL_QUALITY !== 'low', alpha: false, stencil: false, powerPreference: 'high-performance' }}
          events={createSafePointerEvents}
          onCreated={configureCampusCanvas}
          onPointerMissed={clearBenchSelection}
          role="img"
          aria-label={atBench ? 'Interactive 3D Free Lab at ' + place : 'Walkable 3D ' + place + ' campus'}
        >
          <LaboratoryRuntime />
          {scene}
        </Canvas>
      </div>
      {children}
      <AudioDirector />
    </main>
  )
}
