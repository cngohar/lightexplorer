'use client'

import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

/** Sets grab/grabbing cursor on the R3F canvas element while OrbitControls drags. */
export default function SceneCursor() {
  const gl = useThree((s) => s.gl)
  const controls = useThree((s) => s.controls) as unknown as {
    addEventListener: (t: 'start' | 'end', f: () => void) => void
    removeEventListener: (t: 'start' | 'end', f: () => void) => void
  } | null

  useEffect(() => {
    const el = gl.domElement
    el.style.cursor = 'grab'
    if (!controls) return
    const start = () => {
      el.style.cursor = 'grabbing'
    }
    const end = () => {
      el.style.cursor = 'grab'
    }
    controls.addEventListener('start', start)
    controls.addEventListener('end', end)
    return () => {
      controls.removeEventListener('start', start)
      controls.removeEventListener('end', end)
      el.style.cursor = ''
    }
  }, [gl, controls])

  return null
}
