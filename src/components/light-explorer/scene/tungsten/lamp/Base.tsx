'use client'

/**
 * Brass medium-screw base (true helical thread, solder seam,
 * porcelain dome) and the bottom contact.
 */

import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useBrassMaterial, useMetalMaterial } from './shared'
import { mulberry32 } from './primitives'

/**
 * Brass medium-screw base with collar, porcelain-dome insulator
 * (Smithsonian). Micro details that make it read real:
 *  - TRUE HELICAL THREAD wound as a tube along a helix curve
 *  - rolled rim at the shell mouth, collar band at the top
 *  - a vertical solder seam down one side (folded-sheet construction)
 *  - porcelain dome + soft solder contact tip at the bottom center
 */
export function TwBase() {
  const brass = useBrassMaterial('#b08d57', 0.62, 0.36)
  const brassDark = useBrassMaterial('#8a6a3a', 0.6, 0.44)
  const solder = useMetalMaterial('#b9b3a4', 0.55, 0.5)

  // True helical screw thread — the single most recognizable detail of
  // an Edison-screw base. The wound radius carries a tiny per-turn
  // variance: these shells were rolled and soldered by hand, never
  // lathe-perfect, and the faint irregularity reads "period work".
  const threadGeo = useMemo(() => {
    const turns = 4.5
    const yTop = -0.028
    const yBot = -0.142
    const pts: THREE.Vector3[] = []
    const steps = 130
    const rnd = mulberry32(77)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const a = t * turns * Math.PI * 2
      const r = 0.0725 * (1 + (rnd() - 0.5) * 0.024)
      pts.push(new THREE.Vector3(Math.cos(a) * r, yTop + (yBot - yTop) * t, Math.sin(a) * r))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    return new THREE.TubeGeometry(curve, 200, 0.0052, 7, false)
  }, [])

  // Knurled grip ring on the collar — 26 tiny teeth, one instanced draw
  // call. Screw shells of the era carried milled knurling so fingers
  // could grip the hot brass.
  const knurlRef = useRef<THREE.InstancedMesh>(null!)
  useEffect(() => {
    const mesh = knurlRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2
      dummy.position.set(Math.cos(a) * 0.0785, -0.026, Math.sin(a) * 0.0785)
      dummy.rotation.y = -a
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <group>
      {/* collar band where the glass neck enters */}
      <mesh position={[0, -0.026, 0]} material={brassDark} castShadow>
        <cylinderGeometry args={[0.077, 0.081, 0.026, 28]} />
      </mesh>
      {/* knurled grip teeth around the collar */}
      <instancedMesh ref={knurlRef} args={[undefined, undefined, 26]} material={brassDark}>
        <boxGeometry args={[0.0035, 0.018, 0.005]} />
      </instancedMesh>
      {/* brass shell */}
      <mesh position={[0, -0.085, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.072, 0.069, 0.14, 28]} />
      </mesh>
      {/* rolled rim at the shell mouth */}
      <mesh position={[0, -0.016, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassDark}>
        <torusGeometry args={[0.072, 0.0038, 8, 32]} />
      </mesh>
      {/* helical thread, proud of the shell */}
      <mesh geometry={threadGeo} material={brassDark} castShadow />
      {/* vertical solder seam — folded sheet metal tell */}
      <mesh position={[0.012, -0.085, 0.0705]} material={solder}>
        <boxGeometry args={[0.0026, 0.128, 0.0035]} />
      </mesh>
      {/* solder spots where the folded seam is wiped at both ends */}
      <mesh position={[0.012, -0.0185, 0.0695]} material={solder}>
        <sphereGeometry args={[0.0034, 8, 6]} />
      </mesh>
      <mesh position={[0.012, -0.152, 0.0695]} material={solder}>
        <sphereGeometry args={[0.0034, 8, 6]} />
      </mesh>
      {/* neck glass seat */}
      <mesh position={[0, -0.03, 0]} material={brassDark}>
        <cylinderGeometry args={[0.06, 0.07, 0.024, 24]} />
      </mesh>
    </group>
  )
}

/** Bottom contact: porcelain-dome insulator + solder tip (period-
 *  correct construction shared with the Edison-era bases). */
export function TwContacts() {
  const ceramic = useMetalMaterial('#d8cdb4', 0.05, 0.55)
  const solder = useMetalMaterial('#b9b3a4', 0.55, 0.5)
  const ring = useBrassMaterial('#b98f3e', 0.68, 0.34)
  return (
    <group>
      {/* porcelain dome insulator */}
      <mesh position={[0, -0.161, 0]} scale={[1, 0.72, 1]} material={ceramic} castShadow>
        <sphereGeometry args={[0.028, 16, 12]} />
      </mesh>
      {/* soft solder contact tip */}
      <mesh position={[0, -0.175, 0]} material={solder}>
        <cylinderGeometry args={[0.012, 0.016, 0.012, 14]} />
      </mesh>
      <mesh position={[0, -0.185, 0]} material={solder}>
        <sphereGeometry args={[0.0115, 12, 10]} />
      </mesh>
      {/* upper contact ring under the collar */}
      <mesh position={[0, -0.042, 0]} rotation={[Math.PI / 2, 0, 0]} material={ring}>
        <torusGeometry args={[0.061, 0.0045, 8, 28]} />
      </mesh>
    </group>
  )
}
